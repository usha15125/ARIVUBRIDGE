"""Pydantic v2 schemas for persistent diagnostic assessments and LGF evidence."""

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

LocalizedText = dict[str, str]
DifficultyLevel = Literal["foundational", "intermediate", "applied"]
SessionStatus = Literal["in_progress", "submitted"]


class AssessmentOptionPublic(BaseModel):
    id: str
    label: LocalizedText


class AssessmentSubjectResponse(BaseModel):
    id: str
    title: LocalizedText
    description: LocalizedText
    estimated_minutes: int
    topic_ids: list[str]
    question_count: int


class AssessmentTopicResponse(BaseModel):
    id: str
    subject_id: str
    name: LocalizedText
    description: LocalizedText
    concept_ids: list[str]
    question_count: int


class AssessmentQuestionPublicResponse(BaseModel):
    """Question payload returned BEFORE submission.

    Security: Intentionally omits ``correct_option_id`` and ``explanation``.
    """

    id: str
    subject_id: str
    topic_id: str
    concept_id: str
    concept_label: LocalizedText
    prerequisite_concept_ids: list[str]
    difficulty: DifficultyLevel
    prompt: LocalizedText
    options: list[AssessmentOptionPublic]


class CreateAssessmentSessionRequest(BaseModel):
    """Session creation request (extra='forbid' blocks student_id/score spoofing)."""

    model_config = ConfigDict(extra="forbid")

    subject_id: str = Field(min_length=1, max_length=64)
    topic_ids: list[str] = Field(default_factory=list, max_length=50)


class AssessmentSessionCreateResponse(BaseModel):
    session_id: uuid.UUID
    subject_id: str
    status: SessionStatus
    selected_topic_ids: list[str]
    total_questions: int
    questions: list[AssessmentQuestionPublicResponse]
    created_at: datetime


class SubmitAssessmentAnswersRequest(BaseModel):
    """Answer submission payload (rejects client-calculated scores or user IDs)."""

    model_config = ConfigDict(extra="forbid")

    answers: dict[str, Optional[str]] = Field(default_factory=dict)


class TopicPerformanceResponse(BaseModel):
    topic_id: str
    topic_name: LocalizedText
    total: int
    correct: int
    incorrect: int
    score_percent: float


class QuestionReviewResponse(BaseModel):
    """Returned ONLY after a session has been submitted."""

    question_id: str
    subject_id: str
    topic_id: str
    concept_id: str
    concept_label: LocalizedText
    prerequisite_concept_ids: list[str]
    difficulty: DifficultyLevel
    prompt: LocalizedText
    options: list[AssessmentOptionPublic]
    selected_option_id: Optional[str]
    correct_option_id: str
    is_correct: bool
    explanation: LocalizedText


class AssessmentEvidenceItemResponse(BaseModel):
    """Structured submitted evidence prepared for Phase 19 LGF calculation."""

    attempt_id: uuid.UUID
    session_id: uuid.UUID
    student_id: uuid.UUID
    subject_id: str
    topic_id: str
    concept_id: str
    question_id: str
    selected_option_id: Optional[str]
    correct_option_id: str
    is_correct: bool
    difficulty: DifficultyLevel
    prerequisite_concept_ids: list[str]
    answered_at: datetime


class AssessmentHistoryItemResponse(BaseModel):
    session_id: uuid.UUID
    subject_id: str
    subject_title: LocalizedText
    selected_topic_ids: list[str]
    topic_names: list[LocalizedText]
    status: SessionStatus
    total_questions: int
    correct_count: int
    incorrect_count: int
    unanswered_count: int
    score_percent: float
    is_provisional: bool
    created_at: datetime
    submitted_at: Optional[datetime]


class AssessmentSessionResultsResponse(BaseModel):
    session_id: uuid.UUID
    student_id: uuid.UUID
    subject_id: str
    status: Literal["submitted"] = "submitted"
    is_provisional: bool = True
    total_questions: int
    correct_count: int
    incorrect_count: int
    unanswered_count: int
    score_percent: float
    completed_at: datetime
    submitted_at: datetime
    topic_performance: list[TopicPerformanceResponse]
    reviews: list[QuestionReviewResponse]
    evidence_records: list[AssessmentEvidenceItemResponse]
