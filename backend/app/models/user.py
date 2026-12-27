"""User, student profile, and faculty class ORM models."""

import uuid
from typing import Any, Optional

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, JSON, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.mixins import TimestampMixin, UUIDPrimaryKeyMixin


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Account record prepared for future authenticated student and faculty access."""

    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("role IN ('student', 'faculty')", name="role_valid"),
        CheckConstraint(
            "preferred_language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )

    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(160), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, default="student", index=True)
    # Nullable until Phase 14+ authentication is implemented; never store plaintext passwords.
    password_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    institution: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(5), nullable=False, default="en")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    student_profile: Mapped[Optional["StudentProfile"]] = relationship(
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    faculty_classes: Mapped[list["FacultyClass"]] = relationship(
        back_populates="faculty_user",
        foreign_keys="FacultyClass.faculty_user_id",
    )
    enrollments: Mapped[list["ClassEnrollment"]] = relationship(
        back_populates="student",
        foreign_keys="ClassEnrollment.student_id",
        cascade="all, delete-orphan",
    )


class StudentProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Extended academic and learning-preference profile for students."""

    __tablename__ = "student_profiles"
    __table_args__ = (
        CheckConstraint(
            "explanation_style IN ('simple', 'detailed', 'example_based')",
            name="expl_style_valid",
        ),
        CheckConstraint(
            "learning_pace IN ('gradual', 'moderate', 'fast')",
            name="pace_valid",
        ),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    academic_year: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    degree: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    department: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    semester: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    subjects_of_interest: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    explanation_style: Mapped[str] = mapped_column(String(24), nullable=False, default="simple")
    learning_pace: Mapped[str] = mapped_column(String(16), nullable=False, default="moderate")
    accessibility_preferences: Mapped[dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
        default=dict,
    )

    user: Mapped["User"] = relationship(back_populates="student_profile")


class FacultyClass(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Class cohort managed by faculty members."""

    __tablename__ = "faculty_classes"

    code: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    name_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    programme_i18n: Mapped[dict[str, str]] = mapped_column(JSON, nullable=False)
    subject_id: Mapped[Optional[str]] = mapped_column(
        ForeignKey("subjects.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    academic_year: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    semester: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    faculty_user_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    faculty_user: Mapped[Optional["User"]] = relationship(
        back_populates="faculty_classes",
        foreign_keys=[faculty_user_id],
    )
    enrollments: Mapped[list["ClassEnrollment"]] = relationship(
        back_populates="faculty_class",
        cascade="all, delete-orphan",
    )


class ClassEnrollment(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Many-to-many join between faculty classes and enrolled students."""

    __tablename__ = "class_enrollments"
    __table_args__ = (
        UniqueConstraint("class_id", "student_id", name="uq_class_enrollments_pair"),
    )

    class_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("faculty_classes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    student_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    faculty_class: Mapped["FacultyClass"] = relationship(back_populates="enrollments")
    student: Mapped["User"] = relationship(
        back_populates="enrollments",
        foreign_keys=[student_id],
    )
