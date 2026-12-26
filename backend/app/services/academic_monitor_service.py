"""Persistent AI Academic Monitor service backed strictly by real PostgreSQL records.

Data-integrity & privacy invariants:
- ALWAYS scopes queries to the verified JWT ``student.id``; never trusts client IDs.
- Reuses existing tables: ``assessment_sessions``, ``assessment_evidence_records``,
  ``lgf_concept_snapshots`` (via ``get_student_lgf_profile``), ``subjects``, ``concepts``,
  ``concept_prerequisites``, ``academic_activities``, and ``learning_goals``.
- Read-only on assessment results and LGF snapshots — never modifies or fabricates them.
- Never treats ``not_assessed`` concepts as learning difficulties.
- Returns ``accuracy_percent=None`` when there are zero submitted attempts.
"""

import logging
import uuid
from datetime import date, timedelta

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.assessment import AssessmentEvidenceRecord, AssessmentSession
from app.models.curriculum import Concept, ConceptPrerequisite, Subject
from app.models.mixins import utc_now
from app.models.monitoring import AcademicActivity, LearningGoal
from app.models.user import User
from app.schemas.academic_monitor import (
    AcademicMonitorOverviewResponse,
    AcademicMonitorResponse,
    AssessmentTrendPointResponse,
    ConceptProgressItemResponse,
    CreateLearningGoalRequest,
    LearningGoalResponse,
    MonitorActivityItemResponse,
    MonitorRecommendationResponse,
    SubjectProgressItemResponse,
    UpdateLearningGoalRequest,
)
from app.services.lgf_service import LgfServiceError, get_student_lgf_profile

logger = logging.getLogger(__name__)


class AcademicMonitorServiceError(RuntimeError):
    """Structured error carrying HTTP status code and safe message."""

    def __init__(self, status_code: int, message: str, error_code: str = "MONITOR_ERROR") -> None:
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


def _goal_to_response(
    goal: LearningGoal,
    subject_map: dict[str, Subject],
    concept_map: dict[str, Concept],
) -> LearningGoalResponse:
    subj = subject_map.get(goal.subject_id)
    conc = concept_map.get(goal.concept_id) if goal.concept_id else None
    return LearningGoalResponse(
        id=goal.id,
        subject_id=goal.subject_id,
        subject_title=_safe_title(subj.title_i18n if subj else None, goal.subject_id),
        concept_id=goal.concept_id,
        concept_label=(
            _safe_title(conc.label_i18n if conc else None, goal.concept_id)
            if goal.concept_id
            else None
        ),
        title=goal.title,
        target_date=goal.target_date,
        completed=goal.completed,
        completed_at=goal.completed_at,
        created_at=goal.created_at,
    )


