"""Persistent Learning Analytics service backed strictly by real PostgreSQL records.

Data-integrity & privacy invariants:
- Strictly scoped to the verified JWT ``student.id``; never accepts client student IDs.
- Read-only across ``assessment_sessions``, ``assessment_evidence_records``,
  ``lgf_concept_snapshots`` (via ``get_student_lgf_profile``), ``subjects``, ``concepts``,
  and ``concept_prerequisites``.
- Never fabricates scores, trends, or mastery claims.
- Returns ``accuracy_percent=None`` whenever zero submitted answers exist.
- Flags ``has_sufficient_trend=False`` when fewer than 2 submitted sessions exist.
- Never classifies ``not_assessed`` concepts as learning weaknesses.
"""

import logging
from typing import Optional

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.assessment import AssessmentEvidenceRecord, AssessmentSession
from app.models.curriculum import Concept, ConceptPrerequisite, Subject
from app.models.mixins import utc_now
from app.models.user import User
from app.schemas.learning_analytics import (
    AnalyticsConceptItemResponse,
    AnalyticsInsightResponse,
    AnalyticsOverviewResponse,
    AnalyticsTrendPointResponse,
    LearningAnalyticsResponse,
    LgfStatusDistributionResponse,
    SubjectAnalyticsItemResponse,
)
from app.services.lgf_service import LgfServiceError, get_student_lgf_profile

logger = logging.getLogger(__name__)


class LearningAnalyticsServiceError(RuntimeError):
    """Structured error carrying HTTP status code and safe message."""

    def __init__(self, status_code: int, message: str, error_code: str = "ANALYTICS_ERROR") -> None:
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


