"""Deterministic, explainable Persistent Learning Gap Fingerprint (LGF) service.

Security & scientific invariants:
- Reads ONLY submitted ``assessment_evidence_records`` owned by the authenticated student.
- Never accepts or trusts student IDs from the frontend.
- Never classifies a student as weak or strong from a single attempt.
- Never presents prerequisite hypotheses as confirmed facts.
- Never invents scores or mastery percentages when evidence is insufficient (``None``).
- Preserves historical snapshots in ``lgf_concept_snapshots`` and prevents duplicate
  snapshot rows for the exact same evidence set via SHA-256 ``evidence_fingerprint``.
"""

import hashlib
import logging
import uuid
from collections import defaultdict
from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.assessment import (
    AssessmentEvidenceRecord,
    AssessmentQuestion,
    AssessmentSession,
)
from app.models.curriculum import Concept, ConceptPrerequisite, Topic
from app.models.lgf import LgfConceptSnapshot
from app.models.mixins import utc_now
from app.models.user import User
from app.schemas.lgf import (
    DifficultyLevel,
    EvidenceConfidence,
    EvidenceConsistency,
    LgfConceptProfileResponse,
    LgfConceptStatus,
    LgfEvidenceItemResponse,
    LgfHistoryItemResponse,
    LgfOverviewMetricsResponse,
    LgfPrerequisiteInsightResponse,
    LgfProfileResponse,
    LgfRecommendationResponse,
    LgfRefreshResponse,
    PrerequisiteLinkStatus,
)

logger = logging.getLogger(__name__)

LGF_MINIMUM_EVIDENCE_FOR_GAP = 2
LGF_MINIMUM_EVIDENCE_FOR_STRONG = 2


class LgfServiceError(RuntimeError):
    """Structured LGF service error carrying an HTTP status code."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def compute_evidence_fingerprint(evidence_ids: list[uuid.UUID]) -> str:
    """Return a deterministic SHA-256 hex digest of sorted evidence record UUIDs."""
    canonical = ",".join(sorted(str(eid) for eid in evidence_ids))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def determine_consistency(
    total_attempts: int,
    accuracy_percent: float | None,
) -> EvidenceConsistency:
    """Classify response consistency from observed evidence."""
    if total_attempts < 2 or accuracy_percent is None:
        return "none"
    if accuracy_percent >= 80.0 or accuracy_percent <= 20.0:
        return "consistent"
    return "mixed"


def determine_confidence(
    total_attempts: int,
    consistency: EvidenceConsistency,
) -> EvidenceConfidence:
    """Compute explainable confidence from evidence quantity and consistency."""
    if total_attempts <= 0:
        return "none"
    if total_attempts == 1:
        return "low"
    if total_attempts == 2:
        return "moderate"
    return "higher" if consistency == "consistent" else "moderate"


def classify_concept_status(
    total_attempts: int,
    accuracy_percent: float | None,
) -> LgfConceptStatus:
    """Transparent, conservative concept-level classification rule.

    - 0 attempts -> ``not_assessed``
    - 1 attempt -> ``developing`` (never strong or gap from a single item!)
    - >= 2 attempts & >= 80% accuracy -> ``strong_evidence``
    - >= 2 attempts & < 50% accuracy -> ``needs_more_practice`` (provisional)
    - otherwise -> ``developing``
    """
    if total_attempts <= 0 or accuracy_percent is None:
        return "not_assessed"
    if total_attempts < LGF_MINIMUM_EVIDENCE_FOR_GAP:
        return "developing"
    if total_attempts >= LGF_MINIMUM_EVIDENCE_FOR_STRONG and accuracy_percent >= 80.0:
        return "strong_evidence"
    if accuracy_percent < 50.0:
        return "needs_more_practice"
    return "developing"


def _load_submitted_evidence(
    db: Session,
    student_id: uuid.UUID,
) -> list[AssessmentEvidenceRecord]:
    """Return ONLY evidence belonging to the student's submitted assessment sessions."""
    stmt = (
        select(AssessmentEvidenceRecord)
        .join(
            AssessmentSession,
            AssessmentEvidenceRecord.session_id == AssessmentSession.id,
        )
        .where(
            AssessmentEvidenceRecord.student_id == student_id,
            AssessmentSession.student_id == student_id,
            AssessmentSession.status == "submitted",
        )
        .order_by(AssessmentEvidenceRecord.answered_at.desc())
    )
    return list(db.execute(stmt).scalars().all())


