"""Diagnostic assessment question bank, session, and evidence record models."""

import uuid
from datetime import datetime
from typing import Any, Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin, utc_now


class AssessmentQuestion(TimestampMixin, Base):
    """Multilingual multiple-choice diagnostic question mapped to a concept."""

    __tablename__ = "assessment_questions"
    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('foundational', 'intermediate', 'applied')",
            name="difficulty_valid",
        ),
    )

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    topic_id: Mapped[str] = mapped_column(
        ForeignKey("topics.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    concept_id: Mapped[str] = mapped_column(
        ForeignKey("concepts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    difficulty: Mapped[str] = mapped_column(String(24), nullable=False, default="foundational")
    prompt_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    options_i18n: Mapped[list[dict[str, Any]]] = mapped_column(JSON, nullable=False)
    correct_option_id: Mapped[str] = mapped_column(String(16), nullable=False)
    explanation_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)


class AssessmentSession(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Completed diagnostic assessment session owned by a student."""

    __tablename__ = "assessment_sessions"

    student_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    total_questions: Mapped[int] = mapped_column(Integer, nullable=False)
    correct_count: Mapped[int] = mapped_column(Integer, nullable=False)
    incorrect_count: Mapped[int] = mapped_column(Integer, nullable=False)
    unanswered_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    score_percent: Mapped[float] = mapped_column(Float, nullable=False)
    is_provisional: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )

    evidence_records: Mapped[list["AssessmentEvidenceRecord"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
    )


class AssessmentEvidenceRecord(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Concept-level evidence item feeding the Learning Gap Fingerprint (LGF)."""

    __tablename__ = "assessment_evidence_records"
    __table_args__ = (
        CheckConstraint(
            "difficulty IN ('foundational', 'intermediate', 'applied')",
            name="difficulty_valid",
        ),
    )

    session_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("assessment_sessions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    student_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    topic_id: Mapped[str] = mapped_column(
        ForeignKey("topics.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    concept_id: Mapped[str] = mapped_column(
        ForeignKey("concepts.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    question_id: Mapped[str] = mapped_column(
        ForeignKey("assessment_questions.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    selected_option_id: Mapped[Optional[str]] = mapped_column(String(16), nullable=True)
    correct_option_id: Mapped[str] = mapped_column(String(16), nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    difficulty: Mapped[str] = mapped_column(String(24), nullable=False)
    answered_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )

    session: Mapped["AssessmentSession"] = relationship(back_populates="evidence_records")
