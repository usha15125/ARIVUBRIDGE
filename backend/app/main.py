"""FastAPI application entry point for ARIVUBRIDGE."""

import logging

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.v1.endpoints.health import read_health
from app.api.v1.router import api_router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging
from app.schemas.common import ErrorResponse, HealthResponse, RootResponse

logger = logging.getLogger(__name__)


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Create and configure a FastAPI application instance."""
    settings = settings_override or get_settings()
    configure_logging(settings.log_level)

    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Backend API foundation for ARIVUBRIDGE — Beyond Answers: "
            "An AI That Understands Every Learner (Team Epistara, GHCI 2027, PS2)."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    if settings_override is not None:
        application.dependency_overrides[get_settings] = lambda: settings_override

    # Restrict CORS explicitly to configured origins; never wildcard with credentials.
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "Accept", "Accept-Language"],
    )

    @application.exception_handler(StarletteHTTPException)
    async def http_exception_handler(
        _request: Request, exc: StarletteHTTPException
    ) -> JSONResponse:
        error_payload = ErrorResponse(
            error_code=f"HTTP_{exc.status_code}",
            message=str(exc.detail) if exc.detail else "Request failed.",
        )
        return JSONResponse(
            status_code=exc.status_code,
            content=error_payload.model_dump(),
            headers=exc.headers,
        )

    @application.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        detail = (
            str(exc.errors())
            if settings.debug and settings.environment != "production"
            else None
        )
        error_payload = ErrorResponse(
            error_code="VALIDATION_ERROR",
            message="Request validation failed.",
            detail=detail,
        )
        return JSONResponse(
            status_code=422,
            content=error_payload.model_dump(),
        )

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        logger.exception("Unhandled error while handling %s %s", request.method, request.url.path)
        detail = (
            str(exc)
            if settings.debug and settings.environment == "development"
            else None
        )
        error_payload = ErrorResponse(
            error_code="INTERNAL_SERVER_ERROR",
            message="An unexpected server error occurred.",
            detail=detail,
        )
        return JSONResponse(
            status_code=500,
            content=error_payload.model_dump(),
        )

    @application.get(
        "/",
        response_model=RootResponse,
        tags=["Root"],
        summary="Backend welcome information",
        description="Returns basic metadata confirming that the ARIVUBRIDGE backend is running.",
    )
    def read_root(
        active_settings: Settings = Depends(get_settings),
    ) -> RootResponse:
        return RootResponse(
            message="ARIVUBRIDGE backend foundation is running.",
            app_name=active_settings.app_name,
            app_version=active_settings.app_version,
            environment=active_settings.environment,
            api_prefix=active_settings.api_v1_prefix,
            docs_url="/docs",
        )

    @application.get(
        "/health",
        response_model=HealthResponse,
        tags=["Health"],
        summary="Top-level service health check",
        description="Returns basic runtime status and metadata without external service checks.",
    )
    def read_top_level_health(
        active_settings: Settings = Depends(get_settings),
    ) -> HealthResponse:
        return read_health(active_settings)

    application.include_router(api_router, prefix=settings.api_v1_prefix)
    logger.info(
        "Initialised %s v%s (env=%s, prefix=%s)",
        settings.app_name,
        settings.app_version,
        settings.environment,
        settings.api_v1_prefix,
    )
    return application


app = create_app()
