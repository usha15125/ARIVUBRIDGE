"""Authenticated student onboarding and persistent profile endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_student
from app.core.database import get_db
from app.models.user import User
from app.schemas.student_profile import (
    StudentProfileCompletionResponse,
    StudentProfileDetailResponse,
    StudentProfileUpdateRequest,
)
from app.services.student_profile_service import (
    StudentProfileServiceError,
    get_student_profile_completion_for_user,
    get_student_profile_for_user,
    update_student_profile_for_user,
)

router = APIRouter(prefix="/students")


@router.get(
    "/me/profile",
    response_model=StudentProfileDetailResponse,
    summary="Get authenticated student profile",
    description=(
        "Returns the persisted profile for the authenticated student identified by "
        "the verified JWT subject. Faculty and unauthenticated requests are denied."
    ),
)
def read_my_student_profile(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> StudentProfileDetailResponse:
    """Return the calling student's own profile and completion status."""
    try:
        return get_student_profile_for_user(db=db, user=current_user)
    except StudentProfileServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.put(
    "/me/profile",
    response_model=StudentProfileDetailResponse,
    summary="Update authenticated student profile",
    description=(
        "Updates editable profile fields strictly for the authenticated student. "
        "Rejects attempts to supply id, user_id, role, email, or account status fields."
    ),
)
def update_my_student_profile(
    payload: StudentProfileUpdateRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> StudentProfileDetailResponse:
    """Persist changes to the calling student's own profile."""
    try:
        return update_student_profile_for_user(
            db=db,
            user=current_user,
            payload=payload,
        )
    except StudentProfileServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/me/profile/completion",
    response_model=StudentProfileCompletionResponse,
    summary="Get authenticated student profile completion",
    description="Returns transparent field-level profile completion calculated from persisted data.",
)
def read_my_student_profile_completion(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> StudentProfileCompletionResponse:
    """Return completion percentage and missing fields for the calling student."""
    try:
        return get_student_profile_completion_for_user(db=db, user=current_user)
    except StudentProfileServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
