"""Authenticated, student-owned Persistent Learning Analytics endpoints."""

from collections.abc import Generator
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_student
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.learning_analytics import LearningAnalyticsResponse
from app.services.learning_analytics_service import (
    LearningAnalyticsServiceError,
    get_student_learning_analytics,
)

router = APIRouter(prefix="/learning-analytics")


def _get_analytics_db() -> Generator[Session, None, None]:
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
    response_model=LearningAnalyticsResponse,
    summary="Current student's Persistent Learning Analytics",
    description=(
        "Computes read-only, student-specific analytics strictly from submitted "
        "diagnostic assessments, LGF statuses, and curated prerequisite relationships."
    ),
)
def read_my_learning_analytics(
    subject_id: Optional[str] = Query(default=None, max_length=64),
    student: User = Depends(require_student),
    db: Session = Depends(_get_analytics_db),
) -> LearningAnalyticsResponse:
    try:
        return get_student_learning_analytics(db, student, subject_id=subject_id)
    except LearningAnalyticsServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
