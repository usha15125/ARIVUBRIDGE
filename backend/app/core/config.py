"""Application settings managed with Pydantic Settings."""

import json
from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal, Optional
from urllib.parse import urlsplit

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

EnvironmentType = Literal["development", "testing", "production"]
LogLevelType = Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]
SslModeType = Literal["disable", "allow", "prefer", "require", "verify-ca", "verify-full"]
AllowedJwtAlgorithm = Literal["ES256", "RS256", "EdDSA"]

BACKEND_ROOT = Path(__file__).resolve().parents[2]
ENV_FILE_PATH = BACKEND_ROOT / ".env"

_PLACEHOLDER_MARKERS = ("your_", "your-", "[password]", "<password>", "project_ref", "your-project")
_ALLOWED_ASYMMETRIC_ALGS = frozenset({"ES256", "RS256", "EdDSA"})


class Settings(BaseSettings):
    """Typed environment configuration for the ARIVUBRIDGE backend."""

    model_config = SettingsConfigDict(
        env_file=ENV_FILE_PATH,
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = Field(
        default="ARIVUBRIDGE API",
        description="Display name for the FastAPI application.",
    )
    app_version: str = Field(
        default="0.1.0",
        description="Semantic version of the backend API.",
    )
    environment: EnvironmentType = Field(
        default="development",
        description="Runtime environment (development, testing, production).",
    )
    api_v1_prefix: str = Field(
        default="/api/v1",
        description="URL prefix for version 1 API endpoints.",
    )
    backend_host: str = Field(
        default="127.0.0.1",
        description="Default host interface for local Uvicorn runs.",
    )
    backend_port: int = Field(
        default=8000,
        ge=1,
        le=65535,
        description="Default port for local Uvicorn runs.",
    )
    debug: bool = Field(
        default=True,
        description="Enable verbose debug details only in non-production environments.",
    )
    log_level: LogLevelType = Field(
        default="INFO",
        description="Standard Python logging level.",
    )
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        description=(
            "Explicitly allowed frontend origins for CORS. "
            "Wildcard '*' is disallowed when credentials are enabled."
        ),
    )

    # PostgreSQL / Supabase configuration (kept secret; never logged or exposed).
    database_url: Optional[SecretStr] = Field(
        default=None,
        description="PostgreSQL connection URL (e.g., Supabase Session Pooler URI).",
    )
    database_ssl_mode: SslModeType = Field(
        default="require",
        description="Default SSL mode enforced when the URL does not specify sslmode.",
    )
    database_connect_timeout: int = Field(
        default=10,
        ge=1,
        le=60,
        description="Connection timeout in seconds for PostgreSQL connections.",
    )
    database_pool_size: int = Field(
        default=5,
        ge=1,
        le=20,
        description="SQLAlchemy connection pool base size.",
    )
    database_max_overflow: int = Field(
        default=10,
        ge=0,
        le=50,
        description="Maximum overflow connections allowed above pool_size.",
    )
    database_pool_timeout: int = Field(
        default=30,
        ge=1,
        le=120,
        description="Seconds to wait for a connection from the pool before timing out.",
    )
    database_pool_recycle: int = Field(
        default=1800,
        ge=60,
        description="Recycle pooled connections after this many seconds.",
    )
    database_echo: bool = Field(
        default=False,
        description="Log SQL statements (keep False in production).",
    )
    pgvector_dimensions: int = Field(
        default=768,
        ge=1,
        le=4096,
        description="Reserved embedding vector dimensionality for future RAG/Gemini integration.",
    )

    # Supabase Auth / JWKS verification settings (no legacy shared secret hardcoded).
    supabase_url: Optional[str] = Field(
        default=None,
        description="Supabase project URL, e.g. https://<project-ref>.supabase.co.",
    )
    supabase_jwt_issuer: Optional[str] = Field(
        default=None,
        description="Expected JWT issuer claim (defaults to <SUPABASE_URL>/auth/v1).",
    )
    supabase_jwks_url: Optional[str] = Field(
        default=None,
        description="Supabase JWKS URL (defaults to <SUPABASE_URL>/auth/v1/.well-known/jwks.json).",
    )
    supabase_jwt_audience: str = Field(
        default="authenticated",
        description="Expected JWT audience claim for signed-in Supabase Auth users.",
    )
    supabase_jwt_algorithms: Annotated[list[AllowedJwtAlgorithm], NoDecode] = Field(
        default_factory=lambda: ["ES256", "RS256", "EdDSA"],
        description="Explicit asymmetric JWT signing algorithms permitted for JWKS verification.",
    )
    supabase_jwks_cache_ttl_seconds: int = Field(
        default=300,
        ge=30,
        le=3600,
        description="Cache lifetime for JWKS signing keys in seconds.",
    )
    supabase_jwks_timeout_seconds: int = Field(
        default=5,
        ge=1,
        le=30,
        description="HTTP timeout for fetching JWKS signing keys in seconds.",
    )
    supabase_service_role_key: Optional[SecretStr] = Field(
        default=None,
        description=(
            "Backend-only Supabase service-role/secret key used strictly by offline "
            "admin CLI scripts (never exposed to frontend, HTTP APIs, or logs)."
        ),
    )

    # Google Gemini AI provider settings (backend-only; NEVER exposed to frontend).
    gemini_api_key: Optional[SecretStr] = Field(
        default=None,
        description="Google Gemini API key read strictly on the backend from backend/.env.",
    )
    gemini_model: str = Field(
        default="gemini-3.5-flash-lite",
        description="Gemini model identifier used by the AI Faculty Mentor provider.",
    )
    gemini_timeout_seconds: float = Field(
        default=20.0,
        ge=1.0,
        le=60.0,
        description="Request timeout in seconds for Gemini API calls.",
    )
    gemini_max_output_tokens: int = Field(
        default=2048,
        ge=256,
        le=8192,
        description="Upper bound on generated tokens per mentor reply (2048+ recommended for Tamil/Hindi).",
    )

    @field_validator("cors_origins", "supabase_jwt_algorithms", mode="before")
    @classmethod
    def parse_comma_separated_list(cls, value: object) -> object:
        """Accept either a comma-separated string, JSON array string, or list."""
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return []
            if stripped.startswith("["):
                try:
                    parsed = json.loads(stripped)
                except json.JSONDecodeError as exc:
                    raise ValueError("Invalid JSON list format in environment variable.") from exc
                if not isinstance(parsed, list):
                    raise ValueError("Expected a JSON array or comma-separated string.")
                return [str(item).strip() for item in parsed if str(item).strip()]
            return [item.strip() for item in stripped.split(",") if item.strip()]
        return value

    @field_validator("cors_origins")
    @classmethod
    def disallow_wildcard_origin(cls, origins: list[str]) -> list[str]:
        """Prevent unsafe wildcard '*' CORS entries with credentialed requests."""
        if "*" in origins:
            raise ValueError(
                "Wildcard '*' is not permitted in cors_origins when credentials are enabled."
            )
        return origins

    @field_validator("supabase_jwt_algorithms")
    @classmethod
    def validate_asymmetric_algorithms(cls, algorithms: list[str]) -> list[str]:
        """Reject empty or non-asymmetric JWT algorithms (prevents 'none'/HS256 confusion)."""
        if not algorithms:
            raise ValueError("supabase_jwt_algorithms must contain at least one algorithm.")
        disallowed = [alg for alg in algorithms if alg not in _ALLOWED_ASYMMETRIC_ALGS]
        if disallowed:
            raise ValueError(
                f"Only asymmetric JWKS algorithms are permitted: {sorted(_ALLOWED_ASYMMETRIC_ALGS)}"
            )
        return algorithms

    @field_validator("supabase_url", "supabase_jwt_issuer", "supabase_jwks_url", mode="before")
    @classmethod
    def strip_optional_urls(cls, value: object) -> object:
        """Trim whitespace/trailing slashes and treat empty strings as None."""
        if isinstance(value, str):
            stripped = value.strip().rstrip("/")
            return stripped or None
        return value

    @field_validator("api_v1_prefix")
    @classmethod
    def normalize_api_prefix(cls, value: str) -> str:
        """Ensure the API prefix starts with '/' and has no trailing slash."""
        normalized = value.strip()
        if not normalized.startswith("/"):
            normalized = f"/{normalized}"
        return normalized.rstrip("/") or "/api/v1"

    def is_database_configured(self) -> bool:
        """Return True when a non-empty DATABASE_URL is configured."""
        return self.get_sqlalchemy_database_url() is not None

    def get_sqlalchemy_database_url(self) -> Optional[str]:
        """Return the DATABASE_URL normalized to use the psycopg 3 SQLAlchemy driver.

        Never log or return the output of this method in API responses.
        """
        if self.database_url is None:
            return None
        raw = self.database_url.get_secret_value().strip()
        if not raw:
            return None
        if raw.startswith("postgres://"):
            return "postgresql+psycopg://" + raw[len("postgres://") :]
        if raw.startswith("postgresql://"):
            return "postgresql+psycopg://" + raw[len("postgresql://") :]
        return raw

    def has_placeholder_database_url(self) -> bool:
        """Detect obvious unreplaced placeholder tokens without revealing the URL."""
        url = self.get_sqlalchemy_database_url()
        if not url:
            return False
        lowered = url.lower()
        return any(marker in lowered for marker in _PLACEHOLDER_MARKERS)

    def get_effective_ssl_mode(self) -> str:
        """Return the effective sslmode from the URL query string or default setting."""
        url = self.get_sqlalchemy_database_url()
        if not url:
            return self.database_ssl_mode
        parsed = urlsplit(url)
        for pair in parsed.query.split("&"):
            if pair.lower().startswith("sslmode="):
                mode = pair.split("=", 1)[1].strip().lower()
                if mode:
                    return mode
        return self.database_ssl_mode

    def _get_supabase_project_origin(self) -> Optional[str]:
        """Return the base Supabase project URL without a trailing Data API '/rest/v1' suffix.

        Users often copy the Data API URL (``https://<ref>.supabase.co/rest/v1``)
        from Dashboard -> Settings -> Data API instead of the base project URL.
        Stripping only ``/rest/v1`` ensures issuer and JWKS URLs always resolve to
        ``/auth/v1`` and ``/auth/v1/.well-known/jwks.json`` without changing the host.
        """
        if not self.supabase_url:
            return None
        parsed = urlsplit(self.supabase_url)
        path = parsed.path.rstrip("/")
        if path == "/rest/v1":
            return f"{parsed.scheme}://{parsed.netloc}"
        return self.supabase_url

    def get_supabase_jwt_issuer(self) -> Optional[str]:
        """Return the expected JWT issuer URL."""
        if self.supabase_jwt_issuer:
            return self.supabase_jwt_issuer
        base_url = self._get_supabase_project_origin()
        if base_url:
            return f"{base_url}/auth/v1"
        return None

    def get_supabase_jwks_url(self) -> Optional[str]:
        """Return the Supabase Auth JWKS endpoint URL."""
        if self.supabase_jwks_url:
            return self.supabase_jwks_url
        base_url = self._get_supabase_project_origin()
        if base_url:
            return f"{base_url}/auth/v1/.well-known/jwks.json"
        return None

    def has_placeholder_supabase_auth_config(self) -> bool:
        """Detect unreplaced placeholder values in Supabase Auth URL settings."""
        for candidate in (self.supabase_url, self.supabase_jwt_issuer, self.supabase_jwks_url):
            if candidate and any(marker in candidate.lower() for marker in _PLACEHOLDER_MARKERS):
                return True
        return False

    def is_supabase_auth_configured(self) -> bool:
        """Return True when both issuer and JWKS URL are configured with non-placeholders."""
        return (
            self.get_supabase_jwt_issuer() is not None
            and self.get_supabase_jwks_url() is not None
            and not self.has_placeholder_supabase_auth_config()
        )

    def get_supabase_service_role_key(self) -> Optional[str]:
        """Return the backend-only Supabase service-role key (never log or expose)."""
        if self.supabase_service_role_key is None:
            return None
        raw = self.supabase_service_role_key.get_secret_value().strip()
        return raw or None

    def has_supabase_service_role_key(self) -> bool:
        """Return True when a non-placeholder service-role key is set on the backend."""
        key = self.get_supabase_service_role_key()
        if not key:
            return False
        lowered = key.lower()
        return not any(marker in lowered for marker in _PLACEHOLDER_MARKERS)

    def get_gemini_api_key(self) -> Optional[str]:
        """Return the configured Gemini API key (backend-only; never log or expose)."""
        if self.gemini_api_key is None:
            return None
        raw = self.gemini_api_key.get_secret_value().strip()
        return raw or None

    def is_gemini_configured(self) -> bool:
        """Return True when GEMINI_API_KEY is non-empty and not a placeholder."""
        key = self.get_gemini_api_key()
        if not key:
            return False
        lowered = key.lower()
        return not any(marker in lowered for marker in _PLACEHOLDER_MARKERS)


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings loaded from environment variables."""
    return Settings()
