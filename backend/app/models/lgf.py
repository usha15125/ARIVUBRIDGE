"""Learning Gap Fingerprint (LGF) concept snapshot ORM model."""

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin, utc_now


class LgfConceptSnapshot(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Evidence-based Learning Gap Fingerprint snapshot per student and concept.

    Historical snapshots are preserved whenever new submitted assessment evidence
    arrives. Duplicate generation for the exact same evidence set is blocked by
    ``uq_lgf_student_concept_fp`` on ``(student_id, concept_id, evidence_fingerprint)``.
    """

    __tablename__ = "lgf_concept_snapshots"
    __table_args__ = (
        UniqueConstraint(
            "student_id",
            "concept_id",
            "evidence_fingerprint",
            name="uq_lgf_student_concept_fp",
        ),
        CheckConstraint(
            "status IN ('strong_evidence', 'developing', 'needs_more_practice', 'not_assessed')",
            name="status_valid",
        ),
        CheckConstraint(
            "confidence IN ('none', 'low', 'moderate', 'higher')",
            name="confidence_valid",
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
    source_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("assessment_sessions.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    is_current: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        index=True,
    )
    # SHA-256 hex digest of sorted assessment_evidence_records UUIDs for deduplication.
    evidence_fingerprint: Mapped[Optional[str]] = mapped_column(
        String(64),
        nullable=True,
        index=True,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="not_assessed")
    confidence: Mapped[str] = mapped_column(String(16), nullable=False, default="none")
    total_attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    correct_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    incorrect_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    # Null whenever evidence is insufficient so downstream UI never displays fabricated mastery.
    accuracy_percent: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    has_sufficient_evidence: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    last_assessed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    generated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )
