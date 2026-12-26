"""Pydantic v2 schemas for student onboarding and persistent profile management."""

import uuid
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.auth import AcademicYearValue, SupportedLanguage

ExplanationStyleValue = Literal["simple", "detailed", "example_based"]
LearningPaceValue = Literal["gradual", "moderate", "fast"]
AccessibilityKey = Literal[
    "highContrast",
    "largerText",
    "reducedMotion",
    "screenReaderHints",
]


class StudentProfileCompletionResponse(BaseModel):
    """Transparent completion summary computed from persisted database columns."""

    completed_fields: list[str]
    missing_fields: list[str]
    completion_percent: int = Field(ge=0, le=100)
    is_complete: bool
    total_tracked_fields: int = Field(ge=1)


class StudentProfileDetailResponse(BaseModel):
    """Authenticated student's full persisted profile from users + student_profiles."""

    id: uuid.UUID
    email: str
    role: Literal["student"] = "student"
    is_active: bool
    full_name: str
    institution: Optional[str] = None
    preferred_language: SupportedLanguage
    academic_year: Optional[str] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[str] = None
    subjects_of_interest: list[str] = Field(default_factory=list)
    explanation_style: ExplanationStyleValue
    learning_pace: LearningPaceValue
    accessibility_preferences: dict[str, bool] = Field(default_factory=dict)
    completion: StudentProfileCompletionResponse


class StudentProfileUpdateRequest(BaseModel):
    """Validated student profile update payload.

    Security:
    - ``extra="forbid"`` rejects attempts to send ``id``, ``user_id``, ``role``,
      ``email``, ``is_active``, ``email_verified``, or unknown fields.
    - Ownership is ALWAYS derived from the verified JWT subject and
      ``require_student`` dependency, never from request parameters.
    """

    model_config = ConfigDict(extra="forbid")

    full_name: Optional[str] = Field(default=None, max_length=160)
    institution: Optional[str] = Field(default=None, max_length=200)
    preferred_language: Optional[SupportedLanguage] = None
    academic_year: Optional[AcademicYearValue] = None
    degree: Optional[str] = Field(default=None, max_length=160)
    department: Optional[str] = Field(default=None, max_length=160)
    semester: Optional[str] = Field(default=None, max_length=8)
    subjects_of_interest: Optional[list[str]] = Field(default=None, max_length=20)
    explanation_style: Optional[ExplanationStyleValue] = None
    learning_pace: Optional[LearningPaceValue] = None
    accessibility_preferences: Optional[dict[AccessibilityKey, bool]] = None

    @field_validator("full_name", mode="before")
    @classmethod
    def validate_full_name(cls, value: object) -> object:
        if value is None:
            return None
        if isinstance(value, str):
            trimmed = value.strip()
            if not trimmed:
                raise ValueError("Full name cannot be blank.")
            return trimmed
        return value

    @field_validator("institution", "degree", "department", mode="before")
    @classmethod
    def normalize_optional_text(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value

    @field_validator("semester", mode="before")
    @classmethod
    def validate_semester(cls, value: object) -> object:
        if value is None:
            return None
        raw = str(value).strip()
        if not raw:
            return None
        if not raw.isdigit():
            raise ValueError("Semester must be a number between 1 and 8.")
        sem_num = int(raw)
        if sem_num < 1 or sem_num > 8:
            raise ValueError("Semester must be between 1 and 8.")
        return str(sem_num)

    @field_validator("subjects_of_interest")
    @classmethod
    def normalize_subjects(cls, subjects: Optional[list[str]]) -> Optional[list[str]]:
        if subjects is None:
            return None
        cleaned: list[str] = []
        seen: set[str] = set()
        for item in subjects:
            trimmed = item.strip()
            if not trimmed:
                continue
            if len(trimmed) > 64:
                raise ValueError("Each subject interest must be at most 64 characters.")
            if trimmed not in seen:
                seen.add(trimmed)
                cleaned.append(trimmed)
        return cleaned
