"""Backend-only faculty account provisioning service (NEVER exposed via public HTTP).

Security invariants:
- No public web endpoint calls this module; it is executed strictly by a trusted
  operator running ``python -m app.scripts.provision_faculty`` locally.
- Supabase service-role key is read only from ``Settings`` (backend/.env) and sent
  solely via HTTPS headers to Supabase Auth Admin API — never logged, printed, or
  exposed to frontend code.
- Passwords are never stored in PostgreSQL (``password_hash`` remains ``NULL``).
- NEVER modifies, promotes, deletes, or overwrites any existing ``student`` account.
- Public student registration (``POST /api/v1/auth/provision-student``) remains
  strictly locked to ``role="student"``.
"""

import logging
import uuid
from dataclasses import dataclass
from typing import Literal, Optional

import httpx
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.models.user import User

logger = logging.getLogger(__name__)

FacultyLanguage = Literal["en", "ta", "hi"]


class FacultyProvisioningError(RuntimeError):
    """Safe, sanitized error raised when faculty provisioning cannot proceed."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


@dataclass(frozen=True)
class FacultyProvisioningResult:
    """Non-sensitive outcome returned by backend-only faculty provisioning."""

    user_id: uuid.UUID
    email: str
    full_name: str
    role: str
    created: bool
    message: str


def _validate_inputs(email: str, full_name: str, preferred_language: str) -> tuple[str, str, str]:
    normalized_email = email.strip().lower()
    if not normalized_email or "@" not in normalized_email or "." not in normalized_email.split("@", 1)[1]:
        raise FacultyProvisioningError(422, "A valid email address is required.")

    cleaned_name = full_name.strip()
    if len(cleaned_name) < 2:
        raise FacultyProvisioningError(422, "Full name must be at least 2 characters.")

    lang = preferred_language.strip().lower()
    if lang not in ("en", "ta", "hi"):
        raise FacultyProvisioningError(422, "Preferred language must be one of: en, ta, hi.")

    return normalized_email, cleaned_name[:160], lang


def create_supabase_auth_faculty_user(
    settings: Settings,
    *,
    email: str,
    password: str,
    full_name: str,
    transport: httpx.BaseTransport | None = None,
) -> uuid.UUID:
    """Create a confirmed identity in Supabase Auth via the Admin API.

    Uses ``SUPABASE_SERVICE_ROLE_KEY`` strictly inside HTTP headers; never logs keys
    or passwords.
    """
    base_origin = settings._get_supabase_project_origin()  # noqa: SLF001
    service_key = settings.get_supabase_service_role_key()
    if not base_origin or settings.has_placeholder_supabase_auth_config():
        raise FacultyProvisioningError(
            503,
            "SUPABASE_URL is not configured in backend/.env.",
        )
    if not settings.has_supabase_service_role_key() or not service_key:
        raise FacultyProvisioningError(
            503,
            "SUPABASE_SERVICE_ROLE_KEY is not configured in backend/.env. "
            "Use --mode link after creating the user in Supabase Dashboard -> Authentication -> Users.",
        )
    if len(password) < 8:
        raise FacultyProvisioningError(422, "Password must be at least 8 characters long.")

    url = f"{base_origin}/auth/v1/admin/users"
    payload = {
        "email": email.strip().lower(),
        "password": password,
        "email_confirm": True,
        "user_metadata": {
            "full_name": full_name.strip()[:160],
        },
    }

    try:
        with httpx.Client(timeout=15.0, transport=transport) as client:
            response = client.post(
                url,
                headers={
                    "apikey": service_key,
                    "Authorization": f"Bearer {service_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
    except httpx.TimeoutException as exc:
        raise FacultyProvisioningError(504, "Supabase Auth Admin API timed out.") from exc
    except httpx.RequestError as exc:
        logger.warning("Supabase Admin API request failed (%s)", type(exc).__name__)
        raise FacultyProvisioningError(502, "Unable to reach Supabase Auth Admin API.") from exc

    if response.status_code in (401, 403):
        raise FacultyProvisioningError(
            502,
            "Supabase rejected SUPABASE_SERVICE_ROLE_KEY. Verify the backend key without exposing it.",
        )
    if response.status_code == 422:
        raise FacultyProvisioningError(
            409,
            "Supabase Auth could not create this user (the email may already exist). "
            "Use --mode link with the existing Auth user UUID instead.",
        )
    if response.status_code >= 400:
        logger.warning("Supabase Admin API returned HTTP %s", response.status_code)
        raise FacultyProvisioningError(
            502,
            f"Supabase Auth Admin API returned HTTP {response.status_code}.",
        )

    try:
        raw_id = response.json().get("id")
        return uuid.UUID(str(raw_id))
    except (ValueError, TypeError, AttributeError) as exc:
        raise FacultyProvisioningError(
            502,
            "Supabase Auth Admin API did not return a valid user UUID.",
        ) from exc


def link_faculty_user_record(
    db: Session,
    *,
    auth_user_id: uuid.UUID,
    email: str,
    full_name: str,
    institution: Optional[str] = None,
    preferred_language: str = "en",
) -> FacultyProvisioningResult:
    """Idempotently insert a ``role='faculty'`` row into ``public.users``.

    Never creates or modifies student accounts, and never stores passwords.
    """
    normalized_email, cleaned_name, lang = _validate_inputs(email, full_name, preferred_language)
    cleaned_inst = institution.strip()[:200] if institution and institution.strip() else None

    try:
        existing_by_id = db.execute(select(User).where(User.id == auth_user_id)).scalar_one_or_none()
        if existing_by_id is not None:
            if existing_by_id.role == "student":
                raise FacultyProvisioningError(
                    409,
                    "This UUID belongs to an existing student account. "
                    "Refusing to modify or promote student accounts.",
                )
            if existing_by_id.email.lower() != normalized_email:
                raise FacultyProvisioningError(
                    409,
                    "This UUID already belongs to a faculty account with a different email.",
                )
            return FacultyProvisioningResult(
                user_id=existing_by_id.id,
                email=existing_by_id.email,
                full_name=existing_by_id.full_name,
                role=existing_by_id.role,
                created=False,
                message="Existing faculty account preserved without changes.",
            )

        existing_by_email = db.execute(
            select(User).where(User.email == normalized_email)
        ).scalar_one_or_none()
        if existing_by_email is not None:
            if existing_by_email.role == "student":
                raise FacultyProvisioningError(
                    409,
                    "This email belongs to an existing student account. "
                    "Refusing to modify or promote student accounts.",
                )
            raise FacultyProvisioningError(
                409,
                "A faculty account with this email already exists under a different UUID.",
            )

        new_faculty = User(
            id=auth_user_id,
            email=normalized_email,
            full_name=cleaned_name,
            role="faculty",
            password_hash=None,
            institution=cleaned_inst,
            preferred_language=lang,
            is_active=True,
        )
        db.add(new_faculty)
        db.commit()
        db.refresh(new_faculty)
        return FacultyProvisioningResult(
            user_id=new_faculty.id,
            email=new_faculty.email,
            full_name=new_faculty.full_name,
            role=new_faculty.role,
            created=True,
            message="Faculty account created in public.users with role='faculty'.",
        )
    except FacultyProvisioningError:
        db.rollback()
        raise
    except IntegrityError as exc:
        db.rollback()
        raise FacultyProvisioningError(
            409,
            "Unable to create faculty record due to a conflicting user record.",
        ) from exc
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Faculty provisioning DB error (%s)", type(exc).__name__)
        raise FacultyProvisioningError(
            503,
            "Database error while provisioning faculty account.",
        ) from exc


def provision_faculty_account(
    db: Session,
    settings: Settings,
    *,
    email: str,
    password: str,
    full_name: str,
    institution: Optional[str] = None,
    preferred_language: str = "en",
    transport: httpx.BaseTransport | None = None,
) -> FacultyProvisioningResult:
    """Create the identity in Supabase Auth and link ``public.users`` with ``role='faculty'``.

    Checks for existing student accounts BEFORE calling Supabase Auth Admin API so
    we never create orphaned auth records colliding with a student account.
    """
    normalized_email, cleaned_name, lang = _validate_inputs(email, full_name, preferred_language)

    conflict = db.execute(select(User).where(User.email == normalized_email)).scalar_one_or_none()
    if conflict is not None:
        if conflict.role == "student":
            raise FacultyProvisioningError(
                409,
                "This email belongs to an existing student account. "
                "Refusing to modify or promote student accounts.",
            )
        return FacultyProvisioningResult(
            user_id=conflict.id,
            email=conflict.email,
            full_name=conflict.full_name,
            role=conflict.role,
            created=False,
            message="Existing faculty account preserved without changes.",
        )

    auth_user_id = create_supabase_auth_faculty_user(
        settings,
        email=normalized_email,
        password=password,
        full_name=cleaned_name,
        transport=transport,
    )
    return link_faculty_user_record(
        db,
        auth_user_id=auth_user_id,
        email=normalized_email,
        full_name=cleaned_name,
        institution=institution,
        preferred_language=lang,
    )