def get_student_learning_analytics(
    db: Session,
    student: User,
    *,
    subject_id: Optional[str] = None,
) -> LearningAnalyticsResponse:
    """Compute student-specific Learning Analytics strictly from submitted records."""
    try:
        all_subjects = list(db.execute(select(Subject).order_by(Subject.id)).scalars().all())
        subject_map = {s.id: s for s in all_subjects}

        if subject_id and subject_id not in subject_map:
            raise LearningAnalyticsServiceError(
                404,
                "Selected subject was not found.",
                "SUBJECT_NOT_FOUND",
            )

        selected_subjects = [subject_map[subject_id]] if subject_id else all_subjects

        all_concepts = list(db.execute(select(Concept).order_by(Concept.id)).scalars().all())
        concept_map = {c.id: c for c in all_concepts}

        prereq_rows = list(db.execute(select(ConceptPrerequisite)).scalars().all())
        prereqs_by_dependent: dict[str, list[str]] = {}
        for edge in prereq_rows:
            prereqs_by_dependent.setdefault(edge.dependent_concept_id, []).append(
                edge.prerequisite_concept_id
            )
        for key in prereqs_by_dependent:
            prereqs_by_dependent[key].sort()

        session_stmt = select(AssessmentSession).where(
            AssessmentSession.student_id == student.id,
            AssessmentSession.status == "submitted",
        )
        if subject_id:
            session_stmt = session_stmt.where(AssessmentSession.subject_id == subject_id)
        session_stmt = session_stmt.order_by(
            AssessmentSession.submitted_at.asc(),
            AssessmentSession.created_at.asc(),
        )
        submitted_sessions = list(db.execute(session_stmt).scalars().all())

        evidence_stmt = (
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
        if subject_id:
            evidence_stmt = evidence_stmt.where(AssessmentEvidenceRecord.subject_id == subject_id)
        submitted_evidence = list(db.execute(evidence_stmt).scalars().all())

        lgf_profile = get_student_lgf_profile(db, student)
        lgf_by_concept = {c.concept_id: c for c in lgf_profile.concepts}

        # Chronological overall & per-subject score trends.
        trends_all: list[AnalyticsTrendPointResponse] = []
        trends_by_subject: dict[str, list[AnalyticsTrendPointResponse]] = {}
        for sess in submitted_sessions:
            subj = subject_map.get(sess.subject_id)
            ts = sess.submitted_at or sess.completed_at or sess.created_at
            pt = AnalyticsTrendPointResponse(
                session_id=sess.id,
                subject_id=sess.subject_id,
                subject_title=_safe_title(subj.title_i18n if subj else None, sess.subject_id),
                score_percent=round(float(sess.score_percent), 1),
                correct_count=int(sess.correct_count),
                total_questions=int(sess.total_questions),
                submitted_at=ts,
            )
            trends_all.append(pt)
            trends_by_subject.setdefault(sess.subject_id, []).append(pt)

        # Subject-wise analytics (strictly real counts & nullable accuracy).
        evidence_by_subject: dict[str, list[AssessmentEvidenceRecord]] = {}
        for ev in submitted_evidence:
            evidence_by_subject.setdefault(ev.subject_id, []).append(ev)

        concepts_by_subject: dict[str, list[Concept]] = {}
        for conc in all_concepts:
            concepts_by_subject.setdefault(conc.subject_id, []).append(conc)

        subject_items: list[SubjectAnalyticsItemResponse] = []
        for subj in selected_subjects:
            subj_ev = evidence_by_subject.get(subj.id, [])
            subj_concepts = concepts_by_subject.get(subj.id, [])
            attempts = len(subj_ev)
            correct = sum(1 for e in subj_ev if e.is_correct)
            incorrect = attempts - correct
            counts_by_concept: dict[str, int] = {}
            for ev in subj_ev:
                counts_by_concept[ev.concept_id] = counts_by_concept.get(ev.concept_id, 0) + 1
            assessed = len(counts_by_concept)
            total_c = len(subj_concepts)
            needing_ev = sum(1 for c in subj_concepts if counts_by_concept.get(c.id, 0) < 2)
            coverage = round((assessed / total_c) * 100.0, 1) if total_c > 0 else 0.0
            accuracy = round((correct / attempts) * 100.0, 1) if attempts > 0 else None
            subj_trends = trends_by_subject.get(subj.id, [])
            subject_items.append(
                SubjectAnalyticsItemResponse(
                    subject_id=subj.id,
                    title=_safe_title(subj.title_i18n, subj.id),
                    completed_assessments=len(subj_trends),
                    total_attempts=attempts,
                    correct_count=correct,
                    incorrect_count=incorrect,
                    concepts_assessed=assessed,
                    total_concepts=total_c,
                    concepts_needing_evidence=needing_ev,
                    evidence_coverage_percent=coverage,
                    accuracy_percent=accuracy,
                    score_trend=subj_trends,
                )
            )

        # Concept-level analytics + LGF status distribution for active scope.
        scoped_concepts = [
            c for c in lgf_profile.concepts if not subject_id or c.subject_id == subject_id
        ]
        dist_counts = {
            "strong_evidence": 0,
            "developing": 0,
            "needs_more_practice": 0,
            "not_assessed": 0,
        }
        concept_items: list[AnalyticsConceptItemResponse] = []
        reassessed_count = 0
        for item in scoped_concepts:
            conc = concept_map.get(item.concept_id)
            if item.status in dist_counts:
                dist_counts[item.status] += 1
            if item.total_attempts >= 2:
                reassessed_count += 1
            concept_items.append(
                AnalyticsConceptItemResponse(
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
                    prerequisite_ids=prereqs_by_dependent.get(item.concept_id, []),
                )
            )

        # Overall KPIs strictly computed from submitted answers.
        total_answers = len(submitted_evidence)
        correct_total = sum(1 for e in submitted_evidence if e.is_correct)
        incorrect_total = total_answers - correct_total
        overall_accuracy = (
            round((correct_total / total_answers) * 100.0, 1) if total_answers > 0 else None
        )
        total_catalog = len(scoped_concepts)
        concepts_assessed = sum(1 for c in concept_items if c.total_attempts > 0)
        coverage_pct = (
            round((concepts_assessed / total_catalog) * 100.0, 1) if total_catalog > 0 else 0.0
        )

        # Transparent, rule-based insights (never claiming unbacked improvement!).
        insights: list[AnalyticsInsightResponse] = []
        if total_answers == 0:
            insights.append(AnalyticsInsightResponse(id="insight-no-data", kind="no_data"))
        else:
            # Subject with most submitted attempts (only when comparing 2+ subjects).
            ranked = sorted(subject_items, key=lambda s: s.total_attempts, reverse=True)
            if len(ranked) >= 2 and ranked[0].total_attempts > ranked[1].total_attempts:
                insights.append(
                    AnalyticsInsightResponse(
                        id="insight-most-attempts",
                        kind="most_attempts_subject",
                        subject_id=ranked[0].subject_id,
                        subject_title=ranked[0].title,
                        secondary_subject_title=ranked[1].title,
                        attempts=ranked[0].total_attempts,
                    )
                )

            for c in concept_items:
                if c.status == "needs_more_practice":
                    linked_prereq = next(
                        (
                            pid
                            for pid in c.prerequisite_ids
                            if (p_lgf := lgf_by_concept.get(pid)) is None
                            or p_lgf.status in ("not_assessed", "needs_more_practice", "developing")
                        ),
                        None,
                    )
                    if linked_prereq:
                        p_conc = concept_map.get(linked_prereq)
                        insights.append(
                            AnalyticsInsightResponse(
                                id=f"insight-prereq-{c.concept_id}-{linked_prereq}",
                                kind="prerequisite_link",
                                subject_id=c.subject_id,
                                concept_id=c.concept_id,
                                concept_label=c.concept_label,
                                prerequisite_id=linked_prereq,
                                prerequisite_label=_safe_title(
                                    p_conc.label_i18n if p_conc else None, linked_prereq
                                ),
                                attempts=c.total_attempts,
                                accuracy_percent=c.accuracy_percent,
                            )
                        )
                    else:
                        insights.append(
                            AnalyticsInsightResponse(
                                id=f"insight-gap-{c.concept_id}",
                                kind="provisional_gap",
                                subject_id=c.subject_id,
                                concept_id=c.concept_id,
                                concept_label=c.concept_label,
                                attempts=c.total_attempts,
                                accuracy_percent=c.accuracy_percent,
                            )
                        )
                elif c.status == "developing" and c.total_attempts == 1:
                    insights.append(
                        AnalyticsInsightResponse(
                            id=f"insight-evidence-{c.concept_id}",
                            kind="needs_more_attempts",
                            subject_id=c.subject_id,
                            concept_id=c.concept_id,
                            concept_label=c.concept_label,
                            attempts=c.total_attempts,
                        )
                    )
                elif c.status == "strong_evidence":
                    insights.append(
                        AnalyticsInsightResponse(
                            id=f"insight-strong-{c.concept_id}",
                            kind="strong_evidence",
                            subject_id=c.subject_id,
                            concept_id=c.concept_id,
                            concept_label=c.concept_label,
                            attempts=c.total_attempts,
                            accuracy_percent=c.accuracy_percent,
                        )
                    )

        return LearningAnalyticsResponse(
            student_id=student.id,
            has_real_data=bool(submitted_sessions or total_answers > 0),
            has_sufficient_trend=len(trends_all) >= 2,
            generated_at=utc_now(),
            overview=AnalyticsOverviewResponse(
                total_submitted_assessments=len(submitted_sessions),
                total_submitted_answers=total_answers,
                correct_answers=correct_total,
                incorrect_answers=incorrect_total,
                overall_accuracy_percent=overall_accuracy,
                concepts_assessed=concepts_assessed,
                total_catalog_concepts=total_catalog,
                evidence_coverage_percent=coverage_pct,
                reassessed_concepts_count=reassessed_count,
            ),
            status_distribution=LgfStatusDistributionResponse(**dist_counts),
            subjects=subject_items,
            progress_over_time=trends_all,
            concepts=concept_items,
            insights=insights[:8],
        )
    except LgfServiceError as exc:
        raise LearningAnalyticsServiceError(exc.status_code, exc.message, "LGF_UNAVAILABLE") from exc
    except LearningAnalyticsServiceError:
        raise
    except SQLAlchemyError as exc:
        logger.error("Failed to compute learning analytics (%s)", type(exc).__name__)
        raise LearningAnalyticsServiceError(
            503,
            "Unable to load your Learning Analytics right now.",
        ) from exc
