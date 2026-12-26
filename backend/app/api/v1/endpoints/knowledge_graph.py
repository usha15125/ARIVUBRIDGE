"""Authenticated, student-specific Personalized Knowledge Graph endpoints."""

from collections.abc import Generator
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.dependencies.auth import require_student
from app.core.database import DatabaseNotConfiguredError, get_db
from app.models.user import User
from app.schemas.knowledge_graph import (
    ConceptPathwayResponse,
    KnowledgeGraphResponse,
)
from app.services.knowledge_graph_service import (
    KnowledgeGraphServiceError,
    get_concept_learning_pathway,
    get_student_knowledge_graph,
)

router = APIRouter(prefix="/knowledge-graph")


def _get_graph_db() -> Generator[Session, None, None]:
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
    response_model=KnowledgeGraphResponse,
    summary="Current student's personalized knowledge graph",
    description=(
        "Returns curated subjects, topics, concepts, prerequisite relationships, "
        "graph validation, and the authenticated student's own real LGF status."
    ),
)
def read_my_knowledge_graph(
    subject_id: Optional[str] = Query(default=None),
    topic_id: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None, max_length=120),
    student: User = Depends(require_student),
    db: Session = Depends(_get_graph_db),
) -> KnowledgeGraphResponse:
    try:
        return get_student_knowledge_graph(
            db,
            student,
            subject_id=subject_id,
            topic_id=topic_id,
            search=search,
        )
    except KnowledgeGraphServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.get(
    "/pathway/{concept_id}",
    response_model=ConceptPathwayResponse,
    summary="Personalized prerequisite-first learning pathway for a concept",
)
def read_concept_pathway(
    concept_id: str,
    student: User = Depends(require_student),
    db: Session = Depends(_get_graph_db),
) -> ConceptPathwayResponse:
    try:
        return get_concept_learning_pathway(db, student, concept_id)
    except KnowledgeGraphServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
