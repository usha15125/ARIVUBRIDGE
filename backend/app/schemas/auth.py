"""Safe Pydantic v2 schemas for authentication, student provisioning, and RBAC.

Never expose password hashes, raw JWTs, signing keys, or internal secrets.
"""

import uuid
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

ApplicationRole = Literal["student", "faculty"]
SupportedLanguage = Literal["en", "ta", "hi"]
AcademicYearValue = Literal["year_1", "year_2", "year_3", "year_4", "postgraduate"]


class StudentProfileSummary(BaseModel):
    """Non-sensitive student profile subset returned by GET /api/v1/auth/me."""

    model_config = ConfigDict(from_attributes=True)

    academic_year: Optional[str] = None
    degree: Optional[str] = None
    department: Optional[str] = None
    semester: Optional[str] = None
    subjects_of_interest: list[str] = Field(default_factory=list)
    explanation_style: str
    learning_pace: str
    accessibility_preferences: dict[str, Any] = Field(default_factory=dict)


class AuthenticatedUserResponse(BaseModel):
    """Authenticated user profile derived from the trusted PostgreSQL users table."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    full_name: str
    role: ApplicationRole
    institution: Optional[str] = None
    preferred_language: str
    is_active: bool
    student_profile: Optional[StudentProfileSummary] = None


class StudentProvisionRequest(BaseModel):
    """Optional non-privileged onboarding metadata for student provisioning.

    Security:
    - ``extra="forbid"`` rejects unexpected fields such as ``role`` or ``is_active``.
    - User identity (UUID) and email are ALWAYS sourced from the verified JWT.
    - New accounts created via public provisioning ALWAYS receive ``role="student"``.
    """

    model_config = ConfigDict(extra="forbid")

    full_name: Optional[str] = Field(default=None, max_length=160)
    institution: Optional[str] = Field(default=None, max_length=200)
    academic_year: Optional[AcademicYearValue] = None
    preferred_language: SupportedLanguage = "en"

    @field_validator("full_name", "institution", mode="before")
    @classmethod
    def normalize_optional_text(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class StudentProvisionResponse(BaseModel):
    """Result returned by POST /api/v1/auth/provision-student."""

    status: Literal["created", "existing"]
    created: bool
    message: str
    user: AuthenticatedUserResponse


class RoleAccessCheckResponse(BaseModel):
    """Minimal confirmation payload for RBAC verification endpoints."""

    status: Literal["ok"] = "ok"
    user_id: uuid.UUID
    role: ApplicationRole
    required_role: ApplicationRole
    message: str
