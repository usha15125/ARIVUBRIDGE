"""Authenticated, student-owned Learning Gap Fingerprint (LGF) endpoints."""

from collections.abc import Generator
from typing import Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_student
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.lgf import (
    LgfConceptProfileResponse,
    LgfHistoryItemResponse,
    LgfPrerequisiteInsightResponse,
    LgfProfileResponse,
    LgfRefreshRequest,
    LgfRefreshResponse,
)
from app.services.lgf_service import (
    LgfServiceError,
    get_student_lgf_concepts,
    get_student_lgf_history,
    get_student_lgf_prerequisites,
    get_student_lgf_profile,
    refresh_student_lgf_snapshots,
)

router = APIRouter(prefix="/lgf")


def _get_lgf_db() -> Generator[Session, None, None]:
    """Return HTTP 503 cleanly when the database is not configured."""
    try:
        yield from get_db()
    except DatabaseNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.get(
    "/me",
    response_model=LgfProfileResponse,
    summary="Current student's Learning Gap Fingerprint",
    description=(
        "Computes and returns the authenticated student's explainable LGF profile "
        "using only their own submitted assessment evidence records."
    ),
)
def read_my_lgf_profile(
    student: User = Depends(require_student),
    db: Session = Depends(_get_lgf_db),
) -> LgfProfileResponse:
    try:
        return get_student_lgf_profile(db, student)
    except LgfServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/concepts",
    response_model=list[LgfConceptProfileResponse],
    summary="Concept-level LGF insights for the current student",
)
def read_my_lgf_concepts(
    subject_id: Optional[str] = Query(default=None),
    student: User = Depends(require_student),
    db: Session = Depends(_get_lgf_db),
) -> list[LgfConceptProfileResponse]:
    try:
        return get_student_lgf_concepts(db, student, subject_id=subject_id)
    except LgfServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/prerequisites",
    response_model=list[LgfPrerequisiteInsightResponse],
    summary="Prerequisite gap hypotheses for the current student",
)
def read_my_lgf_prerequisites(
    student: User = Depends(require_student),
    db: Session = Depends(_get_lgf_db),
) -> list[LgfPrerequisiteInsightResponse]:
    try:
        return get_student_lgf_prerequisites(db, student)
    except LgfServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/history",
    response_model=list[LgfHistoryItemResponse],
    summary="Historical LGF snapshots persisted for the current student",
)
def read_my_lgf_history(
    concept_id: Optional[str] = Query(default=None),
    student: User = Depends(require_student),
    db: Session = Depends(_get_lgf_db),
) -> list[LgfHistoryItemResponse]:
    try:
        return get_student_lgf_history(db, student, concept_id=concept_id)
    except LgfServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/refresh",
    response_model=LgfRefreshResponse,
    summary="Idempotently generate or refresh persisted LGF snapshots",
    description=(
        "Persists new historical concept snapshots in lgf_concept_snapshots strictly "
        "from the authenticated student's submitted assessment evidence. Duplicate "
        "snapshots for the exact same evidence set are skipped automatically."
    ),
)
def refresh_my_lgf_snapshots(
    payload: LgfRefreshRequest = Body(default_factory=LgfRefreshRequest),
    student: User = Depends(require_student),
    db: Session = Depends(_get_lgf_db),
) -> LgfRefreshResponse:
    try:
        return refresh_student_lgf_snapshots(
            db,
            student,
            source_session_id=payload.source_session_id,
        )
    except LgfServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