def get_student_academic_monitor(db: Session, student: User) -> AcademicMonitorResponse:
    """Compute the student's persistent Academic Monitor strictly from real records."""
    try:
        subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
        concepts = list(db.execute(select(Concept).order_by(Concept.id)).scalars().all())
        subject_map = {s.id: s for s in subjects}
        concept_map = {c.id: c for c in concepts}

        prereq_rows = list(db.execute(select(ConceptPrerequisite)).scalars().all())
        prereqs_by_dependent: dict[str, list[str]] = {}
        for edge in prereq_rows:
            prereqs_by_dependent.setdefault(edge.dependent_concept_id, []).append(
                edge.prerequisite_concept_id
            )
        for key in prereqs_by_dependent:
            prereqs_by_dependent[key].sort()

        # 1. Submitted assessment sessions strictly owned by this student.
        submitted_sessions = list(
            db.execute(
                select(AssessmentSession)
                .where(
                    AssessmentSession.student_id == student.id,
                    AssessmentSession.status == "submitted",
                )
                .order_by(AssessmentSession.submitted_at.asc(), AssessmentSession.created_at.asc())
            )
            .scalars()
            .all()
        )

        # 2. Submitted evidence records strictly owned by this student.
        submitted_evidence = list(
            db.execute(
                select(AssessmentEvidenceRecord)
                .join(
                    AssessmentSession,
                    AssessmentEvidenceRecord.session_id == AssessmentSession.id,
                )
                .where(
                    AssessmentEvidenceRecord.student_id == student.id,
                    AssessmentSession.student_id == student.id,
                    AssessmentSession.status == "submitted",
                )
            )
            .scalars()
            .all()
        )

        # 3. Read-only LGF profile (never mutates LGF snapshots).
        lgf_profile = get_student_lgf_profile(db, student)
        lgf_by_concept = {c.concept_id: c for c in lgf_profile.concepts}

        # 4. Student-owned goals and explicit logged activities.
        goals = list(
            db.execute(
                select(LearningGoal)
                .where(LearningGoal.student_id == student.id)
                .order_by(LearningGoal.completed.asc(), LearningGoal.target_date.asc())
            )
            .scalars()
            .all()
        )
        logged_activities = list(
            db.execute(
                select(AcademicActivity)
                .where(AcademicActivity.student_id == student.id)
                .order_by(AcademicActivity.occurred_at.desc())
            )
            .scalars()
            .all()
        )

        # Subject-wise progress strictly from actual submitted evidence & sessions.
        sessions_by_subject: dict[str, list[AssessmentSession]] = {}
        for sess in submitted_sessions:
            sessions_by_subject.setdefault(sess.subject_id, []).append(sess)

        evidence_by_subject: dict[str, list[AssessmentEvidenceRecord]] = {}
        for ev in submitted_evidence:
            evidence_by_subject.setdefault(ev.subject_id, []).append(ev)

        concepts_by_subject: dict[str, list[Concept]] = {}
        for conc in concepts:
            concepts_by_subject.setdefault(conc.subject_id, []).append(conc)

        subject_items: list[SubjectProgressItemResponse] = []
        for subj in subjects:
            subj_sessions = sessions_by_subject.get(subj.id, [])
            subj_ev = evidence_by_subject.get(subj.id, [])
            subj_concepts = concepts_by_subject.get(subj.id, [])
            total_attempts = len(subj_ev)
            correct_count = sum(1 for e in subj_ev if e.is_correct)
            incorrect_count = total_attempts - correct_count
            assessed_ids = {e.concept_id for e in subj_ev}
            total_conc = len(subj_concepts)
            coverage = round((len(assessed_ids) / total_conc) * 100.0, 1) if total_conc > 0 else 0.0
            accuracy = round((correct_count / total_attempts) * 100.0, 1) if total_attempts > 0 else None
            latest_ts = max(
                (s.submitted_at or s.completed_at or s.created_at for s in subj_sessions),
                default=None,
            )
            subject_items.append(
                SubjectProgressItemResponse(
                    subject_id=subj.id,
                    title=_safe_title(subj.title_i18n, subj.id),
                    completed_assessments=len(subj_sessions),
                    total_attempts=total_attempts,
                    correct_count=correct_count,
                    incorrect_count=incorrect_count,
                    concepts_assessed=len(assessed_ids),
                    total_concepts=total_conc,
                    evidence_coverage_percent=coverage,
                    accuracy_percent=accuracy,
                    latest_assessment_at=latest_ts,
                )
            )

        # Assessment progress trends strictly from real submitted sessions (oldest -> newest).
        trends: list[AssessmentTrendPointResponse] = []
        for sess in submitted_sessions:
            subj = subject_map.get(sess.subject_id)
            ts = sess.submitted_at or sess.completed_at or sess.created_at
            trends.append(
                AssessmentTrendPointResponse(
                    session_id=sess.id,
                    subject_id=sess.subject_id,
                    subject_title=_safe_title(subj.title_i18n if subj else None, sess.subject_id),
                    score_percent=round(float(sess.score_percent), 1),
                    correct_count=int(sess.correct_count),
                    total_questions=int(sess.total_questions),
                    submitted_at=ts,
                )
            )

        # Concept-level LGF statuses (preserving Not Assessed honestly).
        concept_items: list[ConceptProgressItemResponse] = []
        for item in lgf_profile.concepts:
            conc = concept_map.get(item.concept_id)
            concept_items.append(
                ConceptProgressItemResponse(
                    concept_id=item.concept_id,
                    subject_id=item.subject_id,
                    topic_id=item.topic_id,
                    concept_label=_safe_title(
                        conc.label_i18n if conc else item.concept_label,
                        item.concept_id,
                    ),
                    status=item.status,  # type: ignore[arg-type]
                    confidence=item.confidence,  # type: ignore[arg-type]
                    total_attempts=item.total_attempts,
                    correct_count=item.correct_count,
                    incorrect_count=item.incorrect_count,
                    accuracy_percent=item.accuracy_percent,
                    has_sufficient_evidence=item.has_sufficient_evidence,
                    last_assessed_at=item.last_assessed_at,
                    prerequisite_ids=prereqs_by_dependent.get(item.concept_id, []),
                )
            )

        # Explainable learning recommendations based strictly on real evidence + curated prerequisites.
        recommendations: list[MonitorRecommendationResponse] = []
        seen_rec_ids: set[str] = set()

        def _add_rec(rec: MonitorRecommendationResponse) -> None:
            if rec.id not in seen_rec_ids:
                seen_rec_ids.add(rec.id)
                recommendations.append(rec)

        if not submitted_sessions:
            first_subj = subjects[0] if subjects else None
            if first_subj is not None:
                _add_rec(
                    MonitorRecommendationResponse(
                        id="start-first-diagnostic",
                        kind="start_diagnostic",
                        subject_id=first_subj.id,
                        subject_title=_safe_title(first_subj.title_i18n, first_subj.id),
                        reason_code="why_start_diagnostic",
                        reason=(
                            "No submitted diagnostic assessments exist yet. Complete a short "
                            "diagnostic assessment to begin building real progress evidence."
                        ),
                        action_path="/dashboard/assessment",
                    )
                )
        else:
            for item in concept_items:
                subj = subject_map.get(item.subject_id)
                subj_title = _safe_title(subj.title_i18n if subj else None, item.subject_id)
                conc_label = item.concept_label

                if item.status == "needs_more_practice":
                    flagged_prereq = False
                    for prereq_id in item.prerequisite_ids:
                        p_lgf = lgf_by_concept.get(prereq_id)
                        p_conc = concept_map.get(prereq_id)
                        if p_lgf is None or p_lgf.status in (
                            "not_assessed",
                            "needs_more_practice",
                            "developing",
                        ):
                            p_label = _safe_title(p_conc.label_i18n if p_conc else None, prereq_id)
                            status_note = p_lgf.status.replace("_", " ") if p_lgf else "not assessed"
                            _add_rec(
                                MonitorRecommendationResponse(
                                    id=f"prereq-{item.concept_id}-{prereq_id}",
                                    kind="revisit_prerequisite",
                                    subject_id=item.subject_id,
                                    subject_title=subj_title,
                                    concept_id=item.concept_id,
                                    concept_label=conc_label,
                                    prerequisite_id=prereq_id,
                                    prerequisite_label=p_label,
                                    reason_code="why_prereq",
                                    reason=(
                                        f"'{conc_label['en']}' shows repeated difficulty "
                                        f"({item.correct_count}/{item.total_attempts} correct) and its "
                                        f"curated prerequisite '{p_label['en']}' is currently {status_note}."
                                    ),
                                    action_path="/dashboard/knowledge-graph",
                                )
                            )
                            flagged_prereq = True

                    if not flagged_prereq:
                        _add_rec(
                            MonitorRecommendationResponse(
                                id=f"practice-{item.concept_id}",
                                kind="practice_concept",
                                subject_id=item.subject_id,
                                subject_title=subj_title,
                                concept_id=item.concept_id,
                                concept_label=conc_label,
                                reason_code="why_practice",
                                reason=(
                                    f"Recorded {item.correct_count}/{item.total_attempts} correct "
                                    f"attempts for '{conc_label['en']}'. Guided revision and "
                                    "practice are recommended before reassessing."
                                ),
                                action_path="/dashboard/mentor",
                            )
                        )
                elif item.status == "developing":
                    _add_rec(
                        MonitorRecommendationResponse(
                            id=f"evidence-{item.concept_id}",
                            kind="gather_evidence",
                            subject_id=item.subject_id,
                            subject_title=subj_title,
                            concept_id=item.concept_id,
                            concept_label=conc_label,
                            reason_code="why_evidence",
                            reason=(
                                f"Only {item.total_attempts} attempt(s) recorded for "
                                f"'{conc_label['en']}' ({item.confidence} confidence). "
                                "More diagnostic practice is needed before drawing conclusions."
                            ),
                            action_path="/dashboard/assessment",
                        )
                    )

        today = date.today()
        soon = today + timedelta(days=7)
        for goal in goals:
            if not goal.completed and goal.target_date <= soon:
                subj = subject_map.get(goal.subject_id)
                conc = concept_map.get(goal.concept_id) if goal.concept_id else None
                _add_rec(
                    MonitorRecommendationResponse(
                        id=f"goal-{goal.id}",
                        kind="review_goal",
                        subject_id=goal.subject_id,
                        subject_title=_safe_title(subj.title_i18n if subj else None, goal.subject_id),
                        concept_id=goal.concept_id,
                        concept_label=(
                            _safe_title(conc.label_i18n if conc else None, goal.concept_id)
                            if goal.concept_id
                            else None
                        ),
                        reason_code="why_goal",
                        reason=(
                            f"Your learning goal '{goal.title}' has target date "
                            f"{goal.target_date.isoformat()}."
                        ),
                        action_path="/dashboard/assessment",
                    )
                )

        # Activity timeline strictly from real records (zero invented entries).
        timeline: list[MonitorActivityItemResponse] = []
        logged_session_ids = {
            act.assessment_session_id
            for act in logged_activities
            if act.assessment_session_id is not None and act.activity_type == "assessment_completed"
        }
        for sess in submitted_sessions:
            if sess.id in logged_session_ids:
                continue
            subj = subject_map.get(sess.subject_id)
            ts = sess.submitted_at or sess.completed_at or sess.created_at
            timeline.append(
                MonitorActivityItemResponse(
                    id=f"session-{sess.id}",
                    activity_type="assessment_completed",
                    subject_id=sess.subject_id,
                    subject_title=_safe_title(subj.title_i18n if subj else None, sess.subject_id),
                    assessment_session_id=sess.id,
                    score_percent=round(float(sess.score_percent), 1),
                    correct_count=int(sess.correct_count),
                    total_questions=int(sess.total_questions),
                    source="assessment",
                    occurred_at=ts,
                )
            )

        for act in logged_activities:
            subj = subject_map.get(act.subject_id)
            conc = concept_map.get(act.concept_id) if act.concept_id else None
            timeline.append(
                MonitorActivityItemResponse(
                    id=f"activity-{act.id}",
                    activity_type=act.activity_type,  # type: ignore[arg-type]
                    subject_id=act.subject_id,
                    subject_title=_safe_title(subj.title_i18n if subj else None, act.subject_id),
                    concept_id=act.concept_id,
                    concept_label=(
                        _safe_title(conc.label_i18n if conc else None, act.concept_id)
                        if act.concept_id
                        else None
                    ),
                    assessment_session_id=act.assessment_session_id,
                    source="activity_log",
                    occurred_at=act.occurred_at,
                )
            )

        # Include goals without matching activity_log entries so older records appear cleanly.
        has_goal_events = any(a.activity_type in ("goal_created", "goal_completed") for a in logged_activities)
        if not has_goal_events:
            for goal in goals:
                subj = subject_map.get(goal.subject_id)
                conc = concept_map.get(goal.concept_id) if goal.concept_id else None
                timeline.append(
                    MonitorActivityItemResponse(
                        id=f"goal-created-{goal.id}",
                        activity_type="goal_created",
                        subject_id=goal.subject_id,
                        subject_title=_safe_title(subj.title_i18n if subj else None, goal.subject_id),
                        concept_id=goal.concept_id,
                        concept_label=(
                            _safe_title(conc.label_i18n if conc else None, goal.concept_id)
                            if goal.concept_id
                            else None
                        ),
                        goal_title=goal.title,
                        source="goal",
                        occurred_at=goal.created_at,
                    )
                )
                if goal.completed and goal.completed_at is not None:
                    timeline.append(
                        MonitorActivityItemResponse(
                            id=f"goal-completed-{goal.id}",
                            activity_type="goal_completed",
                            subject_id=goal.subject_id,
                            subject_title=_safe_title(subj.title_i18n if subj else None, goal.subject_id),
                            concept_id=goal.concept_id,
                            concept_label=(
                                _safe_title(conc.label_i18n if conc else None, goal.concept_id)
                                if goal.concept_id
                                else None
                            ),
                            goal_title=goal.title,
                            source="goal",
                            occurred_at=goal.completed_at,
                        )
                    )

        timeline.sort(key=lambda entry: entry.occurred_at, reverse=True)

        active_goals_count = sum(1 for g in goals if not g.completed)
        completed_goals_count = sum(1 for g in goals if g.completed)
        has_real_data = bool(submitted_sessions or goals or logged_activities)

        overview = AcademicMonitorOverviewResponse(
            total_completed_assessments=len(submitted_sessions),
            total_submitted_evidence_records=len(submitted_evidence),
            concepts_assessed=lgf_profile.metrics.concepts_assessed,
            total_catalog_concepts=lgf_profile.metrics.total_catalog_concepts,
            strong_evidence_count=lgf_profile.metrics.strong_evidence_count,
            developing_count=lgf_profile.metrics.developing_count,
            needs_more_practice_count=lgf_profile.metrics.needs_practice_count,
            not_assessed_count=lgf_profile.metrics.not_assessed_count,
            evidence_coverage_percent=lgf_profile.metrics.evidence_coverage_percent,
            active_goals_count=active_goals_count,
            completed_goals_count=completed_goals_count,
            total_recorded_activities=len(timeline),
            has_real_activity=has_real_data,
        )

        return AcademicMonitorResponse(
            student_id=student.id,
            has_real_data=has_real_data,
            generated_at=utc_now(),
            overview=overview,
            subjects=subject_items,
            assessment_trends=trends,
            concepts=concept_items,
            recommendations=recommendations,
            timeline=timeline,
            goals=[_goal_to_response(g, subject_map, concept_map) for g in goals],
        )
    except LgfServiceError as exc:
        raise AcademicMonitorServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except SQLAlchemyError as exc:
        logger.error("Failed to build academic monitor (%s)", type(exc).__name__)
        raise AcademicMonitorServiceError(
            503,
            "Unable to load your Academic Monitor right now.",
        ) from exc


