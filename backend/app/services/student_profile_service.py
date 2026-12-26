"""Service layer for authenticated student profile retrieval, update, and completion."""

import logging

from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, selectinload

from app.models.user import StudentProfile, User
from app.schemas.student_profile import (
    StudentProfileCompletionResponse,
    StudentProfileDetailResponse,
    StudentProfileUpdateRequest,
)

logger = logging.getLogger(__name__)

_DEFAULT_ACCESSIBILITY: dict[str, bool] = {
    "highContrast": False,
    "largerText": False,
    "reducedMotion": False,
    "screenReaderHints": False,
}


class StudentProfileServiceError(RuntimeError):
    """Safe, structured error raised when student profile persistence fails."""

    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def calculate_profile_completion(
    user: User,
    profile: StudentProfile | None,
) -> StudentProfileCompletionResponse:
    """Compute completion strictly from genuinely saved user/profile fields."""
    tracked: list[tuple[str, bool]] = [
        ("full_name", bool(user.full_name and user.full_name.strip())),
        ("institution", bool(user.institution and user.institution.strip())),
        ("preferred_language", bool(user.preferred_language in {"en", "ta", "hi"})),
        ("academic_year", bool(profile and profile.academic_year)),
        ("degree", bool(profile and profile.degree and profile.degree.strip())),
        ("department", bool(profile and profile.department and profile.department.strip())),
        ("semester", bool(profile and profile.semester and profile.semester.strip())),
        (
            "subjects_of_interest",
            bool(profile and isinstance(profile.subjects_of_interest, list) and len(profile.subjects_of_interest) > 0),
        ),
    ]

    completed = [name for name, done in tracked if done]
    missing = [name for name, done in tracked if not done]
    total = len(tracked)
    percent = round((len(completed) / total) * 100) if total else 0

    return StudentProfileCompletionResponse(
        completed_fields=completed,
        missing_fields=missing,
        completion_percent=percent,
        is_complete=len(missing) == 0,
        total_tracked_fields=total,
    )


def _ensure_student_profile_row(db: Session, user: User) -> StudentProfile:
    if user.student_profile is not None:
        return user.student_profile

    loaded = db.execute(
        select(StudentProfile).where(StudentProfile.user_id == user.id)
    ).scalar_one_or_none()
    if loaded is not None:
        user.student_profile = loaded
        return loaded

    empty_profile = StudentProfile(
        user_id=user.id,
        academic_year=None,
        degree=None,
        department=None,
        semester=None,
        subjects_of_interest=[],
        explanation_style="simple",
        learning_pace="moderate",
        accessibility_preferences={},
    )
    db.add(empty_profile)
    db.commit()
    db.refresh(empty_profile)
    user.student_profile = empty_profile
    return empty_profile


def _normalize_accessibility(raw: dict[str, object] | None) -> dict[str, bool]:
    merged = dict(_DEFAULT_ACCESSIBILITY)
    if isinstance(raw, dict):
        for key in _DEFAULT_ACCESSIBILITY:
            if isinstance(raw.get(key), bool):
                merged[key] = bool(raw[key])
    return merged


def _build_detail_response(
    user: User,
    profile: StudentProfile,
) -> StudentProfileDetailResponse:
    return StudentProfileDetailResponse(
        id=user.id,
        email=user.email,
        role="student",
        is_active=user.is_active,
        full_name=user.full_name,
        institution=user.institution,
        preferred_language=user.preferred_language,  # type: ignore[arg-type]
        academic_year=profile.academic_year,
        degree=profile.degree,
        department=profile.department,
        semester=profile.semester,
        subjects_of_interest=list(profile.subjects_of_interest or []),
        explanation_style=profile.explanation_style,  # type: ignore[arg-type]
        learning_pace=profile.learning_pace,  # type: ignore[arg-type]
        accessibility_preferences=_normalize_accessibility(profile.accessibility_preferences),
        completion=calculate_profile_completion(user, profile),
    )


def get_student_profile_for_user(
    db: Session,
    user: User,
) -> StudentProfileDetailResponse:
    """Return the authenticated student's persisted profile (creates empty row if missing)."""
    try:
        fresh_user = db.execute(
            select(User)
            .options(selectinload(User.student_profile))
            .where(User.id == user.id)
        ).scalar_one()
        profile = _ensure_student_profile_row(db, fresh_user)
        return _build_detail_response(fresh_user, profile)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Student profile fetch failed (%s)", type(exc).__name__)
        raise StudentProfileServiceError(
            status_code=503,
            message="Unable to load student profile right now. Please retry.",
        ) from exc


def get_student_profile_completion_for_user(
    db: Session,
    user: User,
) -> StudentProfileCompletionResponse:
    """Return completion status strictly for the authenticated student."""
    try:
        fresh_user = db.execute(
            select(User)
            .options(selectinload(User.student_profile))
            .where(User.id == user.id)
        ).scalar_one()
        return calculate_profile_completion(fresh_user, fresh_user.student_profile)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Student profile completion fetch failed (%s)", type(exc).__name__)
        raise StudentProfileServiceError(
            status_code=503,
            message="Unable to check profile completion right now. Please retry.",
        ) from exc


def update_student_profile_for_user(
    db: Session,
    user: User,
    payload: StudentProfileUpdateRequest,
) -> StudentProfileDetailResponse:
    """Update only the authenticated student's own editable profile fields.

    Never alters ``id``, ``email``, ``role``, or ``is_active``.
    """
    try:
        fresh_user = db.execute(
            select(User)
            .options(selectinload(User.student_profile))
            .where(User.id == user.id)
        ).scalar_one()
        profile = _ensure_student_profile_row(db, fresh_user)

        fields_set = payload.model_fields_set

        if "full_name" in fields_set and payload.full_name is not None:
            fresh_user.full_name = payload.full_name
        if "institution" in fields_set:
            fresh_user.institution = payload.institution
        if "preferred_language" in fields_set and payload.preferred_language is not None:
            fresh_user.preferred_language = payload.preferred_language

        if "academic_year" in fields_set:
            profile.academic_year = payload.academic_year
        if "degree" in fields_set:
            profile.degree = payload.degree
        if "department" in fields_set:
            profile.department = payload.department
        if "semester" in fields_set:
            profile.semester = payload.semester
        if "subjects_of_interest" in fields_set and payload.subjects_of_interest is not None:
            profile.subjects_of_interest = list(payload.subjects_of_interest)
        if "explanation_style" in fields_set and payload.explanation_style is not None:
            profile.explanation_style = payload.explanation_style
        if "learning_pace" in fields_set and payload.learning_pace is not None:
            profile.learning_pace = payload.learning_pace
        if (
            "accessibility_preferences" in fields_set
            and payload.accessibility_preferences is not None
        ):
            merged = _normalize_accessibility(profile.accessibility_preferences)
            for key, flag in payload.accessibility_preferences.items():
                merged[key] = flag
            profile.accessibility_preferences = merged

        db.commit()
        db.refresh(fresh_user)
        db.refresh(profile)
        return _build_detail_response(fresh_user, profile)
    except SQLAlchemyError as exc:
        db.rollback()
        logger.error("Student profile update failed (%s)", type(exc).__name__)
        raise StudentProfileServiceError(
            status_code=503,
            message="Unable to save student profile right now. Please retry.",
        ) from exc
