"""Tests for FastAPI metadata, error handling, CORS, docs, and config validation."""

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings
from app.main import app, create_app
from app.schemas.common import ErrorResponse, PaginationMeta, SuccessResponse

client = TestClient(app)


def test_app_metadata_and_openapi_docs() -> None:
    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    schema = openapi.json()
    assert schema["info"]["title"] == "ARIVUBRIDGE API"
    assert "/health" in schema["paths"]
    assert "/api/v1/health" in schema["paths"]

    assert client.get("/docs").status_code == 200
    assert client.get("/redoc").status_code == 200


def test_invalid_endpoint_returns_consistent_error_envelope() -> None:
    response = client.get("/api/v1/does-not-exist")
    assert response.status_code == 404
    error = ErrorResponse.model_validate(response.json())
    assert error.status == "error"
    assert error.error_code == "HTTP_404"


def test_cors_allows_configured_vite_origin_and_blocks_unknown() -> None:
    allowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert allowed.status_code == 200
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert allowed.headers.get("access-control-allow-credentials") == "true"

    disallowed = client.options(
        "/api/v1/health",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-origin" not in disallowed.headers


def test_settings_parses_comma_separated_cors_and_prefix() -> None:
    settings = Settings(
        environment="testing",
        api_v1_prefix="api/v1/",
        cors_origins="http://localhost:5173, https://app.example.com",
    )
    assert settings.api_v1_prefix == "/api/v1"
    assert settings.cors_origins == [
        "http://localhost:5173",
        "https://app.example.com",
    ]


def test_settings_rejects_wildcard_cors_origin() -> None:
    with pytest.raises(ValidationError):
        Settings(cors_origins=["*"])


def test_production_unhandled_error_hides_internal_details() -> None:
    prod_settings = Settings(
        environment="production",
        debug=False,
        cors_origins=["https://arivubridge.example.com"],
    )
    prod_app = create_app(prod_settings)

    @prod_app.get("/_boom")
    def boom() -> None:
        raise RuntimeError("sensitive internal detail")

    prod_client = TestClient(prod_app, raise_server_exceptions=False)
    response = prod_client.get("/_boom")
    assert response.status_code == 500
    error = ErrorResponse.model_validate(response.json())
    assert error.error_code == "INTERNAL_SERVER_ERROR"
    assert error.detail is None
    assert "sensitive internal detail" not in response.text


def test_common_generic_and_pagination_schemas() -> None:
    wrapped = SuccessResponse[dict[str, str]](
        message="Sample ok",
        data={"key": "value"},
    )
    assert wrapped.status == "success"
    page = PaginationMeta(page=1, page_size=20, total_items=40, total_pages=2)
    assert page.total_pages == 2