def _build_prerequisite_map(
    db: Session,
    concepts: list[Concept],
    questions: list[AssessmentQuestion],
) -> tuple[dict[str, list[tuple[str, str]]], dict[str, dict[str, str]]]:
    """Combine DB ``concept_prerequisites`` edges with question-level prerequisite IDs.

    Returns:
        - target_concept_id -> list of (prerequisite_id, source)
        - concept_id -> localized label dict
    """
    labels: dict[str, dict[str, str]] = {
        c.id: dict(c.label_i18n or {"en": c.id, "ta": c.id, "hi": c.id})
        for c in concepts
    }

    edges_by_target: dict[str, dict[str, str]] = defaultdict(dict)

    # Primary source: curated directed edges in concept_prerequisites.
    db_edges = db.execute(select(ConceptPrerequisite)).scalars().all()
    for edge in db_edges:
        edges_by_target[edge.dependent_concept_id][edge.prerequisite_concept_id] = (
            "knowledge_graph"
        )

    # Secondary source: question metadata (covers external prerequisite concepts too).
    for question in questions:
        for prereq_id in question.prerequisite_concept_ids or []:
            pid = str(prereq_id).strip()
            if not pid or pid == question.concept_id:
                continue
            if pid not in edges_by_target[question.concept_id]:
                edges_by_target[question.concept_id][pid] = "question_metadata"

    ordered: dict[str, list[tuple[str, str]]] = {
        target_id: sorted(source_map.items(), key=lambda pair: (pair[1] != "knowledge_graph", pair[0]))
        for target_id, source_map in edges_by_target.items()
    }
    return ordered, labels


