"""Offline unit tests for SQLAlchemy config, SSL, health check, ORM models, and pgvector."""

from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from alembic.config import Config
from alembic.script import ScriptDirectory
from fastapi.testclient import TestClient
from pgvector.sqlalchemy import Vector
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from app.core.config import Settings
from app.core.database import (
    DatabaseHealthStatus,
    build_connect_args,
    describe_database_target,
    is_connection_ssl_active,
    reset_database_state,
)
from app.main import create_app
from app.models import Base, KnowledgeEmbedding
from app.schemas.common import DatabaseHealthResponse

BACKEND_DIR = Path(__file__).resolve().parents[1]


def test_database_url_normalization_and_secret_masking() -> None:
    settings = Settings(
        _env_file=None,
        database_url="postgres://user:super_secret_pw@aws-0-ap-south-1.pooler.supabase.com:5432/postgres",
    )
    normalized = settings.get_sqlalchemy_database_url()
    assert normalized is not None
    assert normalized.startswith("postgresql+psycopg://")
    assert "super_secret_pw" not in repr(settings)
    summary = describe_database_target(normalized)
    assert "super_secret_pw" not in summary
    assert "user" not in summary
    assert summary == "postgresql+psycopg://supabase_pooler:5432"


def test_placeholder_detection_flags_unreplaced_tokens() -> None:
    placeholder_settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://postgres:YOUR_PASSWORD@pooler:5432/postgres",
    )
    assert placeholder_settings.has_placeholder_database_url() is True

    valid_shape_settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://postgres.abcdef:realToken123@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require",
    )
    assert valid_shape_settings.has_placeholder_database_url() is False


def test_ssl_connect_args_enforced_by_default_and_preserves_explicit_url_mode() -> None:
    args_default = build_connect_args(
        "postgresql+psycopg://u:p@aws-0-ap-south-1.pooler.supabase.com:5432/postgres",
        ssl_mode="require",
        connect_timeout=12,
    )
    assert args_default == {"connect_timeout": 12, "sslmode": "require"}

    args_explicit = build_connect_args(
        "postgresql+psycopg://u:p@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=verify-full",
        ssl_mode="require",
        connect_timeout=8,
    )
    assert args_explicit == {"connect_timeout": 8}

    assert build_connect_args("sqlite+pysqlite:///:memory:") == {}


def test_database_health_endpoint_unconfigured_returns_503() -> None:
    reset_database_state()
    settings = Settings(_env_file=None, database_url=None)
    test_app = create_app(settings)
    client = TestClient(test_app)

    response = client.get("/api/v1/health/database")
    assert response.status_code == 503
    payload = DatabaseHealthResponse.model_validate(response.json())
    assert payload.status == "unconfigured"
    assert payload.connected is False
    assert payload.database_configured is False
    assert payload.error_code == "DB_NOT_CONFIGURED"


def test_database_health_endpoint_placeholder_returns_503_without_leaking_secret() -> None:
    settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://postgres:YOUR_SUPER_SECRET@pooler:5432/postgres",
    )
    test_app = create_app(settings)
    client = TestClient(test_app)

    response = client.get("/api/v1/health/database")
    assert response.status_code == 503
    payload = DatabaseHealthResponse.model_validate(response.json())
    assert payload.status == "error"
    assert payload.connected is False
    assert payload.error_code == "DB_PLACEHOLDER_URL"
    assert "YOUR_SUPER_SECRET" not in response.text


def test_database_health_endpoint_connected_returns_200() -> None:
    settings = Settings(
        _env_file=None,
        database_url="postgresql+psycopg://postgres.ref:tok@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require",
    )
    test_app = create_app(settings)
    client = TestClient(test_app)

    mocked = DatabaseHealthStatus(
        status="ok",
        connected=True,
        database_configured=True,
        ssl_mode="require",
        pgvector_installed=True,
        alembic_revision="0001_initial_schema",
        message="Database connection succeeded.",
    )
    with patch("app.api.v1.endpoints.health.check_database_health", return_value=mocked):
        response = client.get("/api/v1/health/database")

    assert response.status_code == 200
    payload = DatabaseHealthResponse.model_validate(response.json())
    assert payload.status == "ok"
    assert payload.connected is True
    assert payload.pgvector_installed is True
    assert payload.alembic_revision == "0001_initial_schema"


def test_orm_metadata_contains_expected_tables_and_pgvector_column() -> None:
    expected_tables = {
        "users",
        "student_profiles",
        "faculty_classes",
        "class_enrollments",
        "subjects",
        "topics",
        "concepts",
        "concept_prerequisites",
        "assessment_questions",
        "assessment_sessions",
        "assessment_evidence_records",
        "lgf_concept_snapshots",
        "mentor_conversations",
        "mentor_messages",
        "knowledge_embeddings",
        "academic_activities",
        "learning_goals",
        "faculty_intervention_notes",
    }
    assert expected_tables.issubset(set(Base.metadata.tables.keys()))

    embedding_col = KnowledgeEmbedding.__table__.c.embedding
    assert isinstance(embedding_col.type, Vector)
    assert embedding_col.nullable is True

    ddl = str(CreateTable(KnowledgeEmbedding.__table__).compile(dialect=postgresql.dialect()))
    assert "vector(" in ddl.lower()


def test_alembic_migration_script_registers_single_head() -> None:
    alembic_cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    script = ScriptDirectory.from_config(alembic_cfg)
    heads = script.get_heads()
    assert heads == ["0004_faculty_class_metadata"]


def test_all_identifiers_respect_postgresql_63_char_limit() -> None:
    offenders: list[tuple[str, str, int]] = []
    for table in Base.metadata.sorted_tables:
        if len(table.name) > 63:
            offenders.append(("table", table.name, len(table.name)))
        for col in table.columns:
            if len(col.name) > 63:
                offenders.append(("column", f"{table.name}.{col.name}", len(col.name)))
        for constraint in table.constraints:
            if constraint.name and len(constraint.name) > 63:
                offenders.append(("constraint", constraint.name, len(constraint.name)))
        for index in table.indexes:
            if index.name and len(index.name) > 63:
                offenders.append(("index", index.name, len(index.name)))
    assert offenders == [], f"Identifiers exceeding PostgreSQL 63-char limit: {offenders}"


def test_is_connection_ssl_active_reads_libpq_ssl_in_use() -> None:
    tls_conn = SimpleNamespace(
        connection=SimpleNamespace(
            driver_connection=SimpleNamespace(pgconn=SimpleNamespace(ssl_in_use=True))
        )
    )
    plain_conn = SimpleNamespace(
        connection=SimpleNamespace(
            driver_connection=SimpleNamespace(pgconn=SimpleNamespace(ssl_in_use=False))
        )
    )
    non_pg_conn = SimpleNamespace(connection=SimpleNamespace(driver_connection=object()))

    assert is_connection_ssl_active(tls_conn) is True  # type: ignore[arg-type]
    assert is_connection_ssl_active(plain_conn) is False  # type: ignore[arg-type]
    assert is_connection_ssl_active(non_pg_conn) is False  # type: ignore[arg-type]

