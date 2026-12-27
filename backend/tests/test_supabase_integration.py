"""Live Supabase PostgreSQL integration tests (read-only, non-destructive).

Run explicitly with:
    pytest -m integration -v

Automatically skips when DATABASE_URL is missing or still contains placeholders.
"""

from urllib.parse import urlsplit

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.config import get_settings
from app.core.database import (
    check_database_health,
    create_database_engine,
    is_connection_ssl_active,
)
from app.main import app

SECURE_SSL_MODES = {"require", "verify-ca", "verify-full"}
EXPECTED_MIGRATION_REVISION = "0005_fac_note_student_link"
EXPECTED_TABLES = {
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


def _require_real_database_url() -> None:
    settings = get_settings()
    if not settings.is_database_configured():
        pytest.skip("DATABASE_URL is not configured.")
    if settings.has_placeholder_database_url():
        pytest.skip(
            "DATABASE_URL still contains placeholder values; update backend/.env first."
        )


def _is_supabase_pooler_host(database_url: str) -> bool:
    host = (urlsplit(database_url).hostname or "").lower()
    return host.endswith(".pooler.supabase.com")


@pytest.mark.integration
def test_supabase_connectivity_and_ssl() -> None:
    """Verify genuine TLS/SSL encryption on the client-to-Supabase connection.

    Note on Supabase Session Pooler (Supavisor):
    - ``pgconn.ssl_in_use`` (libpq ``PQsslInUse``) verifies TLS on the actual
      client -> Supavisor network connection.
    - ``pg_stat_ssl`` reports the internal Supavisor -> PostgreSQL hop, which
      Supabase terminates internally without TLS. Therefore ``pg_stat_ssl`` is
      additionally asserted for direct (non-pooler) PostgreSQL connections.
    """
    _require_real_database_url()
    settings = get_settings()
    url = settings.get_sqlalchemy_database_url()
    assert url is not None

    engine = create_database_engine(settings)
    try:
        with engine.connect() as conn:
            assert conn.execute(text("SELECT 1")).scalar() == 1

            # Genuine client-side libpq TLS verification (works for direct and pooled hosts).
            assert is_connection_ssl_active(conn) is True

            driver_conn = conn.connection.driver_connection
            negotiated_sslmode = (driver_conn.info.get_parameters().get("sslmode") or "").lower()
            assert negotiated_sslmode in SECURE_SSL_MODES

            # For direct PostgreSQL connections (not behind a TLS-terminating pooler),
            # verify the PostgreSQL backend itself also reports SSL active.
            if not _is_supabase_pooler_host(url):
                server_ssl = conn.execute(
                    text("SELECT ssl FROM pg_stat_ssl WHERE pid = pg_backend_pid()")
                ).scalar()
                assert server_ssl is True
    finally:
        engine.dispose()


@pytest.mark.integration
def test_supabase_pgvector_extension_status() -> None:
    _require_real_database_url()
    status = check_database_health(get_settings())
    assert status.connected is True
    assert status.status == "ok"
    assert status.pgvector_installed is True


@pytest.mark.integration
def test_supabase_migration_and_schema_tables() -> None:
    _require_real_database_url()
    engine = create_database_engine(get_settings())
    try:
        with engine.connect() as conn:
            revision = conn.execute(
                text("SELECT version_num FROM public.alembic_version LIMIT 1")
            ).scalar()
            assert revision == EXPECTED_MIGRATION_REVISION

            tables = {
                row[0]
                for row in conn.execute(
                    text("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
                ).all()
            }
            assert EXPECTED_TABLES.issubset(tables)

            # Verify Phase 19 lgf_concept_snapshots columns, indexes, and constraints exist.
            lgf_columns = {
                row[0]
                for row in conn.execute(
                    text(
                        "SELECT column_name FROM information_schema.columns "
                        "WHERE table_schema = 'public' AND table_name = 'lgf_concept_snapshots'"
                    )
                ).all()
            }
            assert {
                "source_session_id",
                "is_current",
                "evidence_fingerprint",
                "generated_at",
            }.issubset(lgf_columns)

            lgf_indexes = {
                row[0]
                for row in conn.execute(
                    text(
                        "SELECT indexname FROM pg_indexes "
                        "WHERE schemaname = 'public' AND tablename = 'lgf_concept_snapshots'"
                    )
                ).all()
            }
            assert {
                "ix_lgf_concept_snapshots_source_session_id",
                "ix_lgf_concept_snapshots_is_current",
                "ix_lgf_concept_snapshots_evidence_fingerprint",
            }.issubset(lgf_indexes)

            lgf_constraints = {
                row[0]
                for row in conn.execute(
                    text(
                        "SELECT conname FROM pg_constraint c "
                        "JOIN pg_class t ON c.conrelid = t.oid "
                        "JOIN pg_namespace n ON n.oid = t.relnamespace "
                        "WHERE n.nspname = 'public' AND t.relname = 'lgf_concept_snapshots'"
                    )
                ).all()
            }
            assert "uq_lgf_student_concept_fp" in lgf_constraints
            assert "fk_lgf_concept_snapshots_source_session_id" in lgf_constraints
            assert "uq_lgf_student_concept" not in lgf_constraints
    finally:
        engine.dispose()


@pytest.mark.integration
def test_database_health_endpoint_live() -> None:
    _require_real_database_url()
    client = TestClient(app)
    response = client.get("/api/v1/health/database")
    assert response.status_code == 200
    body = response.json()
    assert body["connected"] is True
    assert body["status"] == "ok"
    assert body["pgvector_installed"] is True
    assert body["alembic_revision"] == EXPECTED_MIGRATION_REVISION


@pytest.mark.integration
def test_supabase_auth_jwks_endpoint_reachable_when_configured() -> None:
    """Verify the configured Supabase project's JWKS endpoint serves asymmetric keys."""
    settings = get_settings()
    if not settings.is_supabase_auth_configured():
        pytest.skip(
            "SUPABASE_URL is not configured in backend/.env yet; skipping live JWKS check."
        )
    jwks_url = settings.get_supabase_jwks_url()
    assert jwks_url is not None
    import httpx

    response = httpx.get(jwks_url, timeout=settings.supabase_jwks_timeout_seconds)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data.get("keys"), list)
    assert len(data["keys"]) >= 1
    assert all(k.get("kty") in {"EC", "RSA", "OKP"} for k in data["keys"])


@pytest.mark.integration
def test_auth_me_requires_authentication_live() -> None:
    """Protected auth and student profile endpoints must reject unauthenticated requests with HTTP 401."""
    client = TestClient(app)
    for path in (
        "/api/v1/auth/me",
        "/api/v1/auth/student-check",
        "/api/v1/auth/faculty-check",
        "/api/v1/students/me/profile",
        "/api/v1/students/me/profile/completion",
        "/api/v1/assessments/subjects",
        "/api/v1/assessments/subjects/statistics/topics",
        "/api/v1/assessments/questions",
        "/api/v1/assessments/sessions",
    ):
        resp = client.get(path)
        assert resp.status_code == 401
        assert resp.headers.get("www-authenticate") == "Bearer"
    assert client.put("/api/v1/students/me/profile", json={}).status_code == 401
    assert client.post("/api/v1/assessments/sessions", json={"subject_id": "statistics"}).status_code == 401
    assert client.get("/api/v1/lgf/me").status_code == 401
    assert client.get("/api/v1/lgf/concepts").status_code == 401
    assert client.get("/api/v1/lgf/prerequisites").status_code == 401
    assert client.get("/api/v1/lgf/history").status_code == 401
    assert client.post("/api/v1/lgf/refresh", json={}).status_code == 401
    assert client.get("/api/v1/knowledge-graph/me").status_code == 401
    assert client.get("/api/v1/knowledge-graph/pathway/stat_prob_complement").status_code == 401
    assert client.get("/api/v1/mentor/status").status_code == 401
    assert client.get("/api/v1/mentor/conversations").status_code == 401
    assert client.post("/api/v1/mentor/conversations", json={}).status_code == 401
    assert client.get("/api/v1/academic-monitor/me").status_code == 401
    assert client.get("/api/v1/academic-monitor/goals").status_code == 401
    assert client.post("/api/v1/academic-monitor/goals", json={}).status_code == 401
    assert client.get("/api/v1/learning-analytics/me").status_code == 401
    assert client.get("/api/v1/faculty/classes").status_code == 401
    assert client.get("/api/v1/faculty/dashboard").status_code == 401
    assert client.get("/api/v1/faculty/subjects").status_code == 401
    assert client.post("/api/v1/faculty/classes", json={}).status_code == 401
    assert client.get("/api/v1/faculty/intervention-notes").status_code == 401
    assert client.post("/api/v1/faculty/intervention-notes", json={}).status_code == 401
    assert client.get("/api/v1/faculty/cohort-trends").status_code == 401