def _compute_lgf_profile(
    db: Session,
    student: User,
    *,
    now: datetime | None = None,
) -> tuple[LgfProfileResponse, dict[str, list[AssessmentEvidenceRecord]]]:
    """Compute the full explainable LGF profile from real submitted evidence."""
    generated_ts = now or utc_now()

    concepts = list(db.execute(select(Concept).order_by(Concept.subject_id, Concept.id)).scalars().all())
    topics = {
        t.id: dict(t.name_i18n or {"en": t.id, "ta": t.id, "hi": t.id})
        for t in db.execute(select(Topic)).scalars().all()
    }
    questions = list(db.execute(select(AssessmentQuestion)).scalars().all())
    prereq_map, concept_labels = _build_prerequisite_map(db, concepts, questions)

    evidence_rows = _load_submitted_evidence(db, student.id)
    grouped_evidence: dict[str, list[AssessmentEvidenceRecord]] = defaultdict(list)
    for ev in evidence_rows:
        grouped_evidence[ev.concept_id].append(ev)

    current_snapshots = {
        snap.concept_id: snap
        for snap in db.execute(
            select(LgfConceptSnapshot).where(
                LgfConceptSnapshot.student_id == student.id,
                LgfConceptSnapshot.is_current.is_(True),
            )
        )
        .scalars()
        .all()
    }
    total_snapshots = int(
        db.execute(
            select(func.count(LgfConceptSnapshot.id)).where(
                LgfConceptSnapshot.student_id == student.id
            )
        ).scalar()
        or 0
    )

    concept_profiles: list[LgfConceptProfileResponse] = []
    for concept in concepts:
        records = sorted(
            grouped_evidence.get(concept.id, []),
            key=lambda r: r.answered_at,
            reverse=True,
        )
        total_attempts = len(records)
        correct_count = sum(1 for r in records if r.is_correct)
        incorrect_count = total_attempts - correct_count
        accuracy_percent = (
            round((correct_count / total_attempts) * 100, 2) if total_attempts > 0 else None
        )
        consistency = determine_consistency(total_attempts, accuracy_percent)
        confidence = determine_confidence(total_attempts, consistency)
        status = classify_concept_status(total_attempts, accuracy_percent)

        difficulty_breakdown: dict[DifficultyLevel, int] = {
            "foundational": 0,
            "intermediate": 0,
            "applied": 0,
        }
        for rec in records:
            if rec.difficulty in difficulty_breakdown:
                difficulty_breakdown[rec.difficulty] += 1  # type: ignore[index]

        prereq_ids = [pid for pid, _src in prereq_map.get(concept.id, [])]
        snap = current_snapshots.get(concept.id)

        concept_profiles.append(
            LgfConceptProfileResponse(
                concept_id=concept.id,
                concept_label=concept_labels.get(concept.id, {"en": concept.id, "ta": concept.id, "hi": concept.id}),
                subject_id=concept.subject_id,
                topic_id=concept.topic_id,
                topic_name=topics.get(concept.topic_id, {"en": concept.topic_id, "ta": concept.topic_id, "hi": concept.topic_id}),
                status=status,
                confidence=confidence,
                consistency=consistency,
                total_attempts=total_attempts,
                correct_count=correct_count,
                incorrect_count=incorrect_count,
                accuracy_percent=accuracy_percent,
                has_sufficient_evidence=total_attempts >= LGF_MINIMUM_EVIDENCE_FOR_GAP,
                difficulty_breakdown=difficulty_breakdown,
                prerequisite_concept_ids=prereq_ids,
                last_assessed_at=records[0].answered_at if records else None,
                snapshot_id=snap.id if snap else None,
                snapshot_generated_at=snap.generated_at if snap else None,
                records=[
                    LgfEvidenceItemResponse(
                        attempt_id=rec.id,
                        session_id=rec.session_id,
                        subject_id=rec.subject_id,
                        topic_id=rec.topic_id,
                        concept_id=rec.concept_id,
                        question_id=rec.question_id,
                        selected_option_id=rec.selected_option_id,
                        correct_option_id=rec.correct_option_id,
                        is_correct=rec.is_correct,
                        difficulty=rec.difficulty,  # type: ignore[arg-type]
                        answered_at=rec.answered_at,
                    )
                    for rec in records
                ],
            )
        )

    profile_by_id = {p.concept_id: p for p in concept_profiles}
    provisional_gaps = [p for p in concept_profiles if p.status == "needs_more_practice"]

    # Prerequisite analysis: distinguish direct evidence from unverified hypotheses.
    prerequisite_insights: list[LgfPrerequisiteInsightResponse] = []
    candidates = [
        p
        for p in concept_profiles
        if p.status == "needs_more_practice" or (p.status == "developing" and p.incorrect_count > 0)
    ]
    for target in candidates:
        for prereq_id, edge_source in prereq_map.get(target.concept_id, []):
            prereq_profile = profile_by_id.get(prereq_id)
            if prereq_profile is None or prereq_profile.status == "not_assessed":
                link_status: PrerequisiteLinkStatus = "prerequisite_insufficient_evidence"
                prereq_status = "external" if prereq_profile is None else "not_assessed"
            elif prereq_profile.status == "needs_more_practice":
                link_status = "prerequisite_needs_practice"
                prereq_status = prereq_profile.status
            elif prereq_profile.status == "strong_evidence":
                link_status = "prerequisite_strong"
                prereq_status = prereq_profile.status
            else:
                link_status = "prerequisite_developing"
                prereq_status = prereq_profile.status

            has_direct_prereq_evidence = (
                prereq_profile is not None and prereq_profile.has_sufficient_evidence
            )
            prerequisite_insights.append(
                LgfPrerequisiteInsightResponse(
                    prerequisite_id=prereq_id,
                    prerequisite_label=concept_labels.get(
                        prereq_id,
                        {"en": prereq_id, "ta": prereq_id, "hi": prereq_id},
                    ),
                    target_concept_id=target.concept_id,
                    target_concept_label=target.concept_label,
                    target_subject_id=target.subject_id,
                    prerequisite_status=prereq_status,  # type: ignore[arg-type]
                    prerequisite_attempts=prereq_profile.total_attempts if prereq_profile else 0,
                    prerequisite_accuracy_percent=(
                        prereq_profile.accuracy_percent if prereq_profile else None
                    ),
                    link_status=link_status,
                    evidence_basis="direct_evidence" if has_direct_prereq_evidence else "hypothesis_only",
                    # Never present an inferred prerequisite relationship as a confirmed fact.
                    is_confirmed_gap=False,
                    source=edge_source,  # type: ignore[arg-type]
                )
            )

    # Deterministic, prioritized recommendations.
    recommendations: list[LgfRecommendationResponse] = []
    seen_keys: set[str] = set()

    def _add_rec(rec: LgfRecommendationResponse) -> None:
        key = f"{rec.kind}:{rec.concept_id}"
        if key in seen_keys:
            return
        seen_keys.add(key)
        recommendations.append(rec)

    for insight in prerequisite_insights:
        if insight.link_status == "prerequisite_needs_practice":
            prereq = profile_by_id.get(insight.prerequisite_id)
            if prereq is not None:
                _add_rec(
                    LgfRecommendationResponse(
                        id=f"rec-prereq-{prereq.concept_id}",
                        priority=1,
                        kind="revise_prerequisite",
                        subject_id=prereq.subject_id,
                        concept_id=prereq.concept_id,
                        concept_label=prereq.concept_label,
                        topic_name=prereq.topic_name,
                        related_prerequisite_label=insight.target_concept_label,
                    )
                )

    for gap in provisional_gaps:
        _add_rec(
            LgfRecommendationResponse(
                id=f"rec-gap-{gap.concept_id}",
                priority=2,
                kind="practice_concept",
                subject_id=gap.subject_id,
                concept_id=gap.concept_id,
                concept_label=gap.concept_label,
                topic_name=gap.topic_name,
            )
        )

    for profile in concept_profiles:
        if profile.status == "developing" and profile.total_attempts == 1:
            _add_rec(
                LgfRecommendationResponse(
                    id=f"rec-more-{profile.concept_id}",
                    priority=3,
                    kind="gather_more_evidence",
                    subject_id=profile.subject_id,
                    concept_id=profile.concept_id,
                    concept_label=profile.concept_label,
                    topic_name=profile.topic_name,
                )
            )

    for profile in concept_profiles:
        if profile.status == "not_assessed":
            _add_rec(
                LgfRecommendationResponse(
                    id=f"rec-assess-{profile.concept_id}",
                    priority=3,
                    kind="reassess_later",
                    subject_id=profile.subject_id,
                    concept_id=profile.concept_id,
                    concept_label=profile.concept_label,
                    topic_name=profile.topic_name,
                )
            )

    total_catalog = len(concept_profiles)
    strong_count = sum(1 for p in concept_profiles if p.status == "strong_evidence")
    developing_count = sum(1 for p in concept_profiles if p.status == "developing")
    needs_practice_count = len(provisional_gaps)
    not_assessed_count = sum(1 for p in concept_profiles if p.status == "not_assessed")
    concepts_assessed = total_catalog - not_assessed_count
    coverage_percent = (
        round((concepts_assessed / total_catalog) * 100) if total_catalog > 0 else 0
    )

    response = LgfProfileResponse(
        student_id=student.id,
        has_real_evidence=len(evidence_rows) > 0,
        minimum_evidence_for_gap=LGF_MINIMUM_EVIDENCE_FOR_GAP,
        minimum_evidence_for_strong=LGF_MINIMUM_EVIDENCE_FOR_STRONG,
        metrics=LgfOverviewMetricsResponse(
            total_catalog_concepts=total_catalog,
            concepts_assessed=concepts_assessed,
            strong_evidence_count=strong_count,
            developing_count=developing_count,
            needs_practice_count=needs_practice_count,
            not_assessed_count=not_assessed_count,
            evidence_coverage_percent=coverage_percent,
            total_evidence_records=len(evidence_rows),
            total_snapshots=total_snapshots,
        ),
        concepts=concept_profiles,
        provisional_gaps=provisional_gaps,
        prerequisite_insights=prerequisite_insights,
        recommendations=recommendations[:8],
        generated_at=generated_ts,
    )
    return response, grouped_evidence


