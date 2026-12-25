"""Reusable Pydantic v2 response schemas shared across API endpoints."""

from typing import Generic, Literal, Optional, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class HealthResponse(BaseModel):
    """Typed health-check response (does not claim external services are connected)."""

    status: Literal["ok"] = "ok"
    app_name: str
    app_version: str
    environment: str


class DatabaseHealthResponse(BaseModel):
    """Sanitized database connectivity status (never exposes credentials or URLs)."""

    status: Literal["ok", "unconfigured", "error"]
    connected: bool
    database_configured: bool
    ssl_mode: str
    pgvector_installed: Optional[bool] = None
    alembic_revision: Optional[str] = None
    message: str
    error_code: Optional[str] = None


class RootResponse(BaseModel):
    """Basic root endpoint metadata."""

    message: str
    app_name: str
    app_version: str
    environment: str
    api_prefix: str
    docs_url: str


class ErrorResponse(BaseModel):
    """Consistent error envelope returned across HTTP and unexpected failures."""

    status: Literal["error"] = "error"
    error_code: str
    message: str
    detail: Optional[str] = None


class SuccessResponse(BaseModel, Generic[T]):
    """Generic success wrapper reserved for upcoming API endpoints."""

    status: Literal["success"] = "success"
    message: str
    data: T


class PaginationMeta(BaseModel):
    """Pagination metadata schema reserved for future collection endpoints."""

    page: int = Field(ge=1)
    page_size: int = Field(ge=1, le=200)
    total_items: int = Field(ge=0)
    total_pages: int = Field(ge=0)
