"""Safe Pydantic v2 schemas for the Persistent AI Academic Monitor API."""

import uuid
from datetime import date, datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

MonitorConceptStatus = Literal[
    "strong_evidence",
    "developing",
    "needs_more_practice",
    "not_assessed",
]
MonitorConfidence = Literal["none", "low", "moderate", "higher"]
MonitorActivityType = Literal[
    "assessment_completed",
    "concept_reassessed",
    "practice_completed",
    "goal_created",
    "goal_completed",
]
MonitorRecommendationKind = Literal[
    "revisit_prerequisite",
    "practice_concept",
    "gather_evidence",
    "start_diagnostic",
    "review_goal",
]
MonitorRecommendationReasonCode = Literal[
    "why_prereq",
    "why_practice",
    "why_evidence",
    "why_start_diagnostic",
    "why_goal",
]


class AcademicMonitorOverviewResponse(BaseModel):
    """Aggregate student-scoped metrics derived strictly from persisted records."""

    total_completed_assessments: int
    total_submitted_evidence_records: int
    concepts_assessed: int
    total_catalog_concepts: int
    strong_evidence_count: int
    developing_count: int
    needs_more_practice_count: int
    not_assessed_count: int
    evidence_coverage_percent: float
    active_goals_count: int
    completed_goals_count: int
    total_recorded_activities: int
    has_real_activity: bool


class SubjectProgressItemResponse(BaseModel):
    """Subject-level progress backed strictly by submitted assessments and evidence."""

    subject_id: str
    title: dict[str, str]
    completed_assessments: int
    total_attempts: int
    correct_count: int
    incorrect_count: int
    concepts_assessed: int
    total_concepts: int
    evidence_coverage_percent: float
    # Null whenever total_attempts == 0 so unassessed subjects never show fake 0%.
    accuracy_percent: Optional[float] = None
    latest_assessment_at: Optional[datetime] = None


class AssessmentTrendPointResponse(BaseModel):
    """Chronological point plotted strictly from a submitted assessment session."""

    session_id: uuid.UUID
    subject_id: str
    subject_title: dict[str, str]
    score_percent: float
    correct_count: int
    total_questions: int
    submitted_at: datetime


class ConceptProgressItemResponse(BaseModel):
    """Concept-level LGF progress distinguishing Not Assessed from difficulty."""

    concept_id: str
    subject_id: str
    topic_id: str
    concept_label: dict[str, str]
    status: MonitorConceptStatus
    confidence: MonitorConfidence
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    has_sufficient_evidence: bool
    last_assessed_at: Optional[datetime] = None
    prerequisite_ids: list[str] = Field(default_factory=list)


class MonitorRecommendationResponse(BaseModel):
    """Explainable recommendation linked to real evidence or curated prerequisites."""

    id: str
    kind: MonitorRecommendationKind
    subject_id: str
    subject_title: dict[str, str]
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    prerequisite_id: Optional[str] = None
    prerequisite_label: Optional[dict[str, str]] = None
    reason_code: MonitorRecommendationReasonCode
    reason: str
    action_path: str


class MonitorActivityItemResponse(BaseModel):
    """Timestamped event derived strictly from submitted assessments, goals, or activity log."""

    id: str
    activity_type: MonitorActivityType
    subject_id: str
    subject_title: dict[str, str]
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    assessment_session_id: Optional[uuid.UUID] = None
    score_percent: Optional[float] = None
    correct_count: Optional[int] = None
    total_questions: Optional[int] = None
    goal_title: Optional[str] = None
    source: Literal["assessment", "goal", "activity_log"]
    occurred_at: datetime


class LearningGoalResponse(BaseModel):
    """Persisted student-owned learning goal."""

    id: uuid.UUID
    subject_id: str
    subject_title: dict[str, str]
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    title: str
    target_date: date
    completed: bool
    completed_at: Optional[datetime] = None
    created_at: datetime


class CreateLearningGoalRequest(BaseModel):
    """Create a student-owned goal (``extra="forbid"`` blocks spoofed student_id)."""

    model_config = ConfigDict(extra="forbid")

    subject_id: str = Field(min_length=1, max_length=64)
    concept_id: Optional[str] = Field(default=None, max_length=120)
    title: str = Field(min_length=2, max_length=200)
    target_date: date

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value


class UpdateLearningGoalRequest(BaseModel):
    """Update title, target date, or completion state of an owned goal."""

    model_config = ConfigDict(extra="forbid")

    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    target_date: Optional[date] = None
    completed: Optional[bool] = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_optional_title(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class AcademicMonitorResponse(BaseModel):
    """Complete read-only Persistent Academic Monitor payload for the signed-in student."""

    student_id: uuid.UUID
    has_real_data: bool
    generated_at: datetime
    overview: AcademicMonitorOverviewResponse
    subjects: list[SubjectProgressItemResponse] = Field(default_factory=list)
    assessment_trends: list[AssessmentTrendPointResponse] = Field(default_factory=list)
    concepts: list[ConceptProgressItemResponse] = Field(default_factory=list)
    recommendations: list[MonitorRecommendationResponse] = Field(default_factory=list)
    timeline: list[MonitorActivityItemResponse] = Field(default_factory=list)
    goals: list[LearningGoalResponse] = Field(default_factory=list)
