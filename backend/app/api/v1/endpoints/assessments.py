"""Authenticated diagnostic assessment endpoints."""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import get_current_user, require_student
from app.core.database import get_db
from app.models.user import User
from app.schemas.assessment import (
    AssessmentHistoryItemResponse,
    AssessmentQuestionPublicResponse,
    AssessmentSessionCreateResponse,
    AssessmentSessionResultsResponse,
    AssessmentSubjectResponse,
    AssessmentTopicResponse,
    CreateAssessmentSessionRequest,
    SubmitAssessmentAnswersRequest,
)
from app.services.assessment_service import (
    AssessmentServiceError,
    create_assessment_session,
    get_session_results,
    list_public_questions,
    list_student_sessions,
    list_subjects,
    list_topics_for_subject,
    submit_assessment_session,
)

router = APIRouter(prefix="/assessments")


@router.get(
    "/subjects",
    response_model=list[AssessmentSubjectResponse],
    summary="List diagnostic assessment subjects",
)
def read_subjects(
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssessmentSubjectResponse]:
    try:
        return list_subjects(db)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/subjects/{subject_id}/topics",
    response_model=list[AssessmentTopicResponse],
    summary="List topics for a subject",
)
def read_subject_topics(
    subject_id: str,
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssessmentTopicResponse]:
    try:
        return list_topics_for_subject(db, subject_id)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/questions",
    response_model=list[AssessmentQuestionPublicResponse],
    summary="List diagnostic questions (no answer keys)",
    description="Returns multilingual questions without correct answers or explanations.",
)
def read_questions(
    subject_id: Optional[str] = Query(default=None),
    topic_ids: Optional[str] = Query(
        default=None,
        description="Optional comma-separated list of topic IDs.",
    ),
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssessmentQuestionPublicResponse]:
    parsed_topics = (
        [t.strip() for t in topic_ids.split(",") if t.strip()]
        if topic_ids
        else None
    )
    try:
        return list_public_questions(db, subject_id=subject_id, topic_ids=parsed_topics)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/sessions",
    response_model=AssessmentSessionCreateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a student diagnostic assessment session",
)
def start_session(
    payload: CreateAssessmentSessionRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> AssessmentSessionCreateResponse:
    try:
        return create_assessment_session(db, current_user, payload)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/sessions/{session_id}/submit",
    response_model=AssessmentSessionResultsResponse,
    summary="Submit answers for server-side scoring and evidence persistence",
)
def submit_session(
    session_id: uuid.UUID,
    payload: SubmitAssessmentAnswersRequest,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> AssessmentSessionResultsResponse:
    try:
        return submit_assessment_session(db, current_user, session_id, payload)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/sessions",
    response_model=list[AssessmentHistoryItemResponse],
    summary="List authenticated student assessment history",
)
def read_student_sessions(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> list[AssessmentHistoryItemResponse]:
    try:
        return list_student_sessions(db, current_user)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/sessions/{session_id}/results",
    response_model=AssessmentSessionResultsResponse,
    summary="Retrieve submitted results and explanations for an owned session",
)
def read_session_results(
    session_id: uuid.UUID,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> AssessmentSessionResultsResponse:
    try:
        return get_session_results(db, current_user, session_id)
    except AssessmentServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
