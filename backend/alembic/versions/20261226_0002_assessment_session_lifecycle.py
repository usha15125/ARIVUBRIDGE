"""Add assessment session lifecycle and question prerequisite columns (non-destructive).

Revision ID: 0002_assessment_lifecycle
Revises: 0001_initial_schema
Create Date: 2026-12-26
"""

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_assessment_lifecycle"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Extend assessment_questions and assessment_sessions without losing data."""
    op.add_column(
        "assessment_questions",
        sa.Column(
            "prerequisite_concept_ids",
            sa.JSON(),
            nullable=False,
            server_default="[]",
        ),
    )

    op.add_column(
        "assessment_sessions",
        sa.Column(
            "status",
            sa.String(length=24),
            nullable=False,
            server_default="submitted",
        ),
    )
    op.create_index(
        "ix_assessment_sessions_status",
        "assessment_sessions",
        ["status"],
        unique=False,
    )
    op.create_check_constraint(
        "status_valid",
        "assessment_sessions",
        "status IN ('in_progress', 'submitted')",
    )
    op.add_column(
        "assessment_sessions",
        sa.Column(
            "selected_topic_ids",
            sa.JSON(),
            nullable=False,
            server_default="[]",
        ),
    )
    op.add_column(
        "assessment_sessions",
        sa.Column(
            "question_ids",
            sa.JSON(),
            nullable=False,
            server_default="[]",
        ),
    )
    op.add_column(
        "assessment_sessions",
        sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.alter_column(
        "assessment_sessions",
        "completed_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=True,
    )


def downgrade() -> None:
    """Remove only the columns and constraints introduced by this revision."""
    op.alter_column(
        "assessment_sessions",
        "completed_at",
        existing_type=sa.DateTime(timezone=True),
        nullable=False,
    )
    op.drop_column("assessment_sessions", "submitted_at")
    op.drop_column("assessment_sessions", "question_ids")
    op.drop_column("assessment_sessions", "selected_topic_ids")
    op.drop_constraint(
        "ck_assessment_sessions_status_valid",
        "assessment_sessions",
        type_="check",
    )
    op.drop_index("ix_assessment_sessions_status", table_name="assessment_sessions")
    op.drop_column("assessment_sessions", "status")
    op.drop_column("assessment_questions", "prerequisite_concept_ids")
