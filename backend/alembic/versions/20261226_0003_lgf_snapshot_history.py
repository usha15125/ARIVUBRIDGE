"""Enable historical snapshots and deduplication on lgf_concept_snapshots.

Revision ID: 0003_lgf_snapshot_history
Revises: 0002_assessment_lifecycle
Create Date: 2026-12-26
"""

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op

revision: str = "0003_lgf_snapshot_history"
down_revision: Union[str, Sequence[str], None] = "0002_assessment_lifecycle"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Extend lgf_concept_snapshots non-destructively for snapshot history."""
    op.add_column(
        "lgf_concept_snapshots",
        sa.Column("source_session_id", sa.Uuid(), nullable=True),
    )
    op.create_foreign_key(
        "fk_lgf_concept_snapshots_source_session_id",
        "lgf_concept_snapshots",
        "assessment_sessions",
        ["source_session_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_index(
        "ix_lgf_concept_snapshots_source_session_id",
        "lgf_concept_snapshots",
        ["source_session_id"],
        unique=False,
    )

    op.add_column(
        "lgf_concept_snapshots",
        sa.Column(
            "is_current",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
    )
    op.create_index(
        "ix_lgf_concept_snapshots_is_current",
        "lgf_concept_snapshots",
        ["is_current"],
        unique=False,
    )

    op.add_column(
        "lgf_concept_snapshots",
        sa.Column("evidence_fingerprint", sa.String(length=64), nullable=True),
    )
    op.create_index(
        "ix_lgf_concept_snapshots_evidence_fingerprint",
        "lgf_concept_snapshots",
        ["evidence_fingerprint"],
        unique=False,
    )

    op.add_column(
        "lgf_concept_snapshots",
        sa.Column(
            "generated_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
    )

    op.drop_constraint(
        "uq_lgf_student_concept",
        "lgf_concept_snapshots",
        type_="unique",
    )
    op.create_unique_constraint(
        "uq_lgf_student_concept_fp",
        "lgf_concept_snapshots",
        ["student_id", "concept_id", "evidence_fingerprint"],
    )


def downgrade() -> None:
    """Restore original single-snapshot constraint structure (non-destructive if unique)."""
    op.drop_constraint(
        "uq_lgf_student_concept_fp",
        "lgf_concept_snapshots",
        type_="unique",
    )
    op.create_unique_constraint(
        "uq_lgf_student_concept",
        "lgf_concept_snapshots",
        ["student_id", "concept_id"],
    )
    op.drop_column("lgf_concept_snapshots", "generated_at")
    op.drop_index(
        "ix_lgf_concept_snapshots_evidence_fingerprint",
        table_name="lgf_concept_snapshots",
    )
    op.drop_column("lgf_concept_snapshots", "evidence_fingerprint")
    op.drop_index(
        "ix_lgf_concept_snapshots_is_current",
        table_name="lgf_concept_snapshots",
    )
    op.drop_column("lgf_concept_snapshots", "is_current")
    op.drop_index(
        "ix_lgf_concept_snapshots_source_session_id",
        table_name="lgf_concept_snapshots",
    )
    op.drop_constraint(
        "fk_lgf_concept_snapshots_source_session_id",
        "lgf_concept_snapshots",
        type_="foreignkey",
    )
    op.drop_column("lgf_concept_snapshots", "source_session_id")