def get_student_lgf_profile(db: Session, student: User) -> LgfProfileResponse:
    """Return the authenticated student's current LGF profile."""
    try:
        profile, _grouped = _compute_lgf_profile(db, student)
        return profile
    except SQLAlchemyError as exc:
        logger.error("Failed to compute LGF profile (%s)", type(exc).__name__)
        raise LgfServiceError(503, "Unable to load your Learning Gap Fingerprint right now.") from exc


def get_student_lgf_concepts(
    db: Session,
    student: User,
    subject_id: str | None = None,
) -> list[LgfConceptProfileResponse]:
    """Return concept-level LGF profiles, optionally filtered by subject."""
    profile = get_student_lgf_profile(db, student)
    if subject_id:
        return [c for c in profile.concepts if c.subject_id == subject_id]
    return profile.concepts


def get_student_lgf_prerequisites(
    db: Session,
    student: User,
) -> list[LgfPrerequisiteInsightResponse]:
    """Return prerequisite gap insights for the authenticated student."""
    return get_student_lgf_profile(db, student).prerequisite_insights


def refresh_student_lgf_snapshots(
    db: Session,
    student: User,
    source_session_id: uuid.UUID | None = None,
) -> LgfRefreshResponse:
    """Idempotently persist new LGF concept snapshots while preserving history.

    - Only creates snapshots for concepts with real submitted evidence.
    - Deduplicates by ``(student_id, concept_id, evidence_fingerprint)``.
    - Marks previous ``is_current=True`` rows as ``is_current=False`` when a newer
      evidence set arrives for the same concept.
    """
    now = utc_now()
    try:
        if source_session_id is not None:
            owned_session = db.execute(
                select(AssessmentSession).where(
                    AssessmentSession.id == source_session_id,
                    AssessmentSession.student_id == student.id,
                    AssessmentSession.status == "submitted",
                )
            ).scalar_one_or_none()
            if owned_session is None:
                raise LgfServiceError(404, "Submitted assessment session not found.")

        profile, grouped_evidence = _compute_lgf_profile(db, student, now=now)
        existing_fps = set(
            db.execute(
                select(LgfConceptSnapshot.concept_id, LgfConceptSnapshot.evidence_fingerprint).where(
                    LgfConceptSnapshot.student_id == student.id,
                    LgfConceptSnapshot.evidence_fingerprint.is_not(None),
                )
            ).all()
        )

        created_count = 0
        skipped_count = 0

        for concept in profile.concepts:
            records = grouped_evidence.get(concept.concept_id, [])
            if not records:
                continue

            fp = compute_evidence_fingerprint([r.id for r in records])
            if (concept.concept_id, fp) in existing_fps:
                skipped_count += 1
                continue

            # Preserve prior snapshots by marking them historical (never deleting/overwriting).
            previous_current = (
                db.execute(
                    select(LgfConceptSnapshot).where(
                        LgfConceptSnapshot.student_id == student.id,
                        LgfConceptSnapshot.concept_id == concept.concept_id,
                        LgfConceptSnapshot.is_current.is_(True),
                    )
                )
                .scalars()
                .all()
            )
            for prev in previous_current:
                prev.is_current = False

            effective_session_id = source_session_id or records[0].session_id
            db.add(
                LgfConceptSnapshot(
                    student_id=student.id,
                    subject_id=concept.subject_id,
                    topic_id=concept.topic_id,
                    concept_id=concept.concept_id,
                    source_session_id=effective_session_id,
                    is_current=True,
                    evidence_fingerprint=fp,
                    status=concept.status,
                    confidence=concept.confidence,
                    total_attempts=concept.total_attempts,
                    correct_count=concept.correct_count,
                    incorrect_count=concept.incorrect_count,
                    accuracy_percent=concept.accuracy_percent,
                    has_sufficient_evidence=concept.has_sufficient_evidence,
                    last_assessed_at=concept.last_assessed_at,
                    generated_at=now,
                )
            )
            existing_fps.add((concept.concept_id, fp))
            created_count += 1

        if created_count > 0:
            db.commit()

        updated_profile, _ = _compute_lgf_profile(db, student, now=now)
        return LgfRefreshResponse(
            snapshots_created=created_count,
            snapshots_skipped=skipped_count,
            concepts_analyzed=created_count + skipped_count,
            generated_at=now,
            profile=updated_profile,
        )
    except LgfServiceError:
        db.rollback()
        raise
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Failed to refresh LGF snapshots (%s)", type(exc).__name__)
        raise LgfServiceError(
            503,
            "Unable to refresh your Learning Gap Fingerprint right now.",
        ) from exc


