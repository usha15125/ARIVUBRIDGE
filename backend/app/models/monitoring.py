"""Academic monitor activity, student learning goals, and faculty notes ORM models."""

import uuid
from datetime import date, datetime
from typing import Optional

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin, utc_now


class AcademicActivity(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Explicit learning event logged for the student Academic Monitor."""

    __tablename__ = "academic_activities"
    __table_args__ = (
        CheckConstraint(
            "activity_type IN ("
            "'assessment_completed', 'concept_reassessed', "
            "'practice_completed', 'goal_created', 'goal_completed'"
            ")",
            name="type_valid",
        ),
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
    concept_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("concepts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    assessment_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("assessment_sessions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    activity_type: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    source: Mapped[str] = mapped_column(String(32), nullable=False, default="assessment")
    is_correct: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        index=True,
    )


class LearningGoal(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Student-owned learning goal created inside the Academic Monitor."""

    __tablename__ = "learning_goals"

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
    concept_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("concepts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    target_date: Mapped[date] = mapped_column(Date, nullable=False)
    completed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )


class FacultyInterventionNote(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Faculty-recorded teaching intervention note for a class cohort."""

    __tablename__ = "faculty_intervention_notes"
    __table_args__ = (
        CheckConstraint(
            "action_type IN ("
            "'review_concept', 'recommend_practice', "
            "'plan_revision', 'intervention_completed'"
            ")",
            name="action_type_valid",
        ),
    )

    faculty_user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    class_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("faculty_classes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    concept_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("concepts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    student_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    action_type: Mapped[str] = mapped_column(String(40), nullable=False)
    note: Mapped[str] = mapped_column(Text, nullable=False)
    completed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
