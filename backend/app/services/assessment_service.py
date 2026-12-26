"""Service layer for persistent diagnostic assessments and LGF-ready evidence."""

import logging
import uuid
from collections import defaultdict

from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.models.assessment import (
    AssessmentEvidenceRecord,
    AssessmentQuestion,
    AssessmentSession,
)
from app.models.curriculum import Concept, Subject, Topic
from app.models.mixins import utc_now
from app.models.user import User
from app.schemas.assessment import (
    AssessmentEvidenceItemResponse,
    AssessmentHistoryItemResponse,
    AssessmentOptionPublic,
    AssessmentQuestionPublicResponse,
    AssessmentSessionCreateResponse,
    AssessmentSessionResultsResponse,
    AssessmentSubjectResponse,
    AssessmentTopicResponse,
    CreateAssessmentSessionRequest,
    QuestionReviewResponse,
    SubmitAssessmentAnswersRequest,
    TopicPerformanceResponse,
)

logger = logging.getLogger(__name__)


class AssessmentServiceError(RuntimeError):
    """Structured error carrying an appropriate HTTP status code."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def _to_public_question(
    q: AssessmentQuestion,
    concept_labels: dict[str, dict[str, str]],
) -> AssessmentQuestionPublicResponse:
    """Serialize a question WITHOUT correct_option_id or explanation."""
    options = [
        AssessmentOptionPublic(id=str(opt["id"]), label=opt["label"])
        for opt in (q.options_i18n or [])
    ]
    return AssessmentQuestionPublicResponse(
        id=q.id,
        subject_id=q.subject_id,
        topic_id=q.topic_id,
        concept_id=q.concept_id,
        concept_label=concept_labels.get(q.concept_id, {"en": q.concept_id, "ta": q.concept_id, "hi": q.concept_id}),
        prerequisite_concept_ids=list(q.prerequisite_concept_ids or []),
        difficulty=q.difficulty,  # type: ignore[arg-type]
        prompt=q.prompt_i18n,
        options=options,
    )


def _load_concept_labels(db: Session, concept_ids: set[str]) -> dict[str, dict[str, str]]:
    if not concept_ids:
        return {}
    rows = db.execute(
        select(Concept.id, Concept.label_i18n).where(Concept.id.in_(concept_ids))
    ).all()
    return {cid: labels for cid, labels in rows}


def list_subjects(db: Session) -> list[AssessmentSubjectResponse]:
    try:
        subjects = db.execute(select(Subject).order_by(Subject.id)).scalars().all()
        topics = db.execute(select(Topic.id, Topic.subject_id)).all()
        q_counts = dict(
            db.execute(
                select(AssessmentQuestion.subject_id, func.count(AssessmentQuestion.id)).group_by(
                    AssessmentQuestion.subject_id
                )
            ).all()
        )
        topics_by_subject: dict[str, list[str]] = defaultdict(list)
        for tid, sid in topics:
            topics_by_subject[sid].append(tid)

        return [
            AssessmentSubjectResponse(
                id=s.id,
                title=s.title_i18n,
                description=s.description_i18n,
                estimated_minutes=s.estimated_minutes,
                topic_ids=sorted(topics_by_subject.get(s.id, [])),
                question_count=int(q_counts.get(s.id, 0)),
            )
            for s in subjects
        ]
    except SQLAlchemyError as exc:
        logger.error("Failed to list subjects (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to load subjects right now.") from exc


def list_topics_for_subject(
    db: Session,
    subject_id: str,
) -> list[AssessmentTopicResponse]:
    try:
        subject = db.get(Subject, subject_id)
        if subject is None:
            raise AssessmentServiceError(404, "Subject not found.")

        topics = (
            db.execute(
                select(Topic)
                .where(Topic.subject_id == subject_id)
                .order_by(Topic.id)
            )
            .scalars()
            .all()
        )
        concepts = db.execute(
            select(Concept.id, Concept.topic_id).where(Concept.subject_id == subject_id)
        ).all()
        q_counts = dict(
            db.execute(
                select(AssessmentQuestion.topic_id, func.count(AssessmentQuestion.id))
                .where(AssessmentQuestion.subject_id == subject_id)
                .group_by(AssessmentQuestion.topic_id)
            ).all()
        )
        concepts_by_topic: dict[str, list[str]] = defaultdict(list)
        for cid, tid in concepts:
            concepts_by_topic[tid].append(cid)

        return [
            AssessmentTopicResponse(
                id=t.id,
                subject_id=t.subject_id,
                name=t.name_i18n,
                description=t.description_i18n,
                concept_ids=sorted(concepts_by_topic.get(t.id, [])),
                question_count=int(q_counts.get(t.id, 0)),
            )
            for t in topics
        ]
    except AssessmentServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to list topics (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to load topics right now.") from exc


def list_public_questions(
    db: Session,
    subject_id: str | None = None,
    topic_ids: list[str] | None = None,
) -> list[AssessmentQuestionPublicResponse]:
    """Return questions WITHOUT correct answers or explanations."""
    try:
        stmt = select(AssessmentQuestion).order_by(AssessmentQuestion.id)
        if subject_id:
            if db.get(Subject, subject_id) is None:
                raise AssessmentServiceError(404, "Subject not found.")
            stmt = stmt.where(AssessmentQuestion.subject_id == subject_id)
        if topic_ids:
            stmt = stmt.where(AssessmentQuestion.topic_id.in_(topic_ids))

        questions = db.execute(stmt).scalars().all()
        concept_labels = _load_concept_labels(db, {q.concept_id for q in questions})
        return [_to_public_question(q, concept_labels) for q in questions]
    except AssessmentServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to list questions (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to load questions right now.") from exc


def create_assessment_session(
    db: Session,
    student: User,
    payload: CreateAssessmentSessionRequest,
) -> AssessmentSessionCreateResponse:
    try:
        subject = db.get(Subject, payload.subject_id)
        if subject is None:
            raise AssessmentServiceError(404, "Subject not found.")

        valid_topics = (
            db.execute(
                select(Topic.id).where(Topic.subject_id == payload.subject_id)
            )
            .scalars()
            .all()
        )
        valid_topic_set = set(valid_topics)

        if payload.topic_ids:
            invalid_topics = [t for t in payload.topic_ids if t not in valid_topic_set]
            if invalid_topics:
                raise AssessmentServiceError(
                    422,
                    "One or more selected topics do not belong to the chosen subject.",
                )
            selected_topic_ids = list(dict.fromkeys(payload.topic_ids))
        else:
            selected_topic_ids = sorted(valid_topic_set)

        questions = (
            db.execute(
                select(AssessmentQuestion)
                .where(
                    AssessmentQuestion.subject_id == payload.subject_id,
                    AssessmentQuestion.topic_id.in_(selected_topic_ids),
                )
                .order_by(AssessmentQuestion.id)
            )
            .scalars()
            .all()
        )
        if not questions:
            raise AssessmentServiceError(
                422,
                "No assessment questions are available for the selected topics.",
            )

        session_row = AssessmentSession(
            student_id=student.id,
            subject_id=payload.subject_id,
            status="in_progress",
            selected_topic_ids=selected_topic_ids,
            question_ids=[q.id for q in questions],
            total_questions=len(questions),
            correct_count=0,
            incorrect_count=0,
            unanswered_count=0,
            score_percent=0.0,
            is_provisional=True,
            completed_at=None,
            submitted_at=None,
        )
        db.add(session_row)
        db.commit()
        db.refresh(session_row)

        concept_labels = _load_concept_labels(db, {q.concept_id for q in questions})
        return AssessmentSessionCreateResponse(
            session_id=session_row.id,
            subject_id=session_row.subject_id,
            status="in_progress",
            selected_topic_ids=list(session_row.selected_topic_ids),
            total_questions=session_row.total_questions,
            questions=[_to_public_question(q, concept_labels) for q in questions],
            created_at=session_row.created_at,
        )
    except AssessmentServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to create assessment session (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to start assessment session right now.") from exc


def _build_results_response(
    db: Session,
    session_row: AssessmentSession,
    questions_by_id: dict[str, AssessmentQuestion],
    evidence_rows: list[AssessmentEvidenceRecord],
) -> AssessmentSessionResultsResponse:
    topic_ids = {q.topic_id for q in questions_by_id.values()}
    topic_rows = (
        db.execute(select(Topic.id, Topic.name_i18n).where(Topic.id.in_(topic_ids))).all()
        if topic_ids
        else []
    )
    topic_names = {tid: name for tid, name in topic_rows}
    concept_labels = _load_concept_labels(
        db,
        {q.concept_id for q in questions_by_id.values()},
    )

    topic_stats: dict[str, list[int]] = {}
    reviews: list[QuestionReviewResponse] = []
    evidence_items: list[AssessmentEvidenceItemResponse] = []

    evidence_by_qid = {ev.question_id: ev for ev in evidence_rows}
    ordered_qids = list(session_row.question_ids or evidence_by_qid.keys())

    for qid in ordered_qids:
        q = questions_by_id.get(qid)
        ev = evidence_by_qid.get(qid)
        if q is None or ev is None:
            continue

        stat = topic_stats.setdefault(q.topic_id, [0, 0, 0])
        stat[0] += 1
        if ev.is_correct:
            stat[1] += 1
        else:
            stat[2] += 1

        options = [
            AssessmentOptionPublic(id=str(opt["id"]), label=opt["label"])
            for opt in (q.options_i18n or [])
        ]
        reviews.append(
            QuestionReviewResponse(
                question_id=q.id,
                subject_id=q.subject_id,
                topic_id=q.topic_id,
                concept_id=q.concept_id,
                concept_label=concept_labels.get(
                    q.concept_id,
                    {"en": q.concept_id, "ta": q.concept_id, "hi": q.concept_id},
                ),
                prerequisite_concept_ids=list(q.prerequisite_concept_ids or []),
                difficulty=q.difficulty,  # type: ignore[arg-type]
                prompt=q.prompt_i18n,
                options=options,
                selected_option_id=ev.selected_option_id,
                correct_option_id=ev.correct_option_id,
                is_correct=ev.is_correct,
                explanation=q.explanation_i18n,
            )
        )
        evidence_items.append(
            AssessmentEvidenceItemResponse(
                attempt_id=ev.id,
                session_id=ev.session_id,
                student_id=ev.student_id,
                subject_id=ev.subject_id,
                topic_id=ev.topic_id,
                concept_id=ev.concept_id,
                question_id=ev.question_id,
                selected_option_id=ev.selected_option_id,
                correct_option_id=ev.correct_option_id,
                is_correct=ev.is_correct,
                difficulty=ev.difficulty,  # type: ignore[arg-type]
                prerequisite_concept_ids=list(q.prerequisite_concept_ids or []),
                answered_at=ev.answered_at,
            )
        )

    topic_performance = [
        TopicPerformanceResponse(
            topic_id=tid,
            topic_name=topic_names.get(tid, {"en": tid, "ta": tid, "hi": tid}),
            total=total,
            correct=correct,
            incorrect=incorrect,
            score_percent=round((correct / total) * 100, 2) if total else 0.0,
        )
        for tid, (total, correct, incorrect) in topic_stats.items()
    ]

    submitted_ts = session_row.submitted_at or session_row.completed_at or utc_now()
    return AssessmentSessionResultsResponse(
        session_id=session_row.id,
        student_id=session_row.student_id,
        subject_id=session_row.subject_id,
        status="submitted",
        is_provisional=session_row.is_provisional,
        total_questions=session_row.total_questions,
        correct_count=session_row.correct_count,
        incorrect_count=session_row.incorrect_count,
        unanswered_count=session_row.unanswered_count,
        score_percent=session_row.score_percent,
        completed_at=submitted_ts,
        submitted_at=submitted_ts,
        topic_performance=topic_performance,
        reviews=reviews,
        evidence_records=evidence_items,
    )


def submit_assessment_session(
    db: Session,
    student: User,
    session_id: uuid.UUID,
    payload: SubmitAssessmentAnswersRequest,
) -> AssessmentSessionResultsResponse:
    try:
        session_row = db.execute(
            select(AssessmentSession)
            .where(
                AssessmentSession.id == session_id,
                AssessmentSession.student_id == student.id,
            )
        ).scalar_one_or_none()
        if session_row is None:
            raise AssessmentServiceError(404, "Assessment session not found.")

        if session_row.status == "submitted":
            raise AssessmentServiceError(
                409,
                "This assessment session has already been submitted.",
            )

        expected_qids = list(session_row.question_ids or [])
        expected_set = set(expected_qids)
        extra_qids = [qid for qid in payload.answers if qid not in expected_set]
        if extra_qids:
            raise AssessmentServiceError(
                422,
                "Submitted answers contain invalid or unrelated question IDs.",
            )

        questions = (
            db.execute(
                select(AssessmentQuestion).where(AssessmentQuestion.id.in_(expected_qids))
            )
            .scalars()
            .all()
        )
        questions_by_id = {q.id: q for q in questions}

        # Validate every supplied option ID against the question's actual choices.
        for qid, selected in payload.answers.items():
            if selected is None:
                continue
            q = questions_by_id.get(qid)
            if q is None:
                raise AssessmentServiceError(422, "Unknown question ID in submission.")
            valid_opts = {str(opt["id"]) for opt in (q.options_i18n or [])}
            if selected not in valid_opts:
                raise AssessmentServiceError(
                    422,
                    "Submitted answer option is not valid for the given question.",
                )

        now = utc_now()
        correct_count = 0
        incorrect_count = 0
        unanswered_count = 0
        evidence_rows: list[AssessmentEvidenceRecord] = []

        for qid in expected_qids:
            q = questions_by_id[qid]
            selected = payload.answers.get(qid)
            if selected is None or not str(selected).strip():
                unanswered_count += 1
                incorrect_count += 1
                is_correct = False
                cleaned_selected: str | None = None
            else:
                cleaned_selected = str(selected).strip()
                is_correct = cleaned_selected == q.correct_option_id
                if is_correct:
                    correct_count += 1
                else:
                    incorrect_count += 1

            ev = AssessmentEvidenceRecord(
                session_id=session_row.id,
                student_id=student.id,
                subject_id=q.subject_id,
                topic_id=q.topic_id,
                concept_id=q.concept_id,
                question_id=q.id,
                selected_option_id=cleaned_selected,
                correct_option_id=q.correct_option_id,
                is_correct=is_correct,
                difficulty=q.difficulty,
                answered_at=now,
            )
            db.add(ev)
            evidence_rows.append(ev)

        total = len(expected_qids)
        score_percent = round((correct_count / total) * 100, 2) if total > 0 else 0.0

        session_row.status = "submitted"
        session_row.total_questions = total
        session_row.correct_count = correct_count
        session_row.incorrect_count = incorrect_count
        session_row.unanswered_count = unanswered_count
        session_row.score_percent = score_percent
        session_row.completed_at = now
        session_row.submitted_at = now
        session_row.is_provisional = True

        db.commit()
        for ev in evidence_rows:
            db.refresh(ev)
        db.refresh(session_row)

        # Persist updated LGF concept snapshots idempotently after assessment submission.
        # Keep assessment submission successful even if snapshot refresh hits a transient error.
        try:
            from app.services.lgf_service import refresh_student_lgf_snapshots

            refresh_student_lgf_snapshots(
                db,
                student,
                source_session_id=session_row.id,
            )
        except Exception as lgf_exc:  # noqa: BLE001
            logger.warning(
                "Deferred LGF snapshot refresh after assessment submit (%s)",
                type(lgf_exc).__name__,
            )

        return _build_results_response(db, session_row, questions_by_id, evidence_rows)
    except AssessmentServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to submit assessment session (%s)", type(exc).__name__)
        raise AssessmentServiceError(
            503,
            "Unable to save assessment submission right now. Please retry.",
        ) from exc


def list_student_sessions(
    db: Session,
    student: User,
) -> list[AssessmentHistoryItemResponse]:
    try:
        sessions = (
            db.execute(
                select(AssessmentSession)
                .where(AssessmentSession.student_id == student.id)
                .order_by(AssessmentSession.created_at.desc())
            )
            .scalars()
            .all()
        )
        if not sessions:
            return []

        subject_ids = {s.subject_id for s in sessions}
        subject_titles = dict(
            db.execute(
                select(Subject.id, Subject.title_i18n).where(Subject.id.in_(subject_ids))
            ).all()
        )
        all_topic_ids = {tid for s in sessions for tid in (s.selected_topic_ids or [])}
        topic_names = (
            dict(
                db.execute(
                    select(Topic.id, Topic.name_i18n).where(Topic.id.in_(all_topic_ids))
                ).all()
            )
            if all_topic_ids
            else {}
        )

        return [
            AssessmentHistoryItemResponse(
                session_id=s.id,
                subject_id=s.subject_id,
                subject_title=subject_titles.get(
                    s.subject_id,
                    {"en": s.subject_id, "ta": s.subject_id, "hi": s.subject_id},
                ),
                selected_topic_ids=list(s.selected_topic_ids or []),
                topic_names=[
                    topic_names.get(tid, {"en": tid, "ta": tid, "hi": tid})
                    for tid in (s.selected_topic_ids or [])
                ],
                status=s.status,  # type: ignore[arg-type]
                total_questions=s.total_questions,
                correct_count=s.correct_count,
                incorrect_count=s.incorrect_count,
                unanswered_count=s.unanswered_count,
                score_percent=s.score_percent,
                is_provisional=s.is_provisional,
                created_at=s.created_at,
                submitted_at=s.submitted_at,
            )
            for s in sessions
        ]
    except SQLAlchemyError as exc:
        logger.error("Failed to list assessment history (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to load assessment history right now.") from exc


def get_session_results(
    db: Session,
    student: User,
    session_id: uuid.UUID,
) -> AssessmentSessionResultsResponse:
    try:
        session_row = db.execute(
            select(AssessmentSession)
            .options(selectinload(AssessmentSession.evidence_records))
            .where(
                AssessmentSession.id == session_id,
                AssessmentSession.student_id == student.id,
            )
        ).scalar_one_or_none()
        if session_row is None:
            raise AssessmentServiceError(404, "Assessment session not found.")

        if session_row.status != "submitted":
            raise AssessmentServiceError(
                409,
                "Results are only available after the assessment session is submitted.",
            )

        qids = list(session_row.question_ids or [ev.question_id for ev in session_row.evidence_records])
        questions = (
            db.execute(select(AssessmentQuestion).where(AssessmentQuestion.id.in_(qids)))
            .scalars()
            .all()
        )
        questions_by_id = {q.id: q for q in questions}
        return _build_results_response(
            db,
            session_row,
            questions_by_id,
            list(session_row.evidence_records),
        )
    except AssessmentServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to fetch assessment results (%s)", type(exc).__name__)
        raise AssessmentServiceError(503, "Unable to load assessment results right now.") from exc
