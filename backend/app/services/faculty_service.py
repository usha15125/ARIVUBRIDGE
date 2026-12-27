"""Persistent Faculty Intelligence Dashboard service strictly scoped to assigned classes.

Authorization & data-integrity invariants:
- ALWAYS uses the verified JWT ``faculty.id`` — never trusts client-supplied ``faculty_id``.
- Every class/enrollment/student query requires ``FacultyClass.faculty_user_id == faculty.id``.
- Accessing another faculty member's class or a non-enrolled student returns HTTP 404.
- Read-only across assessments, evidence records, LGF snapshots, goals, and mentor history.
- Never invents classes, students, assessment scores, or trends.
- Never treats ``not_assessed`` concepts as poor performance or labels students as weak.
"""

import logging
import uuid
from typing import Optional

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.models.assessment import AssessmentEvidenceRecord, AssessmentSession
from app.models.curriculum import Concept, ConceptPrerequisite, Subject
from app.models.mixins import utc_now
from app.models.monitoring import FacultyInterventionNote
from app.models.user import ClassEnrollment, FacultyClass, User
from app.schemas.faculty import (
    CohortConceptDeltaResponse,
    CohortTrendPointResponse,
    CreateFacultyClassRequest,
    CreateInterventionNoteRequest,
    EnrollStudentRequest,
    FacultyClassDetailResponse,
    FacultyClassSummaryResponse,
    FacultyCohortTrendsResponse,
    FacultyConceptEvidenceResponse,
    FacultyDashboardResponse,
    FacultyEnrolledStudentItemResponse,
    FacultyInterventionNoteResponse,
    FacultyOverviewResponse,
    FacultyStudentAssessmentItemResponse,
    FacultyStudentConceptItemResponse,
    FacultyStudentDetailResponse,
    FacultyStudentSummaryResponse,
    FacultySubjectOptionResponse,
    FacultySubjectSummaryResponse,
    FacultySupportInsightResponse,
    UpdateInterventionNoteRequest,
)
from app.services.lgf_service import LgfServiceError, get_student_lgf_profile

logger = logging.getLogger(__name__)


class FacultyServiceError(RuntimeError):
    """Structured error carrying HTTP status code and safe message."""

    def __init__(self, status_code: int, message: str, error_code: str = "FACULTY_ERROR") -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message
        self.error_code = error_code


def _safe_title(i18n: dict[str, str] | None, fallback: str) -> dict[str, str]:
    base = i18n or {}
    en = base.get("en") or fallback
    return {
        "en": en,
        "ta": base.get("ta") or en,
        "hi": base.get("hi") or en,
    }


def _load_assigned_classes(db: Session, faculty: User) -> list[FacultyClass]:
    return list(
        db.execute(
            select(FacultyClass)
            .where(FacultyClass.faculty_user_id == faculty.id)
            .order_by(FacultyClass.code.asc())
        )
        .scalars()
        .all()
    )


