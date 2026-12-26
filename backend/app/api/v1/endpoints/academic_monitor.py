"""Authenticated, student-owned Persistent AI Academic Monitor endpoints."""

import uuid
from collections.abc import Generator

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_student
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.academic_monitor import (
    AcademicMonitorResponse,
    CreateLearningGoalRequest,
    LearningGoalResponse,
    UpdateLearningGoalRequest,
)
from app.services.academic_monitor_service import (
    AcademicMonitorServiceError,
    create_student_goal,
    delete_student_goal,
    get_student_academic_monitor,
    list_student_goals,
    update_student_goal,
)

router = APIRouter(prefix="/academic-monitor")


def _get_monitor_db() -> Generator[Session, None, None]:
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
    response_model=AcademicMonitorResponse,
    summary="Current student's Persistent AI Academic Monitor",
    description=(
        "Aggregates submitted assessments, concept-level LGF statuses, curated prerequisite "
        "recommendations, timeline events, and persisted learning goals strictly for the "
        "authenticated student."
    ),
)
def read_my_academic_monitor(
    student: User = Depends(require_student),
    db: Session = Depends(_get_monitor_db),
) -> AcademicMonitorResponse:
    try:
        return get_student_academic_monitor(db, student)
    except AcademicMonitorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/goals",
    response_model=list[LearningGoalResponse],
    summary="List authenticated student's learning goals",
)
def read_my_goals(
    student: User = Depends(require_student),
    db: Session = Depends(_get_monitor_db),
) -> list[LearningGoalResponse]:
    try:
        return list_student_goals(db, student)
    except AcademicMonitorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/goals",
    response_model=LearningGoalResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a student-owned learning goal",
)
def post_my_goal(
    payload: CreateLearningGoalRequest,
    student: User = Depends(require_student),
    db: Session = Depends(_get_monitor_db),
) -> LearningGoalResponse:
    try:
        return create_student_goal(db, student, payload)
    except AcademicMonitorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.patch(
    "/goals/{goal_id}",
    response_model=LearningGoalResponse,
    summary="Update or toggle completion of a student-owned learning goal",
)
def patch_my_goal(
    goal_id: uuid.UUID,
    payload: UpdateLearningGoalRequest,
    student: User = Depends(require_student),
    db: Session = Depends(_get_monitor_db),
) -> LearningGoalResponse:
    try:
        return update_student_goal(db, student, goal_id, payload)
    except AcademicMonitorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.delete(
    "/goals/{goal_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a student-owned learning goal",
)
def delete_my_goal(
    goal_id: uuid.UUID,
    student: User = Depends(require_student),
    db: Session = Depends(_get_monitor_db),
) -> Response:
    try:
        delete_student_goal(db, student, goal_id)
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except AcademicMonitorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
