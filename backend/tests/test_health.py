"""Tests for root and health endpoints."""

from fastapi.testclient import TestClient

from app.main import app
from app.schemas.common import HealthResponse, RootResponse

client = TestClient(app)


def test_root_endpoint_returns_valid_schema() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = RootResponse.model_validate(response.json())
    assert payload.api_prefix == "/api/v1"
    assert payload.docs_url == "/docs"
    assert "running" in payload.message.lower()


def test_top_level_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = HealthResponse.model_validate(response.json())
    assert payload.status == "ok"
    assert payload.app_name
    assert payload.app_version
    assert payload.environment in {"development", "testing", "production"}


def test_versioned_health_endpoint_matches_top_level() -> None:
    top_level = client.get("/health")
    versioned = client.get("/api/v1/health")
    assert top_level.status_code == 200
    assert versioned.status_code == 200
    assert HealthResponse.model_validate(versioned.json()) == HealthResponse.model_validate(
        top_level.json()
    )