def _build_class_summary(
    db: Session,
    cls: FacultyClass,
    subject_map: dict[str, Subject],
) -> FacultyClassSummaryResponse:
    enrolled_ids = list(
        db.execute(
            select(ClassEnrollment.student_id).where(ClassEnrollment.class_id == cls.id)
        )
        .scalars()
        .all()
    )
    submitted_count = 0
    attention_concepts: set[str] = set()
    if enrolled_ids:
        submitted_count = len(
            db.execute(
                select(AssessmentSession.id).where(
                    AssessmentSession.student_id.in_(enrolled_ids),
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )
        students = list(
            db.execute(select(User).where(User.id.in_(enrolled_ids))).scalars().all()
        )
        for stu in students:
            lgf = get_student_lgf_profile(db, stu)
            for c in lgf.concepts:
                if c.status == "needs_more_practice":
                    attention_concepts.add(c.concept_id)

    subj = subject_map.get(cls.subject_id) if cls.subject_id else None
    return FacultyClassSummaryResponse(
        id=cls.id,
        code=cls.code,
        name=_safe_title(cls.name_i18n, cls.code),
        programme=_safe_title(cls.programme_i18n, cls.code),
        subject_id=cls.subject_id,
        subject_title=(
            _safe_title(subj.title_i18n if subj else None, cls.subject_id)
            if cls.subject_id
            else None
        ),
        academic_year=cls.academic_year,
        semester=cls.semester,
        enrolled_students_count=len(enrolled_ids),
        submitted_assessments_count=submitted_count,
        concepts_requiring_attention=len(attention_concepts),
    )


def list_faculty_subjects(db: Session) -> list[FacultySubjectOptionResponse]:
    """Return existing subjects from PostgreSQL for class creation dropdowns."""
    try:
        subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
        return [
            FacultySubjectOptionResponse(
                id=s.id,
                title=_safe_title(s.title_i18n, s.id),
                description=_safe_title(s.description_i18n, s.id),
            )
            for s in subjects
        ]
    except SQLAlchemyError as exc:
        logger.error("Failed to list subjects (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load subjects right now.") from exc


def list_faculty_classes(db: Session, faculty: User) -> list[FacultyClassSummaryResponse]:
    """List only classes explicitly assigned to ``faculty.id`` with real counts."""
    try:
        classes = _load_assigned_classes(db, faculty)
        if not classes:
            return []
        subjects = {s.id: s for s in db.execute(select(Subject)).scalars().all()}
        return [_build_class_summary(db, cls, subjects) for cls in classes]
    except LgfServiceError as exc:
        raise FacultyServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to list faculty classes (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load assigned classes right now.") from exc


def _generate_class_code(subject_id: str) -> str:
    prefix = "".join(ch for ch in subject_id.upper() if ch.isalnum())[:6] or "CLASS"
    suffix = uuid.uuid4().hex[:6].upper()
    return f"{prefix}-{suffix}"


def create_faculty_class(
    db: Session,
    faculty: User,
    payload: CreateFacultyClassRequest,
) -> FacultyClassSummaryResponse:
    """Create a class strictly owned by the verified JWT ``faculty.id``."""
    try:
        subj = db.get(Subject, payload.subject_id)
        if subj is None:
            raise FacultyServiceError(404, "Selected subject was not found.", "SUBJECT_NOT_FOUND")

        code = (payload.code or _generate_class_code(subj.id)).upper()[:64]
        existing_code = db.execute(
            select(FacultyClass.id).where(FacultyClass.code == code)
        ).scalar_one_or_none()
        if existing_code is not None:
            raise FacultyServiceError(
                409,
                f"A class with code '{code}' already exists. Please choose a different code.",
                "CLASS_CODE_EXISTS",
            )

        name_i18n = {
            "en": payload.class_name,
            "ta": payload.class_name,
            "hi": payload.class_name,
        }
        prog_text = payload.programme or (subj.title_i18n or {}).get("en", subj.id)
        programme_i18n = {
            "en": prog_text,
            "ta": prog_text,
            "hi": prog_text,
        }

        new_class = FacultyClass(
            code=code,
            name_i18n=name_i18n,
            programme_i18n=programme_i18n,
            subject_id=subj.id,
            academic_year=payload.academic_year,
            semester=payload.semester,
            faculty_user_id=faculty.id,
        )
        db.add(new_class)
        db.commit()
        db.refresh(new_class)
        return _build_class_summary(db, new_class, {subj.id: subj})
    except FacultyServiceError:
        db.rollback()
        raise
    except IntegrityError as exc:
        db.rollback()
        raise FacultyServiceError(
            409,
            "A class with this code already exists.",
            "CLASS_CODE_EXISTS",
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to create faculty class (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to create class right now.") from exc


def get_faculty_class_detail(
    db: Session,
    faculty: User,
    class_id: uuid.UUID,
) -> FacultyClassDetailResponse:
    """Return metadata and enrolled students strictly for a class owned by ``faculty.id``."""
    try:
        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        subjects = {s.id: s for s in db.execute(select(Subject)).scalars().all()}
        class_info = _build_class_summary(db, cls, subjects)

        rows = db.execute(
            select(ClassEnrollment, User)
            .join(User, ClassEnrollment.student_id == User.id)
            .where(ClassEnrollment.class_id == cls.id)
            .order_by(User.full_name.asc())
        ).all()

        enrolled_students = [
            FacultyEnrolledStudentItemResponse(
                student_id=stu.id,
                full_name=stu.full_name,
                email=stu.email,
                institution=stu.institution,
                preferred_language=stu.preferred_language,
                enrolled_at=enr.created_at,
            )
            for enr, stu in rows
        ]
        return FacultyClassDetailResponse(class_info=class_info, students=enrolled_students)
    except FacultyServiceError:
        raise
    except LgfServiceError as exc:
        raise FacultyServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to load class detail (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load class details right now.") from exc


def enroll_student_by_email(
    db: Session,
    faculty: User,
    class_id: uuid.UUID,
    payload: EnrollStudentRequest,
) -> FacultyEnrolledStudentItemResponse:
    """Enroll an existing registered student account by email into an owned class.

    - NEVER creates fake student accounts.
    - Requires the matched user to have ``role='student'`` and ``is_active=True``.
    - Prevents duplicate enrollments cleanly.
    """
    if "@" not in payload.student_email or "." not in payload.student_email.split("@", 1)[1]:
        raise FacultyServiceError(422, "Please enter a valid student email address.", "INVALID_EMAIL")

    try:
        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        student = db.execute(
            select(User).where(User.email == payload.student_email)
        ).scalar_one_or_none()
        if student is None:
            raise FacultyServiceError(
                404,
                "No registered student account found with that email address.",
                "STUDENT_NOT_FOUND",
            )
        if student.role != "student":
            raise FacultyServiceError(
                422,
                "Only registered student accounts can be enrolled in a class.",
                "NOT_A_STUDENT",
            )
        if not student.is_active:
            raise FacultyServiceError(
                409,
                "This student account is inactive and cannot be enrolled.",
                "STUDENT_INACTIVE",
            )

        existing = db.execute(
            select(ClassEnrollment.id).where(
                ClassEnrollment.class_id == cls.id,
                ClassEnrollment.student_id == student.id,
            )
        ).scalar_one_or_none()
        if existing is not None:
            raise FacultyServiceError(
                409,
                "This student is already enrolled in this class.",
                "ALREADY_ENROLLED",
            )

        enrollment = ClassEnrollment(class_id=cls.id, student_id=student.id)
        db.add(enrollment)
        db.commit()
        db.refresh(enrollment)
        return FacultyEnrolledStudentItemResponse(
            student_id=student.id,
            full_name=student.full_name,
            email=student.email,
            institution=student.institution,
            preferred_language=student.preferred_language,
            enrolled_at=enrollment.created_at,
        )
    except FacultyServiceError:
        db.rollback()
        raise
    except IntegrityError as exc:
        db.rollback()
        raise FacultyServiceError(
            409,
            "This student is already enrolled in this class.",
            "ALREADY_ENROLLED",
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to enroll student (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to enroll student right now.") from exc


def remove_student_enrollment(
    db: Session,
    faculty: User,
    class_id: uuid.UUID,
    student_id: uuid.UUID,
) -> None:
    """Remove only the enrollment link — NEVER deletes student accounts or records."""
    try:
        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        enrollment = db.execute(
            select(ClassEnrollment).where(
                ClassEnrollment.class_id == cls.id,
                ClassEnrollment.student_id == student_id,
            )
        ).scalar_one_or_none()
        if enrollment is None:
            raise FacultyServiceError(404, "Enrollment record not found in this class.", "ENROLLMENT_NOT_FOUND")

        db.delete(enrollment)
        db.commit()
    except FacultyServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to remove student enrollment (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to remove enrollment right now.") from exc


def get_faculty_dashboard(
    db: Session,
    faculty: User,
    *,
    class_id: Optional[uuid.UUID] = None,
) -> FacultyDashboardResponse:
    """Build read-only persistent Faculty Intelligence Dashboard strictly for assigned classes."""
    try:
        assigned_classes = _load_assigned_classes(db, faculty)
        class_summaries = list_faculty_classes(db, faculty)

        if not assigned_classes:
            return FacultyDashboardResponse(
                faculty_id=faculty.id,
                faculty_name=faculty.full_name,
                selected_class_id=None,
                generated_at=utc_now(),
                overview=FacultyOverviewResponse(
                    assigned_classes_count=0,
                    total_enrolled_students=0,
                    total_submitted_assessments=0,
                    total_submitted_evidence_records=0,
                    concepts_assessed_count=0,
                    concepts_requiring_attention_count=0,
                    has_assigned_classes=False,
                    has_real_activity=False,
                ),
                classes=[],
                subject_summaries=[],
                concept_evidence=[],
                support_insights=[
                    FacultySupportInsightResponse(
                        id="insight-no-classes",
                        kind="no_classes",
                    )
                ],
                students=[],
            )

        selected_cls: Optional[FacultyClass] = None
        if class_id is not None:
            selected_cls = next((c for c in assigned_classes if c.id == class_id), None)
            if selected_cls is None:
                raise FacultyServiceError(
                    404,
                    "Assigned class not found.",
                    "CLASS_NOT_FOUND",
                )
            target_class_ids = [selected_cls.id]
        else:
            target_class_ids = [c.id for c in assigned_classes]

        enrolled_rows = list(
            db.execute(
                select(ClassEnrollment.student_id)
                .where(ClassEnrollment.class_id.in_(target_class_ids))
            )
            .scalars()
            .all()
        )
        enrolled_student_ids = sorted(set(enrolled_rows), key=str)

        subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
        concepts = list(db.execute(select(Concept).order_by(Concept.id)).scalars().all())
        prereq_rows = list(db.execute(select(ConceptPrerequisite)).scalars().all())
        prereqs_by_dependent: dict[str, list[str]] = {}
        for edge in prereq_rows:
            prereqs_by_dependent.setdefault(edge.dependent_concept_id, []).append(
                edge.prerequisite_concept_id
            )
        for key in prereqs_by_dependent:
            prereqs_by_dependent[key].sort()
        concept_map = {c.id: c for c in concepts}

        if not enrolled_student_ids:
            return FacultyDashboardResponse(
                faculty_id=faculty.id,
                faculty_name=faculty.full_name,
                selected_class_id=selected_cls.id if selected_cls else None,
                generated_at=utc_now(),
                overview=FacultyOverviewResponse(
                    assigned_classes_count=len(assigned_classes),
                    total_enrolled_students=0,
                    total_submitted_assessments=0,
                    total_submitted_evidence_records=0,
                    concepts_assessed_count=0,
                    concepts_requiring_attention_count=0,
                    has_assigned_classes=True,
                    has_real_activity=False,
                ),
                classes=class_summaries,
                subject_summaries=[
                    FacultySubjectSummaryResponse(
                        subject_id=s.id,
                        title=_safe_title(s.title_i18n, s.id),
                        submitted_assessments=0,
                        total_attempts=0,
                        correct_count=0,
                        accuracy_percent=None,
                        students_assessed=0,
                    )
                    for s in subjects
                ],
                concept_evidence=[],
                support_insights=[
                    FacultySupportInsightResponse(
                        id="insight-no-assessments",
                        kind="no_assessments",
                    )
                ],
                students=[],
            )

        students = list(
            db.execute(
                select(User)
                .where(User.id.in_(enrolled_student_ids))
                .order_by(User.full_name.asc())
            )
            .scalars()
            .all()
        )

        submitted_sessions = list(
            db.execute(
                select(AssessmentSession).where(
                    AssessmentSession.student_id.in_(enrolled_student_ids),
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )
        submitted_evidence = list(
            db.execute(
                select(AssessmentEvidenceRecord)
                .join(
                    AssessmentSession,
                    AssessmentEvidenceRecord.session_id == AssessmentSession.id,
                )
                .where(
                    AssessmentEvidenceRecord.student_id.in_(enrolled_student_ids),
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )

        # Subject-wise aggregate metrics.
        subject_summaries: list[FacultySubjectSummaryResponse] = []
        for s in subjects:
            s_sessions = [x for x in submitted_sessions if x.subject_id == s.id]
            s_ev = [x for x in submitted_evidence if x.subject_id == s.id]
            attempts = len(s_ev)
            correct = sum(1 for e in s_ev if e.is_correct)
            accuracy = round((correct / attempts) * 100.0, 1) if attempts > 0 else None
            subject_summaries.append(
                FacultySubjectSummaryResponse(
                    subject_id=s.id,
                    title=_safe_title(s.title_i18n, s.id),
                    submitted_assessments=len(s_sessions),
                    total_attempts=attempts,
                    correct_count=correct,
                    accuracy_percent=accuracy,
                    students_assessed=len({e.student_id for e in s_ev}),
                )
            )

        # Per-student LGF summaries + aggregate concept evidence matrix.
        concept_buckets: dict[str, dict[str, int]] = {
            c.id: {
                "strong_evidence": 0,
                "developing": 0,
                "needs_more_practice": 0,
                "not_assessed": 0,
                "attempts": 0,
            }
            for c in concepts
        }
        student_summaries: list[FacultyStudentSummaryResponse] = []
        for stu in students:
            stu_sessions = [s for s in submitted_sessions if s.student_id == stu.id]
            stu_ev = [e for e in submitted_evidence if e.student_id == stu.id]
            attempts = len(stu_ev)
            correct = sum(1 for e in stu_ev if e.is_correct)
            acc = round((correct / attempts) * 100.0, 1) if attempts > 0 else None
            last_ts = max(
                (s.submitted_at or s.completed_at or s.created_at for s in stu_sessions),
                default=None,
            )
            lgf = get_student_lgf_profile(db, stu)
            for c in lgf.concepts:
                b = concept_buckets.get(c.concept_id)
                if b is not None and c.status in b:
                    b[c.status] += 1
                    b["attempts"] += c.total_attempts

            student_summaries.append(
                FacultyStudentSummaryResponse(
                    student_id=stu.id,
                    full_name=stu.full_name,
                    email=stu.email,
                    institution=stu.institution,
                    preferred_language=stu.preferred_language,
                    submitted_assessments_count=len(stu_sessions),
                    total_attempts=attempts,
                    accuracy_percent=acc,
                    strong_evidence_count=lgf.metrics.strong_evidence_count,
                    developing_count=lgf.metrics.developing_count,
                    needs_more_practice_count=lgf.metrics.needs_practice_count,
                    not_assessed_count=lgf.metrics.not_assessed_count,
                    last_assessed_at=last_ts,
                )
            )

        concept_evidence: list[FacultyConceptEvidenceResponse] = []
        for c in concepts:
            b = concept_buckets[c.id]
            concept_evidence.append(
                FacultyConceptEvidenceResponse(
                    concept_id=c.id,
                    subject_id=c.subject_id,
                    concept_label=_safe_title(c.label_i18n, c.id),
                    strong_evidence_count=b["strong_evidence"],
                    developing_count=b["developing"],
                    needs_more_practice_count=b["needs_more_practice"],
                    not_assessed_count=b["not_assessed"],
                    total_attempts=b["attempts"],
                    prerequisite_ids=prereqs_by_dependent.get(c.id, []),
                )
            )

        # Transparent, rule-based classroom support insights.
        support_insights: list[FacultySupportInsightResponse] = []
        if not submitted_sessions:
            support_insights.append(
                FacultySupportInsightResponse(
                    id="insight-no-assessments",
                    kind="no_assessments",
                )
            )
        else:
            for item in concept_evidence:
                if item.needs_more_practice_count >= 1:
                    linked_prereq = next(
                        (
                            pid
                            for pid in item.prerequisite_ids
                            if concept_buckets.get(pid, {}).get("needs_more_practice", 0) > 0
                            or concept_buckets.get(pid, {}).get("not_assessed", 0) > 0
                        ),
                        None,
                    )
                    if linked_prereq:
                        p_conc = concept_map.get(linked_prereq)
                        support_insights.append(
                            FacultySupportInsightResponse(
                                id=f"prereq-{item.concept_id}-{linked_prereq}",
                                kind="prerequisite_review",
                                concept_id=item.concept_id,
                                concept_label=item.concept_label,
                                prerequisite_id=linked_prereq,
                                prerequisite_label=_safe_title(
                                    p_conc.label_i18n if p_conc else None, linked_prereq
                                ),
                                affected_students_count=item.needs_more_practice_count,
                            )
                        )
                    else:
                        support_insights.append(
                            FacultySupportInsightResponse(
                                id=f"explain-{item.concept_id}",
                                kind="concept_explanation",
                                concept_id=item.concept_id,
                                concept_label=item.concept_label,
                                affected_students_count=item.needs_more_practice_count,
                            )
                        )

        concepts_assessed = sum(1 for c in concept_evidence if c.total_attempts > 0)
        concepts_needing_attention = sum(
            1 for c in concept_evidence if c.needs_more_practice_count > 0
        )

        return FacultyDashboardResponse(
            faculty_id=faculty.id,
            faculty_name=faculty.full_name,
            selected_class_id=selected_cls.id if selected_cls else None,
            generated_at=utc_now(),
            overview=FacultyOverviewResponse(
                assigned_classes_count=len(assigned_classes),
                total_enrolled_students=len(students),
                total_submitted_assessments=len(submitted_sessions),
                total_submitted_evidence_records=len(submitted_evidence),
                concepts_assessed_count=concepts_assessed,
                concepts_requiring_attention_count=concepts_needing_attention,
                has_assigned_classes=True,
                has_real_activity=bool(submitted_sessions),
            ),
            classes=class_summaries,
            subject_summaries=subject_summaries,
            concept_evidence=concept_evidence,
            support_insights=support_insights[:10],
            students=student_summaries,
        )
    except FacultyServiceError:
        raise
    except LgfServiceError as exc:
        raise FacultyServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to build faculty dashboard (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load Faculty Dashboard right now.") from exc


def get_enrolled_student_detail(
    db: Session,
    faculty: User,
    class_id: uuid.UUID,
    student_id: uuid.UUID,
) -> FacultyStudentDetailResponse:
    """Return learning summary strictly if class belongs to faculty AND student is enrolled."""
    try:
        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        enrollment = db.execute(
            select(ClassEnrollment).where(
                ClassEnrollment.class_id == cls.id,
                ClassEnrollment.student_id == student_id,
            )
        ).scalar_one_or_none()
        if enrollment is None:
            raise FacultyServiceError(404, "Enrolled student not found in this class.", "STUDENT_NOT_ENROLLED")

        student = db.execute(
            select(User)
            .options(selectinload(User.student_profile))
            .where(User.id == student_id)
        ).scalar_one_or_none()
        if student is None:
            raise FacultyServiceError(404, "Student account not found.", "STUDENT_NOT_FOUND")

        subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
        subject_map = {s.id: s for s in subjects}
        concepts = list(db.execute(select(Concept).order_by(Concept.id)).scalars().all())
        concept_map = {c.id: c for c in concepts}
        prereq_rows = list(db.execute(select(ConceptPrerequisite)).scalars().all())
        prereqs_by_dependent: dict[str, list[str]] = {}
        for edge in prereq_rows:
            prereqs_by_dependent.setdefault(edge.dependent_concept_id, []).append(
                edge.prerequisite_concept_id
            )
        for key in prereqs_by_dependent:
            prereqs_by_dependent[key].sort()

        sessions = list(
            db.execute(
                select(AssessmentSession)
                .where(
                    AssessmentSession.student_id == student.id,
                    AssessmentSession.status == "submitted",
                )
                .order_by(AssessmentSession.submitted_at.desc(), AssessmentSession.created_at.desc())
            )
            .scalars()
            .all()
        )
        evidence = list(
            db.execute(
                select(AssessmentEvidenceRecord)
                .join(
                    AssessmentSession,
                    AssessmentEvidenceRecord.session_id == AssessmentSession.id,
                )
                .where(
                    AssessmentEvidenceRecord.student_id == student.id,
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )

        total_attempts = len(evidence)
        correct_total = sum(1 for e in evidence if e.is_correct)
        overall_acc = round((correct_total / total_attempts) * 100.0, 1) if total_attempts > 0 else None

        subj_summaries: list[FacultySubjectSummaryResponse] = []
        for s in subjects:
            s_ev = [e for e in evidence if e.subject_id == s.id]
            s_sess = [x for x in sessions if x.subject_id == s.id]
            s_att = len(s_ev)
            s_cor = sum(1 for e in s_ev if e.is_correct)
            subj_summaries.append(
                FacultySubjectSummaryResponse(
                    subject_id=s.id,
                    title=_safe_title(s.title_i18n, s.id),
                    submitted_assessments=len(s_sess),
                    total_attempts=s_att,
                    correct_count=s_cor,
                    accuracy_percent=round((s_cor / s_att) * 100.0, 1) if s_att > 0 else None,
                    students_assessed=1 if s_att > 0 else 0,
                )
            )

        lgf = get_student_lgf_profile(db, student)
        concept_items = [
            FacultyStudentConceptItemResponse(
                concept_id=c.concept_id,
                subject_id=c.subject_id,
                concept_label=_safe_title(
                    concept_map[c.concept_id].label_i18n if c.concept_id in concept_map else c.concept_label,
                    c.concept_id,
                ),
                status=c.status,  # type: ignore[arg-type]
                confidence=c.confidence,
                total_attempts=c.total_attempts,
                correct_count=c.correct_count,
                incorrect_count=c.incorrect_count,
                accuracy_percent=c.accuracy_percent,
                prerequisite_ids=prereqs_by_dependent.get(c.concept_id, []),
            )
            for c in lgf.concepts
        ]

        recent_assessments = [
            FacultyStudentAssessmentItemResponse(
                session_id=sess.id,
                subject_id=sess.subject_id,
                subject_title=_safe_title(
                    subject_map[sess.subject_id].title_i18n if sess.subject_id in subject_map else None,
                    sess.subject_id,
                ),
                score_percent=round(float(sess.score_percent), 1),
                correct_count=int(sess.correct_count),
                total_questions=int(sess.total_questions),
                submitted_at=sess.submitted_at or sess.completed_at or sess.created_at,
            )
            for sess in sessions[:10]
        ]

        profile = student.student_profile
        return FacultyStudentDetailResponse(
            class_id=cls.id,
            student_id=student.id,
            full_name=student.full_name,
            email=student.email,
            institution=student.institution,
            preferred_language=student.preferred_language,
            degree=profile.degree if profile else None,
            department=profile.department if profile else None,
            semester=profile.semester if profile else None,
            submitted_assessments_count=len(sessions),
            total_attempts=total_attempts,
            overall_accuracy_percent=overall_acc,
            subjects=subj_summaries,
            concepts=concept_items,
            recent_assessments=recent_assessments,
        )
    except FacultyServiceError:
        raise
    except LgfServiceError as exc:
        raise FacultyServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to load enrolled student detail (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load student details right now.") from exc


def _note_to_response(
    note: FacultyInterventionNote,
    class_map: dict[uuid.UUID, FacultyClass],
    subject_map: dict[str, Subject],
    concept_map: dict[str, Concept],
    student_map: dict[uuid.UUID, User],
) -> FacultyInterventionNoteResponse:
    cls = class_map.get(note.class_id)
    subj = subject_map.get(note.subject_id)
    conc = concept_map.get(note.concept_id) if note.concept_id else None
    stu = student_map.get(note.student_id) if note.student_id else None
    return FacultyInterventionNoteResponse(
        id=note.id,
        faculty_user_id=note.faculty_user_id,
        class_id=note.class_id,
        class_code=cls.code if cls else "",
        class_name=_safe_title(cls.name_i18n if cls else None, cls.code if cls else ""),
        subject_id=note.subject_id,
        subject_title=_safe_title(subj.title_i18n if subj else None, note.subject_id),
        concept_id=note.concept_id,
        concept_label=(
            _safe_title(conc.label_i18n if conc else None, note.concept_id)
            if note.concept_id
            else None
        ),
        student_id=note.student_id,
        student_name=stu.full_name if stu else None,
        action_type=note.action_type,  # type: ignore[arg-type]
        note=note.note,
        completed=note.completed,
        created_at=note.created_at,
        updated_at=note.updated_at,
    )


def list_intervention_notes(
    db: Session,
    faculty: User,
    *,
    class_id: Optional[uuid.UUID] = None,
    student_id: Optional[uuid.UUID] = None,
) -> list[FacultyInterventionNoteResponse]:
    """List private intervention notes owned strictly by ``faculty.id``."""
    try:
        assigned = _load_assigned_classes(db, faculty)
        if not assigned:
            return []
        class_map = {c.id: c for c in assigned}

        if class_id is not None and class_id not in class_map:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        target_class_ids = [class_id] if class_id is not None else list(class_map.keys())
        stmt = (
            select(FacultyInterventionNote)
            .where(
                FacultyInterventionNote.faculty_user_id == faculty.id,
                FacultyInterventionNote.class_id.in_(target_class_ids),
            )
            .order_by(FacultyInterventionNote.created_at.desc())
        )
        if student_id is not None:
            stmt = stmt.where(FacultyInterventionNote.student_id == student_id)

        notes = list(db.execute(stmt).scalars().all())
        if not notes:
            return []

        subjects = {s.id: s for s in db.execute(select(Subject)).scalars().all()}
        concepts = {c.id: c for c in db.execute(select(Concept)).scalars().all()}
        student_ids = {n.student_id for n in notes if n.student_id is not None}
        students = (
            {u.id: u for u in db.execute(select(User).where(User.id.in_(student_ids))).scalars().all()}
            if student_ids
            else {}
        )
        return [_note_to_response(n, class_map, subjects, concepts, students) for n in notes]
    except FacultyServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to list intervention notes (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load intervention notes right now.") from exc


def create_intervention_note(
    db: Session,
    faculty: User,
    payload: CreateInterventionNoteRequest,
) -> FacultyInterventionNoteResponse:
    """Create a private intervention note strictly for an owned class (and enrolled student if set)."""
    try:
        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == payload.class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")

        subj = db.get(Subject, payload.subject_id)
        if subj is None:
            raise FacultyServiceError(404, "Selected subject was not found.", "SUBJECT_NOT_FOUND")

        conc: Concept | None = None
        if payload.concept_id:
            conc = db.get(Concept, payload.concept_id)
            if conc is None:
                raise FacultyServiceError(404, "Selected concept was not found.", "CONCEPT_NOT_FOUND")
            if conc.subject_id != subj.id:
                raise FacultyServiceError(
                    422,
                    "Selected concept does not belong to the chosen subject.",
                    "INVALID_CONCEPT_SUBJECT",
                )

        stu: User | None = None
        if payload.student_id is not None:
            enrollment = db.execute(
                select(ClassEnrollment).where(
                    ClassEnrollment.class_id == cls.id,
                    ClassEnrollment.student_id == payload.student_id,
                )
            ).scalar_one_or_none()
            if enrollment is None:
                raise FacultyServiceError(
                    404,
                    "Selected student is not enrolled in this class.",
                    "STUDENT_NOT_ENROLLED",
                )
            stu = db.get(User, payload.student_id)

        note = FacultyInterventionNote(
            faculty_user_id=faculty.id,
            class_id=cls.id,
            subject_id=subj.id,
            concept_id=conc.id if conc else None,
            student_id=stu.id if stu else None,
            action_type=payload.action_type,
            note=payload.note,
            completed=payload.completed,
        )
        db.add(note)
        db.commit()
        db.refresh(note)
        return _note_to_response(
            note,
            {cls.id: cls},
            {subj.id: subj},
            {conc.id: conc} if conc else {},
            {stu.id: stu} if stu else {},
        )
    except FacultyServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to create intervention note (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to save intervention note right now.") from exc


def update_intervention_note(
    db: Session,
    faculty: User,
    note_id: uuid.UUID,
    payload: UpdateInterventionNoteRequest,
) -> FacultyInterventionNoteResponse:
    """Update an intervention note owned strictly by ``faculty.id``."""
    try:
        note = db.execute(
            select(FacultyInterventionNote).where(
                FacultyInterventionNote.id == note_id,
                FacultyInterventionNote.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if note is None:
            raise FacultyServiceError(404, "Intervention note not found.", "NOTE_NOT_FOUND")

        cls = db.execute(
            select(FacultyClass).where(
                FacultyClass.id == note.class_id,
                FacultyClass.faculty_user_id == faculty.id,
            )
        ).scalar_one_or_none()
        if cls is None:
            raise FacultyServiceError(404, "Intervention note not found.", "NOTE_NOT_FOUND")

        if payload.action_type is not None:
            note.action_type = payload.action_type
        if payload.note is not None:
            note.note = payload.note
        if payload.completed is not None:
            note.completed = payload.completed

        note.updated_at = utc_now()
        db.commit()
        db.refresh(note)

        subj = db.get(Subject, note.subject_id)
        conc = db.get(Concept, note.concept_id) if note.concept_id else None
        stu = db.get(User, note.student_id) if note.student_id else None
        return _note_to_response(
            note,
            {cls.id: cls},
            {subj.id: subj} if subj else {},
            {conc.id: conc} if conc else {},
            {stu.id: stu} if stu else {},
        )
    except FacultyServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to update intervention note (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to update intervention note right now.") from exc


def get_faculty_cohort_trends(
    db: Session,
    faculty: User,
    *,
    class_id: Optional[uuid.UUID] = None,
) -> FacultyCohortTrendsResponse:
    """Compute longitudinal class trends strictly from real submitted assessment timestamps."""
    try:
        assigned = _load_assigned_classes(db, faculty)
        if not assigned:
            return FacultyCohortTrendsResponse(
                class_id=None,
                has_sufficient_data=False,
                distinct_dates_count=0,
                total_submitted_assessments=0,
                total_attempts=0,
                overall_accuracy_percent=None,
                daily_trends=[],
                concept_changes=[],
            )

        if class_id is not None:
            selected = next((c for c in assigned if c.id == class_id), None)
            if selected is None:
                raise FacultyServiceError(404, "Assigned class not found.", "CLASS_NOT_FOUND")
            target_ids = [selected.id]
        else:
            target_ids = [c.id for c in assigned]

        enrolled_ids = sorted(
            set(
                db.execute(
                    select(ClassEnrollment.student_id).where(
                        ClassEnrollment.class_id.in_(target_ids)
                    )
                )
                .scalars()
                .all()
            ),
            key=str,
        )
        if not enrolled_ids:
            return FacultyCohortTrendsResponse(
                class_id=class_id,
                has_sufficient_data=False,
                distinct_dates_count=0,
                total_submitted_assessments=0,
                total_attempts=0,
                overall_accuracy_percent=None,
                daily_trends=[],
                concept_changes=[],
            )

        sessions = list(
            db.execute(
                select(AssessmentSession).where(
                    AssessmentSession.student_id.in_(enrolled_ids),
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )
        evidence = list(
            db.execute(
                select(AssessmentEvidenceRecord)
                .join(
                    AssessmentSession,
                    AssessmentEvidenceRecord.session_id == AssessmentSession.id,
                )
                .where(
                    AssessmentEvidenceRecord.student_id.in_(enrolled_ids),
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )

        if not sessions or not evidence:
            return FacultyCohortTrendsResponse(
                class_id=class_id,
                has_sufficient_data=False,
                distinct_dates_count=0,
                total_submitted_assessments=len(sessions),
                total_attempts=len(evidence),
                overall_accuracy_percent=None,
                daily_trends=[],
                concept_changes=[],
            )

        session_date_map: dict[uuid.UUID, str] = {}
        daily_sessions: dict[str, set[uuid.UUID]] = {}
        daily_students: dict[str, set[uuid.UUID]] = {}
        daily_attempts: dict[str, list[int]] = {}  # [correct, total]

        for sess in sessions:
            ts = sess.submitted_at or sess.completed_at or sess.created_at
            day = ts.date().isoformat()
            session_date_map[sess.id] = day
            daily_sessions.setdefault(day, set()).add(sess.id)
            daily_students.setdefault(day, set()).add(sess.student_id)

        # Track per-concept daily counts for honest earliest vs latest deltas.
        concept_daily: dict[str, dict[str, list[int]]] = {}
        concept_students: dict[str, set[uuid.UUID]] = {}
        for ev in evidence:
            day = session_date_map.get(ev.session_id) or ev.answered_at.date().isoformat()
            bucket = daily_attempts.setdefault(day, [0, 0])
            bucket[1] += 1
            if ev.is_correct:
                bucket[0] += 1
            daily_students.setdefault(day, set()).add(ev.student_id)

            c_day = concept_daily.setdefault(ev.concept_id, {}).setdefault(day, [0, 0])
            c_day[1] += 1
            if ev.is_correct:
                c_day[0] += 1
            concept_students.setdefault(ev.concept_id, set()).add(ev.student_id)

        sorted_days = sorted(daily_attempts.keys())
        daily_trends: list[CohortTrendPointResponse] = []
        for day in sorted_days:
            cor, tot = daily_attempts[day]
            daily_trends.append(
                CohortTrendPointResponse(
                    date_key=day,
                    submitted_assessments_count=len(daily_sessions.get(day, set())),
                    total_attempts=tot,
                    correct_count=cor,
                    accuracy_percent=round((cor / tot) * 100.0, 1) if tot > 0 else 0.0,
                    unique_students_count=len(daily_students.get(day, set())),
                )
            )

        # Compute concept evidence deltas strictly for concepts assessed on >= 2 distinct dates.
        concepts_map = {c.id: c for c in db.execute(select(Concept)).scalars().all()}
        concept_changes: list[CohortConceptDeltaResponse] = []
        for cid, day_map in sorted(concept_daily.items()):
            if len(day_map) < 2:
                continue
            c_days = sorted(day_map.keys())
            first_day, last_day = c_days[0], c_days[-1]
            fc, ft = day_map[first_day]
            lc, lt = day_map[last_day]
            first_acc = round((fc / ft) * 100.0, 1) if ft > 0 else 0.0
            last_acc = round((lc / lt) * 100.0, 1) if lt > 0 else 0.0
            tot_all = sum(v[1] for v in day_map.values())
            conc = concepts_map.get(cid)
            concept_changes.append(
                CohortConceptDeltaResponse(
                    concept_id=cid,
                    subject_id=conc.subject_id if conc else "",
                    concept_label=_safe_title(conc.label_i18n if conc else None, cid),
                    earlier_date=first_day,
                    latest_date=last_day,
                    earlier_accuracy_percent=first_acc,
                    latest_accuracy_percent=last_acc,
                    change_percent=round(last_acc - first_acc, 1),
                    total_attempts=tot_all,
                    students_count=len(concept_students.get(cid, set())),
                )
            )

        total_att = len(evidence)
        total_cor = sum(1 for e in evidence if e.is_correct)
        overall_acc = round((total_cor / total_att) * 100.0, 1) if total_att > 0 else None

        return FacultyCohortTrendsResponse(
            class_id=class_id,
            has_sufficient_data=len(daily_trends) >= 2,
            distinct_dates_count=len(daily_trends),
            total_submitted_assessments=len(sessions),
            total_attempts=total_att,
            overall_accuracy_percent=overall_acc,
            daily_trends=daily_trends,
            concept_changes=concept_changes,
        )
    except FacultyServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to compute cohort trends (%s)", type(exc).__name__)
        raise FacultyServiceError(503, "Unable to load cohort trends right now.") from exc
