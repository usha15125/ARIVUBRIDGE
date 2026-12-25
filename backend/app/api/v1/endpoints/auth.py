"""Authentication profile and RBAC verification endpoints."""

from fastapi import APIRouter, Depends

from app.api.dependencies.auth import (
    get_current_user,
    require_faculty,
    require_student,
)
from app.models.user import User
from app.schemas.auth import (
    AuthenticatedUserResponse,
    RoleAccessCheckResponse,
    StudentProfileSummary,
)

router = APIRouter(prefix="/auth")


@router.get(
    "/me",
    response_model=AuthenticatedUserResponse,
    summary="Current authenticated user profile",
    description=(
        "Validates the Supabase Auth Bearer access token via JWKS and returns the "
        "safe, non-sensitive ARIVUBRIDGE user profile from PostgreSQL. "
        "Never returns password hashes, tokens, or secrets."
    ),
)
def read_current_user_profile(
    current_user: User = Depends(get_current_user),
) -> AuthenticatedUserResponse:
    """Return the authenticated user's profile and student preferences if applicable."""
    profile_summary = (
        StudentProfileSummary.model_validate(current_user.student_profile)
        if current_user.student_profile is not None
        else None
    )
    return AuthenticatedUserResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,  # type: ignore[arg-type]
        institution=current_user.institution,
        preferred_language=current_user.preferred_language,
        is_active=current_user.is_active,
        student_profile=profile_summary,
    )


@router.get(
    "/student-check",
    response_model=RoleAccessCheckResponse,
    summary="Student-only RBAC verification endpoint",
    description="Accessible only to authenticated active users with the student role.",
)
def check_student_access(
    current_user: User = Depends(require_student),
) -> RoleAccessCheckResponse:
    """Confirm student role authorization."""
    return RoleAccessCheckResponse(
        user_id=current_user.id,
        role="student",
        required_role="student",
        message="Student role verified.",
    )


@router.get(
    "/faculty-check",
    response_model=RoleAccessCheckResponse,
    summary="Faculty-only RBAC verification endpoint",
    description=(
        "Accessible only to authenticated active users with the faculty role. "
        "Students receive HTTP 403 Forbidden."
    ),
)
def check_faculty_access(
    current_user: User = Depends(require_faculty),
) -> RoleAccessCheckResponse:
    """Confirm faculty role authorization."""
    return RoleAccessCheckResponse(
        user_id=current_user.id,
        role="faculty",
        required_role="faculty",
        message="Faculty role verified.",
    )
