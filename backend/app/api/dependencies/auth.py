"""FastAPI authentication and role-based access control (RBAC) dependencies.

Authorization model:
- Identity is proven exclusively by a valid Supabase Auth JWT access token.
- Application role (``student`` or ``faculty``) is ALWAYS loaded from PostgreSQL
  ``users.role`` — never trusted from client-editable JWT metadata claims.
- Note: The existing ``users`` schema strictly allows ``('student', 'faculty')``.
  ``require_admin`` is intentionally omitted until an admin role is added to the schema.
"""

from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import Settings, get_settings
from app.core.database import DatabaseNotConfiguredError, get_db
from app.core.security import (
    AuthNotConfiguredError,
    SigningKeyUnavailableError,
    SupabaseJWTVerifier,
    TokenVerificationError,
    VerifiedTokenClaims,
)
from app.models.user import User

_bearer_scheme = HTTPBearer(auto_error=False)
_BEARER_HEADERS = {"WWW-Authenticate": "Bearer"}


def get_jwt_verifier(
    settings: Settings = Depends(get_settings),
) -> SupabaseJWTVerifier:
    """Return a Supabase JWT verifier configured from application settings."""
    return SupabaseJWTVerifier(settings=settings)


def get_bearer_token(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
) -> str:
    """Extract and require a well-formed Bearer token from the Authorization header."""
    if credentials is None or credentials.scheme.lower() != "bearer" or not credentials.credentials.strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
            headers=_BEARER_HEADERS,
        )
    return credentials.credentials.strip()


def get_token_claims(
    token: str = Depends(get_bearer_token),
    verifier: SupabaseJWTVerifier = Depends(get_jwt_verifier),
) -> VerifiedTokenClaims:
    """Verify the Bearer JWT access token against Supabase JWKS signing keys."""
    try:
        return verifier.verify_access_token(token)
    except AuthNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except SigningKeyUnavailableError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except TokenVerificationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers=_BEARER_HEADERS,
        ) from exc


def get_current_user(
    claims: VerifiedTokenClaims = Depends(get_token_claims),
    db: Session = Depends(get_db),
) -> User:
    """Load the authenticated, active ARIVUBRIDGE user matching the Supabase Auth UUID."""
    try:
        user = db.execute(
            select(User)
            .options(selectinload(User.student_profile))
            .where(User.id == claims.user_id)
        ).scalar_one_or_none()
    except DatabaseNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated user is not provisioned in ARIVUBRIDGE.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive.",
        )

    return user


def require_student(
    current_user: User = Depends(get_current_user),
) -> User:
    """Require the authenticated user to hold the ``student`` role."""
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Student access is required for this endpoint.",
        )
    return current_user


def require_faculty(
    current_user: User = Depends(get_current_user),
) -> User:
    """Require the authenticated user to hold the ``faculty`` role."""
    if current_user.role != "faculty":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Faculty access is required for this endpoint.",
        )
    return current_user
