"""Safe Pydantic v2 schemas for the Persistent AI Faculty Mentor API."""

import uuid
from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

MentorLanguage = Literal["en", "ta", "hi"]
MentorLearningMode = Literal[
    "explain_concept",
    "explain_gap",
    "practice_with_me",
    "simplify_topic",
    "step_by_step",
    "clarify_doubt",
]
MentorDifficultyLevel = Literal["beginner", "intermediate", "advanced"]
MentorSenderRole = Literal["student", "mentor", "system"]


class MentorStatusResponse(BaseModel):
    """Non-sensitive AI provider availability status (never exposes keys)."""

    ai_configured: bool
    provider: str
    model: str
    message: str


class CreateConversationRequest(BaseModel):
    """Request to create a student-owned mentor conversation.

    ``extra="forbid"`` rejects spoofed fields such as ``student_id`` or ``role``.
    """

    model_config = ConfigDict(extra="forbid")

    subject_id: Optional[str] = Field(default=None, max_length=64)
    concept_id: Optional[str] = Field(default=None, max_length=120)
    preferred_language: MentorLanguage = "en"
    learning_mode: MentorLearningMode = "explain_concept"
    title: Optional[str] = Field(default=None, max_length=200)

    @field_validator("title", mode="before")
    @classmethod
    def normalize_title(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class SendMentorMessageRequest(BaseModel):
    """Student chat message payload with strict size validation."""

    model_config = ConfigDict(extra="forbid")

    content: str = Field(min_length=1, max_length=2000)
    preferred_language: Optional[MentorLanguage] = None
    learning_mode: Optional[MentorLearningMode] = None
    subject_id: Optional[str] = Field(default=None, max_length=64)
    concept_id: Optional[str] = Field(default=None, max_length=120)
    difficulty_level: Optional[MentorDifficultyLevel] = None

    @field_validator("content", mode="before")
    @classmethod
    def strip_content(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip()
        return value


class MentorMessageResponse(BaseModel):
    """Persisted message returned to the owning student."""

    id: uuid.UUID
    conversation_id: uuid.UUID
    sender_role: MentorSenderRole
    content: str
    language: MentorLanguage
    is_demo_response: bool
    metadata_json: Optional[dict[str, Any]] = None
    created_at: datetime


class MentorConversationSummaryResponse(BaseModel):
    """Compact conversation listing row for the sidebar."""

    id: uuid.UUID
    subject_id: Optional[str] = None
    concept_id: Optional[str] = None
    preferred_language: MentorLanguage
    learning_mode: str
    title: Optional[str] = None
    message_count: int
    created_at: datetime
    updated_at: datetime


class MentorConversationDetailResponse(BaseModel):
    """Full conversation including chronological persisted messages."""

    id: uuid.UUID
    subject_id: Optional[str] = None
    concept_id: Optional[str] = None
    preferred_language: MentorLanguage
    learning_mode: str
    title: Optional[str] = None
    messages: list[MentorMessageResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class MentorContextSummaryResponse(BaseModel):
    """Transparent summary of real evidence attached to a mentor reply."""

    subject_id: Optional[str] = None
    concept_id: Optional[str] = None
    lgf_status: Optional[str] = None
    total_attempts: int = 0
    confidence: Optional[str] = None
    prerequisite_ids: list[str] = Field(default_factory=list)
    has_real_evidence: bool = False
    used_student_profile: bool = False
    is_ai_generated: bool = True


class SendMentorMessageResponse(BaseModel):
    """Result after calling the AI provider and persisting the reply."""

    conversation: MentorConversationSummaryResponse
    student_message: MentorMessageResponse
    mentor_message: MentorMessageResponse
    context_used: MentorContextSummaryResponse