def list_student_goals(db: Session, student: User) -> list[LearningGoalResponse]:
    try:
        subjects = {s.id: s for s in db.execute(select(Subject)).scalars().all()}
        concepts = {c.id: c for c in db.execute(select(Concept)).scalars().all()}
        goals = list(
            db.execute(
                select(LearningGoal)
                .where(LearningGoal.student_id == student.id)
                .order_by(LearningGoal.completed.asc(), LearningGoal.target_date.asc())
            )
            .scalars()
            .all()
        )
        return [_goal_to_response(g, subjects, concepts) for g in goals]
    except SQLAlchemyError as exc:
        logger.error("Failed to list learning goals (%s)", type(exc).__name__)
        raise AcademicMonitorServiceError(503, "Unable to load learning goals right now.") from exc


def create_student_goal(
    db: Session,
    student: User,
    payload: CreateLearningGoalRequest,
) -> LearningGoalResponse:
    try:
        subject_obj = db.get(Subject, payload.subject_id)
        if subject_obj is None:
            raise AcademicMonitorServiceError(404, "Selected subject was not found.", "SUBJECT_NOT_FOUND")

        concept_obj: Concept | None = None
        if payload.concept_id:
            concept_obj = db.get(Concept, payload.concept_id)
            if concept_obj is None:
                raise AcademicMonitorServiceError(404, "Selected concept was not found.", "CONCEPT_NOT_FOUND")
            if concept_obj.subject_id != subject_obj.id:
                raise AcademicMonitorServiceError(
                    422,
                    "Selected concept does not belong to the chosen subject.",
                    "INVALID_CONCEPT_SUBJECT",
                )

        now = utc_now()
        goal = LearningGoal(
            student_id=student.id,
            subject_id=subject_obj.id,
            concept_id=concept_obj.id if concept_obj else None,
            title=payload.title,
            target_date=payload.target_date,
            completed=False,
        )
        db.add(goal)
        db.add(
            AcademicActivity(
                student_id=student.id,
                subject_id=subject_obj.id,
                concept_id=concept_obj.id if concept_obj else None,
                activity_type="goal_created",
                source="goal",
                occurred_at=now,
            )
        )
        db.commit()
        db.refresh(goal)
        return _goal_to_response(
            goal,
            {subject_obj.id: subject_obj},
            {concept_obj.id: concept_obj} if concept_obj else {},
        )
    except AcademicMonitorServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to create learning goal (%s)", type(exc).__name__)
        raise AcademicMonitorServiceError(503, "Unable to save your learning goal right now.") from exc


