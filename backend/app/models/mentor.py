"""AI Faculty Mentor conversation and pgvector knowledge embedding models."""

import uuid
from typing import Any, Optional

from pgvector.sqlalchemy import Vector
from sqlalchemy import Boolean, CheckConstraint, ForeignKey, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.config import get_settings
from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin

DEFAULT_VECTOR_DIMENSIONS = get_settings().pgvector_dimensions


class MentorConversation(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Student-scoped AI Faculty Mentor conversation thread."""

    __tablename__ = "mentor_conversations"
    __table_args__ = (
        CheckConstraint(
            "preferred_language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )

    student_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("subjects.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    concept_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("concepts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    preferred_language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    learning_mode: Mapped[str] = mapped_column(String(48), nullable=False, default="explain_concept")
    title: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)

    messages: Mapped[list["MentorMessage"]] = relationship(
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="MentorMessage.created_at",
    )


class MentorMessage(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Individual message within an AI Faculty Mentor conversation."""

    __tablename__ = "mentor_messages"
    __table_args__ = (
        CheckConstraint(
            "sender_role IN ('student', 'mentor', 'system')",
            name="sender_role_valid",
        ),
        CheckConstraint(
            "language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )

    conversation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("mentor_conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    sender_role: Mapped[str] = mapped_column(String(16), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    is_demo_response: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    metadata_json: Mapped[Optional[dict[str, Any]]] = mapped_column(JSON, nullable=True)

    conversation: Mapped["MentorConversation"] = relationship(back_populates="messages")


class KnowledgeEmbedding(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """pgvector-backed storage for future curriculum/concept RAG embeddings.

    The ``embedding`` column is intentionally nullable so Phase 13 introduces
    vector schema support without generating fake embeddings before Gemini
    integration.
    """

    __tablename__ = "knowledge_embeddings"
    __table_args__ = (
        CheckConstraint(
            "language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )

    source_type: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    source_id: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    subject_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("subjects.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    concept_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("concepts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    content_text: Mapped[str] = mapped_column(Text, nullable=False)
    embedding_model: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    # Nullable by design: populated only by real embedding generation in a later phase.
    embedding: Mapped[Optional[list[float]]] = mapped_column(
        Vector(DEFAULT_VECTOR_DIMENSIONS),
        nullable=True,
    )
