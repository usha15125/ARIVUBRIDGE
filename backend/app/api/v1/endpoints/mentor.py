"""Authenticated, student-owned AI Faculty Mentor endpoints."""

import uuid
from collections.abc import Generator

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import get_current_user, require_student
from app.core.config import Settings, get_settings
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.mentor import (
    CreateConversationRequest,
    MentorConversationDetailResponse,
    MentorConversationSummaryResponse,
    MentorStatusResponse,
    SendMentorMessageRequest,
    SendMentorMessageResponse,
)
from app.services.ai_provider import AIProvider, GeminiAIProvider
from app.services.mentor_service import (
    MentorServiceError,
    create_student_conversation,
    delete_student_conversation,
    get_mentor_status,
    get_student_conversation,
    list_student_conversations,
    send_mentor_message,
)

router = APIRouter(prefix="/mentor")


def _get_mentor_db() -> Generator[Session, None, None]:
    """Return HTTP 503 cleanly when the database is not configured."""
    try:
        yield from get_db()
    except DatabaseNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc


def get_ai_provider(
    settings: Settings = Depends(get_settings),
) -> AIProvider:
    """Return the configured backend-only AI provider (injectable/mockable in tests)."""
    return GeminiAIProvider(settings=settings)


@router.get(
    "/status",
    response_model=MentorStatusResponse,
    summary="AI provider availability status",
    description="Returns whether the backend Gemini provider is configured without exposing keys.",
)
def read_mentor_status(
    _user: User = Depends(get_current_user),
    provider: AIProvider = Depends(get_ai_provider),
) -> MentorStatusResponse:
    return get_mentor_status(provider)


@router.get(
    "/conversations",
    response_model=list[MentorConversationSummaryResponse],
    summary="List authenticated student's mentor conversations",
)
def read_my_conversations(
    student: User = Depends(require_student),
    db: Session = Depends(_get_mentor_db),
) -> list[MentorConversationSummaryResponse]:
    try:
        return list_student_conversations(db, student)
    except MentorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/conversations",
    response_model=MentorConversationDetailResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new student-owned mentor conversation",
)
def create_conversation(
    payload: CreateConversationRequest,
    student: User = Depends(require_student),
    db: Session = Depends(_get_mentor_db),
) -> MentorConversationDetailResponse:
    try:
        return create_student_conversation(db, student, payload)
    except MentorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/conversations/{conversation_id}",
    response_model=MentorConversationDetailResponse,
    summary="Retrieve a student-owned mentor conversation and message history",
)
def read_conversation_detail(
    conversation_id: uuid.UUID,
    student: User = Depends(require_student),
    db: Session = Depends(_get_mentor_db),
) -> MentorConversationDetailResponse:
    try:
        return get_student_conversation(db, student, conversation_id)
    except MentorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.delete(
    "/conversations/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a student-owned mentor conversation",
)
def delete_conversation(
    conversation_id: uuid.UUID,
    student: User = Depends(require_student),
    db: Session = Depends(_get_mentor_db),
) -> Response:
    try:
        delete_student_conversation(db, student, conversation_id)
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except MentorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=SendMentorMessageResponse,
    summary="Send a student message and receive a grounded AI Mentor reply",
)
def post_mentor_message(
    conversation_id: uuid.UUID,
    payload: SendMentorMessageRequest,
    student: User = Depends(require_student),
    db: Session = Depends(_get_mentor_db),
    settings: Settings = Depends(get_settings),
    provider: AIProvider = Depends(get_ai_provider),
) -> SendMentorMessageResponse:
    try:
        return send_mentor_message(
            db,
            student,
            conversation_id,
            payload,
            settings=settings,
            provider=provider,
        )
    except MentorServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
