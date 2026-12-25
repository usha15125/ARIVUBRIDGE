"""Health-check endpoints for ARIVUBRIDGE API."""

from fastapi import APIRouter, Depends, Response, status

from app.core.config import Settings, get_settings
from app.core.database import check_database_health
from app.schemas.common import DatabaseHealthResponse, HealthResponse

router = APIRouter()


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Service health check",
    description=(
        "Returns basic runtime status and metadata for the FastAPI backend. "
        "Does not check or claim connectivity to PostgreSQL or external AI services."
    ),
)
def read_health(settings: Settings = Depends(get_settings)) -> HealthResponse:
    """Return structured health information without exposing secrets."""
    return HealthResponse(
        status="ok",
        app_name=settings.app_name,
        app_version=settings.app_version,
        environment=settings.environment,
    )


@router.get(
    "/health/database",
    response_model=DatabaseHealthResponse,
    responses={
        status.HTTP_503_SERVICE_UNAVAILABLE: {
            "model": DatabaseHealthResponse,
            "description": "Database is unconfigured or unreachable.",
        }
    },
    summary="Database connectivity health check",
    description=(
        "Executes a lightweight read-only connectivity probe against PostgreSQL, "
        "checks whether pgvector is installed, and reports the current Alembic revision. "
        "Never exposes credentials, hostnames, or raw connection strings."
    ),
)
def read_database_health(
    response: Response,
    settings: Settings = Depends(get_settings),
) -> DatabaseHealthResponse:
    """Check PostgreSQL connectivity using Pydantic Settings and SSL configuration."""
    result = check_database_health(settings)
    if not result.connected:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return DatabaseHealthResponse(
        status=result.status,
        connected=result.connected,
        database_configured=result.database_configured,
        ssl_mode=result.ssl_mode,
        pgvector_installed=result.pgvector_installed,
        alembic_revision=result.alembic_revision,
        message=result.message,
        error_code=result.error_code,
    )
