"""Add optional student_id link to faculty_intervention_notes.

Revision ID: 0005_fac_note_student_link
Revises: 0004_faculty_class_metadata
Create Date: 2026-12-27
"""

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0005_fac_note_student_link"
down_revision: Union[str, Sequence[str], None] = "0004_faculty_class_metadata"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Non-destructively add nullable student_id FK to faculty_intervention_notes."""
    op.add_column(
        "faculty_intervention_notes",
        sa.Column("student_id", sa.Uuid(), nullable=True),
    )
    op.create_foreign_key(
        "fk_fac_notes_student_id",
        "faculty_intervention_notes",
        "users",
        ["student_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_index(
        "ix_fac_notes_student_id",
        "faculty_intervention_notes",
        ["student_id"],
        unique=False,
    )


def downgrade() -> None:
    """Remove additive student_id column from faculty_intervention_notes."""
    op.drop_index("ix_fac_notes_student_id", table_name="faculty_intervention_notes")
    op.drop_constraint(
        "fk_fac_notes_student_id",
        "faculty_intervention_notes",
        type_="foreignkey",
    )
    op.drop_column("faculty_intervention_notes", "student_id")
