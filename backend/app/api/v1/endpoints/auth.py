"""Authentication profile, student provisioning, and RBAC verification endpoints."""

from collections.abc import Generator

from fastapi import APIRouter, Body, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import (
    get_current_user,
    get_token_claims,
    require_faculty,
    require_student,
)
from app.core.database import DatabaseNotConfiguredError, get_db
from app.core.security import VerifiedTokenClaims
from app.models.user import User
from app.schemas.auth import (
    AuthenticatedUserResponse,
    RoleAccessCheckResponse,
    StudentProfileSummary,
    StudentProvisionRequest,
    StudentProvisionResponse,
)
from app.services.provisioning_service import (
    ProvisioningError,
    provision_student_account,
)

router = APIRouter(prefix="/auth")


def _to_authenticated_user_response(user: User) -> AuthenticatedUserResponse:
    profile_summary = (
        StudentProfileSummary.model_validate(user.student_profile)
        if user.student_profile is not None
        else None
    )
    return AuthenticatedUserResponse(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,  # type: ignore[arg-type]
        institution=user.institution,
        preferred_language=user.preferred_language,
        is_active=user.is_active,
        student_profile=profile_summary,
    )


def _get_provisioning_db() -> Generator[Session, None, None]:
    """Wrapper ensuring unconfigured DB returns HTTP 503 cleanly on provisioning."""
    try:
        yield from get_db()
    except DatabaseNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.post(
    "/provision-student",
    response_model=StudentProvisionResponse,
    status_code=status.HTTP_201_CREATED,
    responses={
        status.HTTP_200_OK: {
            "model": StudentProvisionResponse,
            "description": "Existing account preserved idempotently without creating duplicates.",
        }
    },
    summary="Idempotently provision a student account",
    description=(
        "Validates the Supabase Auth Bearer access token via JWKS (does not require "
        "an existing public.users row). Always creates new accounts with the student "
        "role using UUID and email from the verified JWT. Never overwrites an existing "
        "faculty account and rejects unexpected fields such as role."
    ),
)
def provision_student_endpoint(
    response: Response,
    payload: StudentProvisionRequest = Body(default_factory=StudentProvisionRequest),
    claims: VerifiedTokenClaims = Depends(get_token_claims),
    db: Session = Depends(_get_provisioning_db),
) -> StudentProvisionResponse:
    """Create or safely return an existing ARIVUBRIDGE account."""
    try:
        result = provision_student_account(db=db, claims=claims, payload=payload)
    except ProvisioningError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    if not result.created:
        response.status_code = status.HTTP_200_OK

    return StudentProvisionResponse(
        status="created" if result.created else "existing",
        created=result.created,
        message=result.message,
        user=_to_authenticated_user_response(result.user),
    )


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
    return _to_authenticated_user_response(current_user)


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
