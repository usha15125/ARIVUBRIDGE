"""Idempotent, least-privilege student account provisioning service.

Security invariants:
- Identity (UUID) and email come exclusively from verified Supabase JWT claims.
- Public provisioning ALWAYS assigns ``role="student"`` for new users.
- Existing ``faculty`` accounts are NEVER downgraded or given a student profile.
- Duplicate requests return the existing record without creating duplicates.
- No passwords are stored; ``password_hash`` remains NULL.
"""

import logging
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.core.security import VerifiedTokenClaims
from app.models.user import StudentProfile, User
from app.schemas.auth import StudentProvisionRequest

logger = logging.getLogger(__name__)


class ProvisioningError(RuntimeError):
    """Base exception for safe, structured provisioning errors."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


@dataclass(frozen=True)
class ProvisioningResult:
    """Typed outcome of a student provisioning request."""

    user: User
    created: bool
    message: str


def _derive_display_name(request: StudentProvisionRequest, email: str) -> str:
    if request.full_name and request.full_name.strip():
        return request.full_name.strip()[:160]
    local_part = email.split("@", 1)[0].strip()
    return (local_part or "Student")[:160]


def _load_user_by_id(db: Session, user_id: object) -> User | None:
    return db.execute(
        select(User)
        .options(selectinload(User.student_profile))
        .where(User.id == user_id)
    ).scalar_one_or_none()


def _create_empty_student_profile(
    user_id: object,
    academic_year: str | None,
) -> StudentProfile:
    """Create a minimal initial student profile without inventing academic details."""
    return StudentProfile(
        user_id=user_id,  # type: ignore[arg-type]
        academic_year=academic_year,
        degree=None,
        department=None,
        semester=None,
        subjects_of_interest=[],
        explanation_style="simple",
        learning_pace="moderate",
        accessibility_preferences={},
    )


def provision_student_account(
    db: Session,
    claims: VerifiedTokenClaims,
    payload: StudentProvisionRequest,
) -> ProvisioningResult:
    """Safely and idempotently provision a student row in ``public.users``.

    Does NOT accept any role parameter; new accounts are strictly ``student``.
    """
    if not claims.email or not claims.email.strip():
        raise ProvisioningError(
            status_code=400,
            message="A verified email claim is required to provision a student account.",
        )

    if claims.email_verified is False:
        raise ProvisioningError(
            status_code=403,
            message="Please verify your email address before provisioning an account.",
        )

    normalized_email = claims.email.strip().lower()

    try:
        existing_user = _load_user_by_id(db, claims.user_id)
        if existing_user is not None:
            if not existing_user.is_active:
                raise ProvisioningError(
                    status_code=403,
                    message="User account is inactive.",
                )

            # Never overwrite an existing faculty role or attach a student profile to it.
            if existing_user.role == "faculty":
                return ProvisioningResult(
                    user=existing_user,
                    created=False,
                    message="Existing faculty account preserved without changes.",
                )

            # Ensure student users always have a minimal profile row without overwriting data.
            if existing_user.student_profile is None:
                profile = _create_empty_student_profile(
                    user_id=existing_user.id,
                    academic_year=payload.academic_year,
                )
                db.add(profile)
                db.commit()
                db.refresh(existing_user)
                existing_user = _load_user_by_id(db, claims.user_id) or existing_user

            return ProvisioningResult(
                user=existing_user,
                created=False,
                message="Student account already provisioned.",
            )

        # Prevent hijacking or duplicating an existing email bound to a different UUID.
        email_conflict = db.execute(
            select(User.id).where(User.email == normalized_email)
        ).scalar_one_or_none()
        if email_conflict is not None:
            raise ProvisioningError(
                status_code=409,
                message="An account with this email address is already registered.",
            )

        new_user = User(
            id=claims.user_id,
            email=normalized_email,
            full_name=_derive_display_name(payload, normalized_email),
            role="student",
            password_hash=None,
            institution=payload.institution,
            preferred_language=payload.preferred_language,
            is_active=True,
        )
        new_user.student_profile = _create_empty_student_profile(
            user_id=claims.user_id,
            academic_year=payload.academic_year,
        )

        db.add(new_user)
        db.commit()
        refreshed = _load_user_by_id(db, claims.user_id) or new_user
        return ProvisioningResult(
            user=refreshed,
            created=True,
            message="Student account provisioned successfully.",
        )

    except ProvisioningError:
        db.rollback()
        raise
    except IntegrityError as exc:
        db.rollback()
        logger.warning("Provisioning integrity conflict (%s)", type(exc).__name__)
        # Re-read in case a concurrent request inserted the same user UUID first.
        concurrent = _load_user_by_id(db, claims.user_id)
        if concurrent is not None:
            if not concurrent.is_active:
                raise ProvisioningError(
                    status_code=403,
                    message="User account is inactive.",
                ) from exc
            msg = (
                "Existing faculty account preserved without changes."
                if concurrent.role == "faculty"
                else "Student account already provisioned."
            )
            return ProvisioningResult(user=concurrent, created=False, message=msg)
        raise ProvisioningError(
            status_code=409,
            message="Unable to provision account due to a conflicting record.",
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Provisioning database failure (%s)", type(exc).__name__)
        raise ProvisioningError(
            status_code=503,
            message="Unable to complete account provisioning right now. Please retry.",
        ) from exc
