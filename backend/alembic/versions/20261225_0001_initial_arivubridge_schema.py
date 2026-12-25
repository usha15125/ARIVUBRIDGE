"""Initial ARIVUBRIDGE schema with pgvector support.

Revision ID: 0001_initial_schema
Revises: None
Create Date: 2026-12-25
"""

from collections.abc import Sequence
from typing import Union

import sqlalchemy as sa
from alembic import op
from pgvector.sqlalchemy import Vector

# revision identifiers, used by Alembic.
revision: str = "0001_initial_schema"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

VECTOR_DIMENSIONS = 768


def upgrade() -> None:
    """Create the pgvector extension and initial ARIVUBRIDGE tables (non-destructive)."""
    op.execute("CREATE EXTENSION IF NOT EXISTS vector")

    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("full_name", sa.String(length=160), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False, server_default="student"),
        sa.Column("password_hash", sa.String(length=255), nullable=True),
        sa.Column("institution", sa.String(length=200), nullable=True),
        sa.Column("preferred_language", sa.String(length=5), nullable=False, server_default="en"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_users"),
        sa.CheckConstraint("role IN ('student', 'faculty')", name="role_valid"),
        sa.CheckConstraint(
            "preferred_language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_index("ix_users_role", "users", ["role"], unique=False)

    op.create_table(
        "student_profiles",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("academic_year", sa.String(length=32), nullable=True),
        sa.Column("degree", sa.String(length=160), nullable=True),
        sa.Column("department", sa.String(length=160), nullable=True),
        sa.Column("semester", sa.String(length=32), nullable=True),
        sa.Column("subjects_of_interest", sa.JSON(), nullable=False),
        sa.Column("explanation_style", sa.String(length=24), nullable=False, server_default="simple"),
        sa.Column("learning_pace", sa.String(length=16), nullable=False, server_default="moderate"),
        sa.Column("accessibility_preferences", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_student_profiles"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE", name="fk_student_profiles_user_id"),
        sa.CheckConstraint(
            "explanation_style IN ('simple', 'detailed', 'example_based')",
            name="expl_style_valid",
        ),
        sa.CheckConstraint(
            "learning_pace IN ('gradual', 'moderate', 'fast')",
            name="pace_valid",
        ),
    )
    op.create_index("ix_student_profiles_user_id", "student_profiles", ["user_id"], unique=True)

    op.create_table(
        "faculty_classes",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("code", sa.String(length=64), nullable=False),
        sa.Column("name_i18n", sa.JSON(), nullable=False),
        sa.Column("programme_i18n", sa.JSON(), nullable=False),
        sa.Column("faculty_user_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_faculty_classes"),
        sa.ForeignKeyConstraint(["faculty_user_id"], ["users.id"], ondelete="SET NULL", name="fk_faculty_classes_faculty_user_id"),
    )
    op.create_index("ix_faculty_classes_code", "faculty_classes", ["code"], unique=True)
    op.create_index("ix_faculty_classes_faculty_user_id", "faculty_classes", ["faculty_user_id"], unique=False)

    op.create_table(
        "class_enrollments",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("class_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_class_enrollments"),
        sa.ForeignKeyConstraint(["class_id"], ["faculty_classes.id"], ondelete="CASCADE", name="fk_class_enrollments_class_id"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_class_enrollments_student_id"),
        sa.UniqueConstraint("class_id", "student_id", name="uq_class_enrollments_pair"),
    )
    op.create_index("ix_class_enrollments_class_id", "class_enrollments", ["class_id"], unique=False)
    op.create_index("ix_class_enrollments_student_id", "class_enrollments", ["student_id"], unique=False)

    op.create_table(
        "subjects",
        sa.Column("id", sa.String(length=64), nullable=False),
        sa.Column("title_i18n", sa.JSON(), nullable=False),
        sa.Column("description_i18n", sa.JSON(), nullable=False),
        sa.Column("estimated_minutes", sa.Integer(), nullable=False, server_default="15"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_subjects"),
    )

    op.create_table(
        "topics",
        sa.Column("id", sa.String(length=100), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("name_i18n", sa.JSON(), nullable=False),
        sa.Column("description_i18n", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_topics"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="CASCADE", name="fk_topics_subject_id"),
    )
    op.create_index("ix_topics_subject_id", "topics", ["subject_id"], unique=False)

    op.create_table(
        "concepts",
        sa.Column("id", sa.String(length=120), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("topic_id", sa.String(length=100), nullable=False),
        sa.Column("label_i18n", sa.JSON(), nullable=False),
        sa.Column("description_i18n", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_concepts"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="CASCADE", name="fk_concepts_subject_id"),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"], ondelete="CASCADE", name="fk_concepts_topic_id"),
    )
    op.create_index("ix_concepts_subject_id", "concepts", ["subject_id"], unique=False)
    op.create_index("ix_concepts_topic_id", "concepts", ["topic_id"], unique=False)

    op.create_table(
        "concept_prerequisites",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("prerequisite_concept_id", sa.String(length=120), nullable=False),
        sa.Column("dependent_concept_id", sa.String(length=120), nullable=False),
        sa.Column("rationale_i18n", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_concept_prerequisites"),
        sa.ForeignKeyConstraint(
            ["prerequisite_concept_id"],
            ["concepts.id"],
            ondelete="CASCADE",
            name="fk_concept_prerequisites_prerequisite_concept_id",
        ),
        sa.ForeignKeyConstraint(
            ["dependent_concept_id"],
            ["concepts.id"],
            ondelete="CASCADE",
            name="fk_concept_prerequisites_dependent_concept_id",
        ),
        sa.UniqueConstraint(
            "prerequisite_concept_id",
            "dependent_concept_id",
            name="uq_concept_prereqs_edge",
        ),
        sa.CheckConstraint(
            "prerequisite_concept_id <> dependent_concept_id",
            name="no_self_loop",
        ),
    )
    op.create_index(
        "ix_concept_prerequisites_prerequisite_concept_id",
        "concept_prerequisites",
        ["prerequisite_concept_id"],
        unique=False,
    )
    op.create_index(
        "ix_concept_prerequisites_dependent_concept_id",
        "concept_prerequisites",
        ["dependent_concept_id"],
        unique=False,
    )

    op.create_table(
        "assessment_questions",
        sa.Column("id", sa.String(length=120), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("topic_id", sa.String(length=100), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=False),
        sa.Column("difficulty", sa.String(length=24), nullable=False, server_default="foundational"),
        sa.Column("prompt_i18n", sa.JSON(), nullable=False),
        sa.Column("options_i18n", sa.JSON(), nullable=False),
        sa.Column("correct_option_id", sa.String(length=16), nullable=False),
        sa.Column("explanation_i18n", sa.JSON(), nullable=False),
        sa.Column("is_demo", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_assessment_questions"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="CASCADE", name="fk_assessment_questions_subject_id"),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"], ondelete="CASCADE", name="fk_assessment_questions_topic_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="CASCADE", name="fk_assessment_questions_concept_id"),
        sa.CheckConstraint(
            "difficulty IN ('foundational', 'intermediate', 'applied')",
            name="difficulty_valid",
        ),
    )
    op.create_index("ix_assessment_questions_subject_id", "assessment_questions", ["subject_id"], unique=False)
    op.create_index("ix_assessment_questions_topic_id", "assessment_questions", ["topic_id"], unique=False)
    op.create_index("ix_assessment_questions_concept_id", "assessment_questions", ["concept_id"], unique=False)

    op.create_table(
        "assessment_sessions",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("total_questions", sa.Integer(), nullable=False),
        sa.Column("correct_count", sa.Integer(), nullable=False),
        sa.Column("incorrect_count", sa.Integer(), nullable=False),
        sa.Column("unanswered_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("score_percent", sa.Float(), nullable=False),
        sa.Column("is_provisional", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_assessment_sessions"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_assessment_sessions_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_assessment_sessions_subject_id"),
    )
    op.create_index("ix_assessment_sessions_student_id", "assessment_sessions", ["student_id"], unique=False)
    op.create_index("ix_assessment_sessions_subject_id", "assessment_sessions", ["subject_id"], unique=False)

    op.create_table(
        "assessment_evidence_records",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("session_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("topic_id", sa.String(length=100), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=False),
        sa.Column("question_id", sa.String(length=120), nullable=False),
        sa.Column("selected_option_id", sa.String(length=16), nullable=True),
        sa.Column("correct_option_id", sa.String(length=16), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.Column("difficulty", sa.String(length=24), nullable=False),
        sa.Column("answered_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_assessment_evidence_records"),
        sa.ForeignKeyConstraint(["session_id"], ["assessment_sessions.id"], ondelete="CASCADE", name="fk_assessment_evidence_records_session_id"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_assessment_evidence_records_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_assessment_evidence_records_subject_id"),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"], ondelete="RESTRICT", name="fk_assessment_evidence_records_topic_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="RESTRICT", name="fk_assessment_evidence_records_concept_id"),
        sa.ForeignKeyConstraint(["question_id"], ["assessment_questions.id"], ondelete="RESTRICT", name="fk_assessment_evidence_records_question_id"),
        sa.CheckConstraint(
            "difficulty IN ('foundational', 'intermediate', 'applied')",
            name="difficulty_valid",
        ),
    )
    op.create_index("ix_assessment_evidence_records_session_id", "assessment_evidence_records", ["session_id"], unique=False)
    op.create_index("ix_assessment_evidence_records_student_id", "assessment_evidence_records", ["student_id"], unique=False)
    op.create_index("ix_assessment_evidence_records_subject_id", "assessment_evidence_records", ["subject_id"], unique=False)
    op.create_index("ix_assessment_evidence_records_topic_id", "assessment_evidence_records", ["topic_id"], unique=False)
    op.create_index("ix_assessment_evidence_records_concept_id", "assessment_evidence_records", ["concept_id"], unique=False)
    op.create_index("ix_assessment_evidence_records_question_id", "assessment_evidence_records", ["question_id"], unique=False)

    op.create_table(
        "lgf_concept_snapshots",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("topic_id", sa.String(length=100), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False, server_default="not_assessed"),
        sa.Column("confidence", sa.String(length=16), nullable=False, server_default="none"),
        sa.Column("total_attempts", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("correct_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("incorrect_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("accuracy_percent", sa.Float(), nullable=True),
        sa.Column("has_sufficient_evidence", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("last_assessed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_lgf_concept_snapshots"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_lgf_concept_snapshots_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_lgf_concept_snapshots_subject_id"),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"], ondelete="RESTRICT", name="fk_lgf_concept_snapshots_topic_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="RESTRICT", name="fk_lgf_concept_snapshots_concept_id"),
        sa.UniqueConstraint("student_id", "concept_id", name="uq_lgf_student_concept"),
        sa.CheckConstraint(
            "status IN ('strong_evidence', 'developing', 'needs_more_practice', 'not_assessed')",
            name="status_valid",
        ),
        sa.CheckConstraint(
            "confidence IN ('none', 'low', 'moderate', 'higher')",
            name="confidence_valid",
        ),
    )
    op.create_index("ix_lgf_concept_snapshots_student_id", "lgf_concept_snapshots", ["student_id"], unique=False)
    op.create_index("ix_lgf_concept_snapshots_subject_id", "lgf_concept_snapshots", ["subject_id"], unique=False)
    op.create_index("ix_lgf_concept_snapshots_topic_id", "lgf_concept_snapshots", ["topic_id"], unique=False)
    op.create_index("ix_lgf_concept_snapshots_concept_id", "lgf_concept_snapshots", ["concept_id"], unique=False)

    op.create_table(
        "mentor_conversations",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=True),
        sa.Column("concept_id", sa.String(length=120), nullable=True),
        sa.Column("preferred_language", sa.String(length=5), nullable=False, server_default="en"),
        sa.Column("learning_mode", sa.String(length=48), nullable=False, server_default="explain_concept"),
        sa.Column("title", sa.String(length=200), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_mentor_conversations"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_mentor_conversations_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="SET NULL", name="fk_mentor_conversations_subject_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="SET NULL", name="fk_mentor_conversations_concept_id"),
        sa.CheckConstraint(
            "preferred_language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )
    op.create_index("ix_mentor_conversations_student_id", "mentor_conversations", ["student_id"], unique=False)
    op.create_index("ix_mentor_conversations_subject_id", "mentor_conversations", ["subject_id"], unique=False)
    op.create_index("ix_mentor_conversations_concept_id", "mentor_conversations", ["concept_id"], unique=False)

    op.create_table(
        "mentor_messages",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("conversation_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("sender_role", sa.String(length=16), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("language", sa.String(length=5), nullable=False, server_default="en"),
        sa.Column("is_demo_response", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("metadata_json", sa.JSON(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_mentor_messages"),
        sa.ForeignKeyConstraint(["conversation_id"], ["mentor_conversations.id"], ondelete="CASCADE", name="fk_mentor_messages_conversation_id"),
        sa.CheckConstraint(
            "sender_role IN ('student', 'mentor', 'system')",
            name="sender_role_valid",
        ),
        sa.CheckConstraint(
            "language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )
    op.create_index("ix_mentor_messages_conversation_id", "mentor_messages", ["conversation_id"], unique=False)

    op.create_table(
        "knowledge_embeddings",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("source_type", sa.String(length=48), nullable=False),
        sa.Column("source_id", sa.String(length=160), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=True),
        sa.Column("concept_id", sa.String(length=120), nullable=True),
        sa.Column("language", sa.String(length=5), nullable=False, server_default="en"),
        sa.Column("content_text", sa.Text(), nullable=False),
        sa.Column("embedding_model", sa.String(length=120), nullable=True),
        # Nullable by design: no fake embeddings generated before Gemini integration.
        sa.Column("embedding", Vector(VECTOR_DIMENSIONS), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_knowledge_embeddings"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="SET NULL", name="fk_knowledge_embeddings_subject_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="SET NULL", name="fk_knowledge_embeddings_concept_id"),
        sa.CheckConstraint(
            "language IN ('en', 'ta', 'hi')",
            name="lang_valid",
        ),
    )
    op.create_index("ix_knowledge_embeddings_source_type", "knowledge_embeddings", ["source_type"], unique=False)
    op.create_index("ix_knowledge_embeddings_source_id", "knowledge_embeddings", ["source_id"], unique=False)
    op.create_index("ix_knowledge_embeddings_subject_id", "knowledge_embeddings", ["subject_id"], unique=False)
    op.create_index("ix_knowledge_embeddings_concept_id", "knowledge_embeddings", ["concept_id"], unique=False)

    op.create_table(
        "academic_activities",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=True),
        sa.Column("assessment_session_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.Column("activity_type", sa.String(length=48), nullable=False),
        sa.Column("source", sa.String(length=32), nullable=False, server_default="assessment"),
        sa.Column("is_correct", sa.Boolean(), nullable=True),
        sa.Column("occurred_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_academic_activities"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_academic_activities_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_academic_activities_subject_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="SET NULL", name="fk_academic_activities_concept_id"),
        sa.ForeignKeyConstraint(["assessment_session_id"], ["assessment_sessions.id"], ondelete="SET NULL", name="fk_academic_activities_assessment_session_id"),
        sa.CheckConstraint(
            "activity_type IN ("
            "'assessment_completed', 'concept_reassessed', "
            "'practice_completed', 'goal_created', 'goal_completed'"
            ")",
            name="type_valid",
        ),
    )
    op.create_index("ix_academic_activities_student_id", "academic_activities", ["student_id"], unique=False)
    op.create_index("ix_academic_activities_subject_id", "academic_activities", ["subject_id"], unique=False)
    op.create_index("ix_academic_activities_concept_id", "academic_activities", ["concept_id"], unique=False)
    op.create_index("ix_academic_activities_assessment_session_id", "academic_activities", ["assessment_session_id"], unique=False)
    op.create_index("ix_academic_activities_activity_type", "academic_activities", ["activity_type"], unique=False)
    op.create_index("ix_academic_activities_occurred_at", "academic_activities", ["occurred_at"], unique=False)

    op.create_table(
        "learning_goals",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("student_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("target_date", sa.Date(), nullable=False),
        sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_learning_goals"),
        sa.ForeignKeyConstraint(["student_id"], ["users.id"], ondelete="CASCADE", name="fk_learning_goals_student_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_learning_goals_subject_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="SET NULL", name="fk_learning_goals_concept_id"),
    )
    op.create_index("ix_learning_goals_student_id", "learning_goals", ["student_id"], unique=False)
    op.create_index("ix_learning_goals_subject_id", "learning_goals", ["subject_id"], unique=False)
    op.create_index("ix_learning_goals_concept_id", "learning_goals", ["concept_id"], unique=False)

    op.create_table(
        "faculty_intervention_notes",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("faculty_user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("class_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("subject_id", sa.String(length=64), nullable=False),
        sa.Column("concept_id", sa.String(length=120), nullable=True),
        sa.Column("action_type", sa.String(length=40), nullable=False),
        sa.Column("note", sa.Text(), nullable=False),
        sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint("id", name="pk_faculty_intervention_notes"),
        sa.ForeignKeyConstraint(["faculty_user_id"], ["users.id"], ondelete="CASCADE", name="fk_faculty_intervention_notes_faculty_user_id"),
        sa.ForeignKeyConstraint(["class_id"], ["faculty_classes.id"], ondelete="CASCADE", name="fk_faculty_intervention_notes_class_id"),
        sa.ForeignKeyConstraint(["subject_id"], ["subjects.id"], ondelete="RESTRICT", name="fk_faculty_intervention_notes_subject_id"),
        sa.ForeignKeyConstraint(["concept_id"], ["concepts.id"], ondelete="SET NULL", name="fk_faculty_intervention_notes_concept_id"),
        sa.CheckConstraint(
            "action_type IN ("
            "'review_concept', 'recommend_practice', "
            "'plan_revision', 'intervention_completed'"
            ")",
            name="action_type_valid",
        ),
    )
    op.create_index("ix_faculty_intervention_notes_faculty_user_id", "faculty_intervention_notes", ["faculty_user_id"], unique=False)
    op.create_index("ix_faculty_intervention_notes_class_id", "faculty_intervention_notes", ["class_id"], unique=False)
    op.create_index("ix_faculty_intervention_notes_subject_id", "faculty_intervention_notes", ["subject_id"], unique=False)
    op.create_index("ix_faculty_intervention_notes_concept_id", "faculty_intervention_notes", ["concept_id"], unique=False)


def downgrade() -> None:
    """Drop only the tables introduced by this revision (never drops the vector extension)."""
    op.drop_table("faculty_intervention_notes")
    op.drop_table("learning_goals")
    op.drop_table("academic_activities")
    op.drop_table("knowledge_embeddings")
    op.drop_table("mentor_messages")
    op.drop_table("mentor_conversations")
    op.drop_table("lgf_concept_snapshots")
    op.drop_table("assessment_evidence_records")
    op.drop_table("assessment_sessions")
    op.drop_table("assessment_questions")
    op.drop_table("concept_prerequisites")
    op.drop_table("concepts")
    op.drop_table("topics")
    op.drop_table("subjects")
    op.drop_table("class_enrollments")
    op.drop_table("faculty_classes")
    op.drop_table("student_profiles")
    op.drop_table("users")