def update_student_goal(
    db: Session,
    student: User,
    goal_id: uuid.UUID,
    payload: UpdateLearningGoalRequest,
) -> LearningGoalResponse:
    try:
        goal = db.execute(
            select(LearningGoal).where(
                LearningGoal.id == goal_id,
                LearningGoal.student_id == student.id,
            )
        ).scalar_one_or_none()
        if goal is None:
            raise AcademicMonitorServiceError(404, "Learning goal not found.", "GOAL_NOT_FOUND")

        if payload.title is not None:
            goal.title = payload.title
        if payload.target_date is not None:
            goal.target_date = payload.target_date
        if payload.completed is not None and payload.completed != goal.completed:
            goal.completed = payload.completed
            if payload.completed:
                now = utc_now()
                goal.completed_at = now
                db.add(
                    AcademicActivity(
                        student_id=student.id,
                        subject_id=goal.subject_id,
                        concept_id=goal.concept_id,
                        activity_type="goal_completed",
                        source="goal",
                        occurred_at=now,
                    )
                )
            else:
                goal.completed_at = None

        db.commit()
        db.refresh(goal)
        subj = db.get(Subject, goal.subject_id)
        conc = db.get(Concept, goal.concept_id) if goal.concept_id else None
        return _goal_to_response(
            goal,
            {subj.id: subj} if subj else {},
            {conc.id: conc} if conc else {},
        )
    except AcademicMonitorServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to update learning goal (%s)", type(exc).__name__)
        raise AcademicMonitorServiceError(503, "Unable to update your learning goal right now.") from exc


def delete_student_goal(
    db: Session,
    student: User,
    goal_id: uuid.UUID,
) -> None:
    try:
        goal = db.execute(
            select(LearningGoal).where(
                LearningGoal.id == goal_id,
                LearningGoal.student_id == student.id,
            )
        ).scalar_one_or_none()
        if goal is None:
            raise AcademicMonitorServiceError(404, "Learning goal not found.", "GOAL_NOT_FOUND")
        db.delete(goal)
        db.commit()
    except AcademicMonitorServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to delete learning goal (%s)", type(exc).__name__)
        raise AcademicMonitorServiceError(503, "Unable to delete your learning goal right now.") from exc
