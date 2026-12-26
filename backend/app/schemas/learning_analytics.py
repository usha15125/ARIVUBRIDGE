"""Safe Pydantic v2 schemas for the Persistent Learning Analytics API."""

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

AnalyticsConceptStatus = Literal[
    "strong_evidence",
    "developing",
    "needs_more_practice",
    "not_assessed",
]
AnalyticsConfidence = Literal["none", "low", "moderate", "higher"]
AnalyticsInsightKind = Literal[
    "no_data",
    "strong_evidence",
    "provisional_gap",
    "prerequisite_link",
    "needs_more_attempts",
    "most_attempts_subject",
]


class AnalyticsOverviewResponse(BaseModel):
    """Aggregate student metrics backed strictly by submitted assessment records."""

    total_submitted_assessments: int
    total_submitted_answers: int
    correct_answers: int
    incorrect_answers: int
    # Null whenever total_submitted_answers == 0 so missing data != 0%.
    overall_accuracy_percent: Optional[float] = None
    concepts_assessed: int
    total_catalog_concepts: int
    evidence_coverage_percent: float
    reassessed_concepts_count: int


class AnalyticsTrendPointResponse(BaseModel):
    """Chronological score point backed by a single submitted assessment session."""

    session_id: uuid.UUID
    subject_id: str
    subject_title: dict[str, str]
    score_percent: float
    correct_count: int
    total_questions: int
    submitted_at: datetime


class SubjectAnalyticsItemResponse(BaseModel):
    """Per-subject analytics (Statistics, Computer Science, Data Science)."""

    subject_id: str
    title: dict[str, str]
    completed_assessments: int
    total_attempts: int
    correct_count: int
    incorrect_count: int
    concepts_assessed: int
    total_concepts: int
    concepts_needing_evidence: int
    evidence_coverage_percent: float
    accuracy_percent: Optional[float] = None
    score_trend: list[AnalyticsTrendPointResponse] = Field(default_factory=list)


class LgfStatusDistributionResponse(BaseModel):
    """Count of catalog concepts across the four transparent LGF statuses."""

    strong_evidence: int
    developing: int
    needs_more_practice: int
    not_assessed: int


class AnalyticsConceptItemResponse(BaseModel):
    """Concept-level breakdown matching LGF classifications honestly."""

    concept_id: str
    subject_id: str
    topic_id: str
    concept_label: dict[str, str]
    status: AnalyticsConceptStatus
    confidence: AnalyticsConfidence
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    prerequisite_ids: list[str] = Field(default_factory=list)


class AnalyticsInsightResponse(BaseModel):
    """Transparent rule-based insight using stable codes for EN/TA/HI localization."""

    id: str
    kind: AnalyticsInsightKind
    subject_id: Optional[str] = None
    subject_title: Optional[dict[str, str]] = None
    secondary_subject_title: Optional[dict[str, str]] = None
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    prerequisite_id: Optional[str] = None
    prerequisite_label: Optional[dict[str, str]] = None
    attempts: Optional[int] = None
    accuracy_percent: Optional[float] = None


class LearningAnalyticsResponse(BaseModel):
    """Complete read-only Persistent Learning Analytics payload for one student."""

    student_id: uuid.UUID
    has_real_data: bool
    has_sufficient_trend: bool
    generated_at: datetime
    overview: AnalyticsOverviewResponse
    status_distribution: LgfStatusDistributionResponse
    subjects: list[SubjectAnalyticsItemResponse] = Field(default_factory=list)
    progress_over_time: list[AnalyticsTrendPointResponse] = Field(default_factory=list)
    concepts: list[AnalyticsConceptItemResponse] = Field(default_factory=list)
    insights: list[AnalyticsInsightResponse] = Field(default_factory=list)
