"""Add subject_id, academic_year, and semester metadata to faculty_classes.

Revision ID: 0004_faculty_class_metadata
Revises: 0003_lgf_snapshot_history
Create Date: 2026-12-26
"""

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0004_faculty_class_metadata"
down_revision: Union[str, Sequence[str], None] = "0003_lgf_snapshot_history"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Non-destructively add nullable class metadata columns to faculty_classes."""
    op.add_column(
        "faculty_classes",
        sa.Column("subject_id", sa.String(length=64), nullable=True),
    )
    op.create_foreign_key(
        "fk_faculty_classes_subject_id",
        "faculty_classes",
        "subjects",
        ["subject_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_index(
        "ix_faculty_classes_subject_id",
        "faculty_classes",
        ["subject_id"],
        unique=False,
    )
    op.add_column(
        "faculty_classes",
        sa.Column("academic_year", sa.String(length=32), nullable=True),
    )
    op.add_column(
        "faculty_classes",
        sa.Column("semester", sa.String(length=32), nullable=True),
    )


def downgrade() -> None:
    """Remove additive metadata columns from faculty_classes."""
    op.drop_column("faculty_classes", "semester")
    op.drop_column("faculty_classes", "academic_year")
    op.drop_index("ix_faculty_classes_subject_id", table_name="faculty_classes")
    op.drop_constraint(
        "fk_faculty_classes_subject_id",
        "faculty_classes",
        type_="foreignkey",
    )
    op.drop_column("faculty_classes", "subject_id")
