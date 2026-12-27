"""Safe Pydantic v2 schemas for the Persistent Faculty Intelligence Dashboard API."""

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

FacultyConceptStatus = Literal[
    "strong_evidence",
    "developing",
    "needs_more_practice",
    "not_assessed",
]
FacultyInsightKind = Literal[
    "no_classes",
    "no_assessments",
    "concept_explanation",
    "prerequisite_review",
]


class FacultyClassSummaryResponse(BaseModel):
    """Class cohort assigned strictly to the authenticated faculty member."""

    id: uuid.UUID
    code: str
    name: dict[str, str]
    programme: dict[str, str]
    subject_id: Optional[str] = None
    subject_title: Optional[dict[str, str]] = None
    academic_year: Optional[str] = None
    semester: Optional[str] = None
    enrolled_students_count: int
    submitted_assessments_count: int
    concepts_requiring_attention: int


class FacultySubjectOptionResponse(BaseModel):
    """Existing subject option selectable when creating a class."""

    id: str
    title: dict[str, str]
    description: dict[str, str]


class CreateFacultyClassRequest(BaseModel):
    """Request to create a class owned strictly by the signed-in faculty member.

    ``extra="forbid"`` rejects spoofed fields such as ``faculty_user_id``.
    """

    model_config = ConfigDict(extra="forbid")

    class_name: str = Field(min_length=2, max_length=160)
    code: Optional[str] = Field(default=None, max_length=64)
    subject_id: str = Field(min_length=1, max_length=64)
    academic_year: str = Field(min_length=2, max_length=32)
    semester: str = Field(min_length=1, max_length=32)
    programme: Optional[str] = Field(default=None, max_length=160)

    @field_validator("class_name", "subject_id", "academic_year", "semester", mode="before")
    @classmethod
    def strip_required(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("code", "programme", mode="before")
    @classmethod
    def strip_optional(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class EnrollStudentRequest(BaseModel):
    """Request to enroll an existing student account by registered email."""

    model_config = ConfigDict(extra="forbid")

    student_email: str = Field(min_length=5, max_length=255)

    @field_validator("student_email", mode="before")
    @classmethod
    def normalize_email(cls, value: object) -> object:
        return value.strip().lower() if isinstance(value, str) else value


class FacultyEnrolledStudentItemResponse(BaseModel):
    """Enrolled student row displayed inside Class Management."""

    student_id: uuid.UUID
    full_name: str
    email: str
    institution: Optional[str] = None
    preferred_language: str
    enrolled_at: datetime


class FacultyClassDetailResponse(BaseModel):
    """Class metadata and enrolled student roster owned by the signed-in faculty."""

    class_info: FacultyClassSummaryResponse
    students: list[FacultyEnrolledStudentItemResponse] = Field(default_factory=list)


class FacultyOverviewResponse(BaseModel):
    """Aggregate KPIs across the signed-in faculty member's authorized scope."""

    assigned_classes_count: int
    total_enrolled_students: int
    total_submitted_assessments: int
    total_submitted_evidence_records: int
    concepts_assessed_count: int
    concepts_requiring_attention_count: int
    has_assigned_classes: bool
    has_real_activity: bool


class FacultySubjectSummaryResponse(BaseModel):
    """Subject-wise aggregate evidence across enrolled students."""

    subject_id: str
    title: dict[str, str]
    submitted_assessments: int
    total_attempts: int
    correct_count: int
    accuracy_percent: Optional[float] = None
    students_assessed: int


class FacultyConceptEvidenceResponse(BaseModel):
    """Class-level count of enrolled students in each transparent LGF status."""

    concept_id: str
    subject_id: str
    concept_label: dict[str, str]
    strong_evidence_count: int
    developing_count: int
    needs_more_practice_count: int
    not_assessed_count: int
    total_attempts: int
    prerequisite_ids: list[str] = Field(default_factory=list)


class FacultySupportInsightResponse(BaseModel):
    """Rule-based classroom support suggestion (non-punitive, explainable)."""

    id: str
    kind: FacultyInsightKind
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    prerequisite_id: Optional[str] = None
    prerequisite_label: Optional[dict[str, str]] = None
    affected_students_count: int = 0


class FacultyStudentSummaryResponse(BaseModel):
    """Per-student summary for an authorized enrolled learner."""

    student_id: uuid.UUID
    full_name: str
    email: str
    institution: Optional[str] = None
    preferred_language: str
    submitted_assessments_count: int
    total_attempts: int
    accuracy_percent: Optional[float] = None
    strong_evidence_count: int
    developing_count: int
    needs_more_practice_count: int
    not_assessed_count: int
    last_assessed_at: Optional[datetime] = None


class FacultyDashboardResponse(BaseModel):
    """Complete read-only Persistent Faculty Intelligence Dashboard payload."""

    faculty_id: uuid.UUID
    faculty_name: str
    selected_class_id: Optional[uuid.UUID] = None
    generated_at: datetime
    overview: FacultyOverviewResponse
    classes: list[FacultyClassSummaryResponse] = Field(default_factory=list)
    subject_summaries: list[FacultySubjectSummaryResponse] = Field(default_factory=list)
    concept_evidence: list[FacultyConceptEvidenceResponse] = Field(default_factory=list)
    support_insights: list[FacultySupportInsightResponse] = Field(default_factory=list)
    students: list[FacultyStudentSummaryResponse] = Field(default_factory=list)


class FacultyStudentConceptItemResponse(BaseModel):
    """Concept-level LGF evidence for an authorized enrolled student."""

    concept_id: str
    subject_id: str
    concept_label: dict[str, str]
    status: FacultyConceptStatus
    confidence: str
    total_attempts: int
    correct_count: int
    incorrect_count: int
    accuracy_percent: Optional[float] = None
    prerequisite_ids: list[str] = Field(default_factory=list)


class FacultyStudentAssessmentItemResponse(BaseModel):
    """Submitted assessment summary for an authorized enrolled student."""

    session_id: uuid.UUID
    subject_id: str
    subject_title: dict[str, str]
    score_percent: float
    correct_count: int
    total_questions: int
    submitted_at: datetime


class FacultyStudentDetailResponse(BaseModel):
    """Detailed read-only learning summary for a student enrolled in an assigned class."""

    class_id: uuid.UUID
    student_id: uuid.UUID
    full_name: str
    email: str
    institution: Optional[str] = None
    preferred_language: str
    degree: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[str] = None
    submitted_assessments_count: int
    total_attempts: int
    overall_accuracy_percent: Optional[float] = None
    subjects: list[FacultySubjectSummaryResponse] = Field(default_factory=list)
    concepts: list[FacultyStudentConceptItemResponse] = Field(default_factory=list)
    recent_assessments: list[FacultyStudentAssessmentItemResponse] = Field(default_factory=list)


FacultyActionType = Literal[
    "review_concept",
    "recommend_practice",
    "plan_revision",
    "intervention_completed",
]


class CreateInterventionNoteRequest(BaseModel):
    """Create a private faculty intervention note (``extra="forbid"`` blocks spoofed faculty_user_id)."""

    model_config = ConfigDict(extra="forbid")

    class_id: uuid.UUID
    subject_id: str = Field(min_length=1, max_length=64)
    concept_id: Optional[str] = Field(default=None, max_length=120)
    student_id: Optional[uuid.UUID] = None
    action_type: FacultyActionType
    note: str = Field(min_length=2, max_length=2000)
    completed: bool = False

    @field_validator("subject_id", "note", mode="before")
    @classmethod
    def strip_req(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("concept_id", mode="before")
    @classmethod
    def strip_opt(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class UpdateInterventionNoteRequest(BaseModel):
    """Update an owned intervention note's type, text, or follow-up completion status."""

    model_config = ConfigDict(extra="forbid")

    action_type: Optional[FacultyActionType] = None
    note: Optional[str] = Field(default=None, min_length=2, max_length=2000)
    completed: Optional[bool] = None

    @field_validator("note", mode="before")
    @classmethod
    def strip_note(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class FacultyInterventionNoteResponse(BaseModel):
    """Private intervention note visible strictly to its owning faculty member."""

    id: uuid.UUID
    faculty_user_id: uuid.UUID
    class_id: uuid.UUID
    class_code: str
    class_name: dict[str, str]
    subject_id: str
    subject_title: dict[str, str]
    concept_id: Optional[str] = None
    concept_label: Optional[dict[str, str]] = None
    student_id: Optional[uuid.UUID] = None
    student_name: Optional[str] = None
    action_type: FacultyActionType
    note: str
    completed: bool
    created_at: datetime
    updated_at: datetime


class CohortTrendPointResponse(BaseModel):
    """Aggregate class metrics for a single real assessment submission date."""

    date_key: str
    submitted_assessments_count: int
    total_attempts: int
    correct_count: int
    accuracy_percent: float
    unique_students_count: int


class CohortConceptDeltaResponse(BaseModel):
    """Observed accuracy change strictly for concepts with ≥ 2 distinct submission dates."""

    concept_id: str
    subject_id: str
    concept_label: dict[str, str]
    earlier_date: str
    latest_date: str
    earlier_accuracy_percent: float
    latest_accuracy_percent: float
    change_percent: float
    total_attempts: int
    students_count: int


class FacultyCohortTrendsResponse(BaseModel):
    """Longitudinal cohort analytics backed strictly by real submitted assessment timestamps."""

    class_id: Optional[uuid.UUID] = None
    has_sufficient_data: bool
    distinct_dates_count: int
    total_submitted_assessments: int
    total_attempts: int
    overall_accuracy_percent: Optional[float] = None
    daily_trends: list[CohortTrendPointResponse] = Field(default_factory=list)
    concept_changes: list[CohortConceptDeltaResponse] = Field(default_factory=list)
