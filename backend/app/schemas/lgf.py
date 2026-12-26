"""Safe Pydantic v2 schemas for the Persistent Learning Gap Fingerprint (LGF) Engine."""

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

LgfConceptStatus = Literal[
    "strong_evidence",
    "developing",
    "needs_more_practice",
    "not_assessed",
]
EvidenceConfidence = Literal["none", "low", "moderate", "higher"]
EvidenceConsistency = Literal["none", "mixed", "consistent"]
PrerequisiteLinkStatus = Literal[
    "prerequisite_needs_practice",
    "prerequisite_developing",
    "prerequisite_strong",
    "prerequisite_insufficient_evidence",
]
PrerequisiteEvidenceBasis = Literal["direct_evidence", "hypothesis_only"]
DifficultyLevel = Literal["foundational", "intermediate", "applied"]
RecommendationKind = Literal[
    "revise_prerequisite",
    "practice_concept",
    "gather_more_evidence",
    "reassess_later",
]


class LgfEvidenceItemResponse(BaseModel):
    """Real submitted evidence item contributing to a concept's LGF classification."""

    attempt_id: uuid.UUID
    session_id: uuid.UUID
    subject_id: str
    topic_id: str
    concept_id: str
    question_id: str
    selected_option_id: Optional[str] = None
    correct_option_id: str
    is_correct: bool
    difficulty: DifficultyLevel
    answered_at: datetime


class LgfConceptProfileResponse(BaseModel):
    """Concept-level LGF analysis derived strictly from real submitted evidence."""

    concept_id: str
    concept_label: dict[str, str]
    subject_id: str
    topic_id: str
    topic_name: dict[str, str]
    status: LgfConceptStatus
    confidence: EvidenceConfidence
    consistency: EvidenceConsistency
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    has_sufficient_evidence: bool
    difficulty_breakdown: dict[DifficultyLevel, int] = Field(default_factory=dict)
    prerequisite_concept_ids: list[str] = Field(default_factory=list)
    last_assessed_at: Optional[datetime] = None
    snapshot_id: Optional[uuid.UUID] = None
    snapshot_generated_at: Optional[datetime] = None
    records: list[LgfEvidenceItemResponse] = Field(default_factory=list)


class LgfPrerequisiteInsightResponse(BaseModel):
    """Prerequisite relationship insight distinguishing direct evidence from hypotheses."""

    prerequisite_id: str
    prerequisite_label: dict[str, str]
    target_concept_id: str
    target_concept_label: dict[str, str]
    target_subject_id: str
    prerequisite_status: Literal[
        "strong_evidence",
        "developing",
        "needs_more_practice",
        "not_assessed",
        "external",
    ]
    prerequisite_attempts: int
    prerequisite_accuracy_percent: Optional[float] = None
    link_status: PrerequisiteLinkStatus
    evidence_basis: PrerequisiteEvidenceBasis
    is_confirmed_gap: bool = False
    source: Literal["knowledge_graph", "question_metadata"]


class LgfRecommendationResponse(BaseModel):
    """Explainable, deterministic next-step recommendation."""

    id: str
    priority: Literal[1, 2, 3]
    kind: RecommendationKind
    subject_id: str
    concept_id: str
    concept_label: dict[str, str]
    topic_name: dict[str, str]
    related_prerequisite_label: Optional[dict[str, str]] = None


class LgfOverviewMetricsResponse(BaseModel):
    """Summary counts across the catalog and student's submitted assessment evidence."""

    total_catalog_concepts: int
    concepts_assessed: int
    strong_evidence_count: int
    developing_count: int
    needs_practice_count: int
    not_assessed_count: int
    evidence_coverage_percent: int
    total_evidence_records: int
    total_snapshots: int


class LgfProfileResponse(BaseModel):
    """Complete current Learning Gap Fingerprint for the authenticated student."""

    student_id: uuid.UUID
    has_real_evidence: bool
    minimum_evidence_for_gap: int
    minimum_evidence_for_strong: int
    metrics: LgfOverviewMetricsResponse
    concepts: list[LgfConceptProfileResponse] = Field(default_factory=list)
    provisional_gaps: list[LgfConceptProfileResponse] = Field(default_factory=list)
    prerequisite_insights: list[LgfPrerequisiteInsightResponse] = Field(default_factory=list)
    recommendations: list[LgfRecommendationResponse] = Field(default_factory=list)
    generated_at: datetime


class LgfHistoryItemResponse(BaseModel):
    """Single immutable persisted row from lgf_concept_snapshots."""

    snapshot_id: uuid.UUID
    concept_id: str
    concept_label: dict[str, str]
    subject_id: str
    topic_id: str
    topic_name: dict[str, str]
    source_session_id: Optional[uuid.UUID] = None
    is_current: bool
    status: LgfConceptStatus
    confidence: EvidenceConfidence
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    has_sufficient_evidence: bool
    last_assessed_at: Optional[datetime] = None
    generated_at: datetime


class LgfRefreshRequest(BaseModel):
    """Optional request body for POST /api/v1/lgf/refresh.

    ``extra="forbid"`` rejects spoofed fields such as ``student_id`` or ``score``.
    """

    model_config = ConfigDict(extra="forbid")

    source_session_id: Optional[uuid.UUID] = None


class LgfRefreshResponse(BaseModel):
    """Idempotent result of regenerating persisted LGF snapshots."""

    snapshots_created: int
    snapshots_skipped: int
    concepts_analyzed: int
    generated_at: datetime
    profile: LgfProfileResponse
