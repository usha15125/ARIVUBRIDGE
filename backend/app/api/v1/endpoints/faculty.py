"""Authenticated, class-authorized Persistent Faculty Intelligence endpoints."""

import uuid
from collections.abc import Generator
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_faculty
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.faculty import (
    CreateFacultyClassRequest,
    CreateInterventionNoteRequest,
    EnrollStudentRequest,
    FacultyClassDetailResponse,
    FacultyClassSummaryResponse,
    FacultyCohortTrendsResponse,
    FacultyDashboardResponse,
    FacultyEnrolledStudentItemResponse,
    FacultyInterventionNoteResponse,
    FacultyStudentDetailResponse,
    FacultySubjectOptionResponse,
    UpdateInterventionNoteRequest,
)
from app.services.faculty_service import (
    FacultyServiceError,
    create_faculty_class,
    create_intervention_note,
    enroll_student_by_email,
    get_enrolled_student_detail,
    get_faculty_class_detail,
    get_faculty_cohort_trends,
    get_faculty_dashboard,
    list_faculty_classes,
    list_faculty_subjects,
    list_intervention_notes,
    remove_student_enrollment,
    update_intervention_note,
)

router = APIRouter(prefix="/faculty")


def _get_faculty_db() -> Generator[Session, None, None]:
    """Return HTTP 503 cleanly when the database is not configured."""
    try:
        yield from get_db()
    except DatabaseNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


@router.get(
    "/subjects",
    response_model=list[FacultySubjectOptionResponse],
    summary="List existing subjects selectable for class creation",
)
def read_faculty_subjects(
    _faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> list[FacultySubjectOptionResponse]:
    try:
        return list_faculty_subjects(db)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/classes",
    response_model=list[FacultyClassSummaryResponse],
    summary="List classes assigned to the authenticated faculty member",
)
def read_my_faculty_classes(
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> list[FacultyClassSummaryResponse]:
    try:
        return list_faculty_classes(db, faculty)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/classes",
    response_model=FacultyClassSummaryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a class owned by the authenticated faculty member",
)
def post_my_faculty_class(
    payload: CreateFacultyClassRequest,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyClassSummaryResponse:
    try:
        return create_faculty_class(db, faculty, payload)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/classes/{class_id}",
    response_model=FacultyClassDetailResponse,
    summary="Get class metadata and enrolled student list for an owned class",
)
def read_my_faculty_class_detail(
    class_id: uuid.UUID,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyClassDetailResponse:
    try:
        return get_faculty_class_detail(db, faculty, class_id)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/classes/{class_id}/enrollments",
    response_model=FacultyEnrolledStudentItemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Enroll an existing student account by registered email",
)
def post_enroll_student(
    class_id: uuid.UUID,
    payload: EnrollStudentRequest,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyEnrolledStudentItemResponse:
    try:
        return enroll_student_by_email(db, faculty, class_id, payload)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.delete(
    "/classes/{class_id}/enrollments/{student_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove a student enrollment without deleting student accounts or records",
)
def delete_student_enrollment(
    class_id: uuid.UUID,
    student_id: uuid.UUID,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> Response:
    try:
        remove_student_enrollment(db, faculty, class_id, student_id)
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/dashboard",
    response_model=FacultyDashboardResponse,
    summary="Persistent Faculty Intelligence Dashboard for assigned classes",
)
def read_my_faculty_dashboard(
    class_id: Optional[uuid.UUID] = Query(default=None),
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyDashboardResponse:
    try:
        return get_faculty_dashboard(db, faculty, class_id=class_id)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/classes/{class_id}/students/{student_id}",
    response_model=FacultyStudentDetailResponse,
    summary="Learning summary for a student enrolled in an assigned class",
)
def read_enrolled_student_summary(
    class_id: uuid.UUID,
    student_id: uuid.UUID,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyStudentDetailResponse:
    try:
        return get_enrolled_student_detail(db, faculty, class_id, student_id)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/intervention-notes",
    response_model=list[FacultyInterventionNoteResponse],
    summary="List private intervention notes owned by the authenticated faculty member",
)
def read_my_intervention_notes(
    class_id: Optional[uuid.UUID] = Query(default=None),
    student_id: Optional[uuid.UUID] = Query(default=None),
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> list[FacultyInterventionNoteResponse]:
    try:
        return list_intervention_notes(db, faculty, class_id=class_id, student_id=student_id)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/intervention-notes",
    response_model=FacultyInterventionNoteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a private intervention note for an owned class or enrolled student",
)
def post_my_intervention_note(
    payload: CreateInterventionNoteRequest,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyInterventionNoteResponse:
    try:
        return create_intervention_note(db, faculty, payload)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.patch(
    "/intervention-notes/{note_id}",
    response_model=FacultyInterventionNoteResponse,
    summary="Update an owned intervention note or toggle follow-up completion",
)
def patch_my_intervention_note(
    note_id: uuid.UUID,
    payload: UpdateInterventionNoteRequest,
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyInterventionNoteResponse:
    try:
        return update_intervention_note(db, faculty, note_id, payload)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/cohort-trends",
    response_model=FacultyCohortTrendsResponse,
    summary="Longitudinal class progress trends strictly from submitted assessments",
)
def read_my_cohort_trends(
    class_id: Optional[uuid.UUID] = Query(default=None),
    faculty: User = Depends(require_faculty),
    db: Session = Depends(_get_faculty_db),
) -> FacultyCohortTrendsResponse:
    try:
        return get_faculty_cohort_trends(db, faculty, class_id=class_id)
    except FacultyServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
