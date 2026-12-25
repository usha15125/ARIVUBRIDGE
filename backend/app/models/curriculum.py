"""Curriculum catalog and directed prerequisite knowledge graph models."""

from typing import Optional

from sqlalchemy import CheckConstraint, ForeignKey, Integer, JSON, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class Subject(TimestampMixin, Base):
    """Top-level academic subject (matches frontend IDs: statistics, computer_science, data_science)."""

    __tablename__ = "subjects"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    description_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    estimated_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=15)

    topics: Mapped[list["Topic"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
    )
    concepts: Mapped[list["Concept"]] = relationship(
        back_populates="subject",
        cascade="all, delete-orphan",
    )


class Topic(TimestampMixin, Base):
    """Subject topic grouping one or more assessable concepts."""

    __tablename__ = "topics"

    id: Mapped[str] = mapped_column(String(100), primary_key=True)
    subject_id: Mapped[str] = mapped_column(
        ForeignKey("subjects.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    description_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)

    subject: Mapped["Subject"] = relationship(back_populates="topics")
    concepts: Mapped[list["Concept"]] = relationship(
        back_populates="topic",
        cascade="all, delete-orphan",
    )


class Concept(TimestampMixin, Base):
    """Atomic concept tracked in Diagnostic Assessments, LGF, and the Knowledge Graph."""

    __tablename__ = "concepts"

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
    label_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    description_i18n: Mapped[Optional[dict[str, str]]] = mapped_column(JSON, nullable=True)

    subject: Mapped["Subject"] = relationship(back_populates="concepts")
    topic: Mapped["Topic"] = relationship(back_populates="concepts")
    prerequisite_edges: Mapped[list["ConceptPrerequisite"]] = relationship(
        back_populates="dependent_concept",
        foreign_keys="ConceptPrerequisite.dependent_concept_id",
        cascade="all, delete-orphan",
    )
    dependent_edges: Mapped[list["ConceptPrerequisite"]] = relationship(
        back_populates="prerequisite_concept",
        foreign_keys="ConceptPrerequisite.prerequisite_concept_id",
        cascade="all, delete-orphan",
    )


class ConceptPrerequisite(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Directed edge: prerequisite_concept -> dependent_concept."""

    __tablename__ = "concept_prerequisites"
    __table_args__ = (
        UniqueConstraint(
            "prerequisite_concept_id",
            "dependent_concept_id",
            name="uq_concept_prereqs_edge",
        ),
        CheckConstraint(
            "prerequisite_concept_id <> dependent_concept_id",
            name="no_self_loop",
        ),
    )

    prerequisite_concept_id: Mapped[str] = mapped_column(
        ForeignKey("concepts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    dependent_concept_id: Mapped[str] = mapped_column(
        ForeignKey("concepts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    rationale_i18n: Mapped[Optional[dict[str, str]]] = mapped_column(JSON, nullable=True)

    prerequisite_concept: Mapped["Concept"] = relationship(
        back_populates="dependent_edges",
        foreign_keys=[prerequisite_concept_id],
    )
    dependent_concept: Mapped["Concept"] = relationship(
        back_populates="prerequisite_edges",
        foreign_keys=[dependent_concept_id],
    )
