"""Safe Pydantic v2 response schemas for authentication and RBAC endpoints.

Never expose password hashes, raw JWTs, signing keys, or internal secrets.
"""

import uuid
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

ApplicationRole = Literal["student", "faculty"]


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


class RoleAccessCheckResponse(BaseModel):
    """Minimal confirmation payload for RBAC verification endpoints."""

    status: Literal["ok"] = "ok"
    user_id: uuid.UUID
    role: ApplicationRole
    required_role: ApplicationRole
    message: str