def get_student_lgf_history(
    db: Session,
    student: User,
    concept_id: str | None = None,
) -> list[LgfHistoryItemResponse]:
    """Return chronological historical LGF snapshots for the authenticated student."""
    try:
        stmt = (
            select(LgfConceptSnapshot)
            .where(LgfConceptSnapshot.student_id == student.id)
            .order_by(
                LgfConceptSnapshot.generated_at.desc(),
                LgfConceptSnapshot.created_at.desc(),
            )
        )
        if concept_id:
            stmt = stmt.where(LgfConceptSnapshot.concept_id == concept_id)

        rows = list(db.execute(stmt).scalars().all())
        if not rows:
            return []

        concept_ids = {r.concept_id for r in rows}
        topic_ids = {r.topic_id for r in rows}
        concept_labels = dict(
            db.execute(
                select(Concept.id, Concept.label_i18n).where(Concept.id.in_(concept_ids))
            ).all()
        )
        topic_names = dict(
            db.execute(
                select(Topic.id, Topic.name_i18n).where(Topic.id.in_(topic_ids))
            ).all()
        )

        return [
            LgfHistoryItemResponse(
                snapshot_id=row.id,
                concept_id=row.concept_id,
                concept_label=dict(
                    concept_labels.get(row.concept_id, {"en": row.concept_id, "ta": row.concept_id, "hi": row.concept_id})
                ),
                subject_id=row.subject_id,
                topic_id=row.topic_id,
                topic_name=dict(
                    topic_names.get(row.topic_id, {"en": row.topic_id, "ta": row.topic_id, "hi": row.topic_id})
                ),
                source_session_id=row.source_session_id,
                is_current=row.is_current,
                status=row.status,  # type: ignore[arg-type]
                confidence=row.confidence,  # type: ignore[arg-type]
                total_attempts=row.total_attempts,
                correct_count=row.correct_count,
                incorrect_count=row.incorrect_count,
                accuracy_percent=row.accuracy_percent,
                has_sufficient_evidence=row.has_sufficient_evidence,
                last_assessed_at=row.last_assessed_at,
                generated_at=row.generated_at,
            )
            for row in rows
        ]
    except SQLAlchemyError as exc:
        logger.error("Failed to fetch LGF history (%s)", type(exc).__name__)
        raise LgfServiceError(503, "Unable to load LGF history right now.") from exc
