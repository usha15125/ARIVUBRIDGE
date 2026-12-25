"""SQLAlchemy 2.x engine, SSL connectivity, session management, and health checks."""

import logging
from collections.abc import Generator
from dataclasses import dataclass
from typing import Literal, Optional
from urllib.parse import parse_qs, urlsplit

from sqlalchemy import Connection, Engine, MetaData, create_engine, text
from sqlalchemy.exc import OperationalError, SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)

# Short, deterministic constraint naming keeps identifiers within PostgreSQL's 63-char limit.
NAMING_CONVENTION = {
    "ix": "ix_%(table_name)s_%(column_0_name)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    """Base declarative class shared by all ARIVUBRIDGE ORM models."""

    metadata = MetaData(naming_convention=NAMING_CONVENTION)


class DatabaseNotConfiguredError(RuntimeError):
    """Raised when a database session is requested without DATABASE_URL configured."""


@dataclass(frozen=True)
class DatabaseHealthStatus:
    """Sanitized result of a database connectivity check (contains zero secrets)."""

    status: Literal["ok", "unconfigured", "error"]
    connected: bool
    database_configured: bool
    ssl_mode: str
    pgvector_installed: Optional[bool]
    alembic_revision: Optional[str]
    message: str
    error_code: Optional[str] = None


_engine: Optional[Engine] = None
_session_factory: Optional[sessionmaker[Session]] = None
_engine_url_cache_key: Optional[tuple[str, str, int, int, int, int, int, bool]] = None


def build_connect_args(
    database_url: str,
    ssl_mode: str = "require",
    connect_timeout: int = 10,
) -> dict[str, object]:
    """Build driver-specific connection arguments with SSL enforced for PostgreSQL.

    If the connection URL already specifies ``sslmode``, that value is preserved;
    otherwise ``ssl_mode`` (default ``require``) is enforced via ``connect_args``.
    """
    parsed = urlsplit(database_url)
    if not parsed.scheme.startswith("postgresql"):
        return {}

    query_params = {k.lower(): v for k, v in parse_qs(parsed.query).items()}
    args: dict[str, object] = {
        "connect_timeout": connect_timeout,
    }
    if "sslmode" not in query_params:
        args["sslmode"] = ssl_mode
    return args


def is_connection_ssl_active(conn: Connection) -> bool:
    """Return True if the active PostgreSQL client socket uses TLS/SSL via libpq.

    Checks psycopg 3's ``pgconn.ssl_in_use`` (``PQsslInUse``), which accurately
    verifies client-side TLS even when connected through a TLS-terminating pooler
    such as Supabase Session Pooler (Supavisor), where ``pg_stat_ssl`` only reports
    the internal pooler-to-PostgreSQL hop.
    """
    driver_conn = getattr(getattr(conn, "connection", None), "driver_connection", None)
    pgconn = getattr(driver_conn, "pgconn", None)
    ssl_in_use = getattr(pgconn, "ssl_in_use", None)
    if isinstance(ssl_in_use, bool):
        return ssl_in_use
    return False


def describe_database_target(database_url: Optional[str]) -> str:
    """Return a safe, redacted summary of a database URL for logs."""
    if not database_url:
        return "unconfigured"
    parsed = urlsplit(database_url)
    host = (parsed.hostname or "").lower()
    if host.endswith(".pooler.supabase.com"):
        host_kind = "supabase_pooler"
    elif host.endswith(".supabase.co"):
        host_kind = "supabase_direct"
    elif host in {"localhost", "127.0.0.1"}:
        host_kind = "localhost"
    elif host:
        host_kind = "external_host"
    else:
        host_kind = "missing_host"
    return f"{parsed.scheme or 'unknown'}://{host_kind}:{parsed.port or 'default'}"


def create_database_engine(settings: Settings) -> Engine:
    """Create a configured SQLAlchemy 2.x Engine from Pydantic Settings."""
    database_url = settings.get_sqlalchemy_database_url()
    if not database_url:
        raise DatabaseNotConfiguredError(
            "DATABASE_URL is not configured. Set it in backend/.env or environment variables."
        )

    connect_args = build_connect_args(
        database_url=database_url,
        ssl_mode=settings.database_ssl_mode,
        connect_timeout=settings.database_connect_timeout,
    )

    is_sqlite = database_url.startswith("sqlite")
    engine_kwargs: dict[str, object] = {
        "echo": settings.database_echo,
        "future": True,
        "connect_args": connect_args,
    }
    if not is_sqlite:
        engine_kwargs.update(
            {
                "pool_pre_ping": True,
                "pool_size": settings.database_pool_size,
                "max_overflow": settings.database_max_overflow,
                "pool_timeout": settings.database_pool_timeout,
                "pool_recycle": settings.database_pool_recycle,
            }
        )

    return create_engine(database_url, **engine_kwargs)


def get_engine(settings: Optional[Settings] = None) -> Engine:
    """Return a lazily initialised, cached SQLAlchemy Engine."""
    global _engine, _session_factory, _engine_url_cache_key
    active_settings = settings or get_settings()
    database_url = active_settings.get_sqlalchemy_database_url()
    if not database_url:
        raise DatabaseNotConfiguredError(
            "DATABASE_URL is not configured. Set it in backend/.env or environment variables."
        )

    cache_key = (
        database_url,
        active_settings.database_ssl_mode,
        active_settings.database_connect_timeout,
        active_settings.database_pool_size,
        active_settings.database_max_overflow,
        active_settings.database_pool_timeout,
        active_settings.database_pool_recycle,
        active_settings.database_echo,
    )

    if _engine is None or _engine_url_cache_key != cache_key:
        if _engine is not None:
            _engine.dispose()
        _engine = create_database_engine(active_settings)
        _session_factory = sessionmaker(
            bind=_engine,
            autoflush=False,
            autocommit=False,
            expire_on_commit=False,
            class_=Session,
        )
        _engine_url_cache_key = cache_key
        logger.info(
            "Initialised SQLAlchemy engine for %s (sslmode=%s)",
            describe_database_target(database_url),
            active_settings.get_effective_ssl_mode(),
        )
    return _engine


def get_session_factory(settings: Optional[Settings] = None) -> sessionmaker[Session]:
    """Return the lazily initialised sessionmaker bound to the active engine."""
    get_engine(settings)
    assert _session_factory is not None
    return _session_factory


def reset_database_state() -> None:
    """Dispose the cached engine and reset session state (used in tests/shutdown)."""
    global _engine, _session_factory, _engine_url_cache_key
    if _engine is not None:
        _engine.dispose()
    _engine = None
    _session_factory = None
    _engine_url_cache_key = None


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy Session."""
    session_factory = get_session_factory()
    session = session_factory()
    try:
        yield session
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def check_database_health(settings: Optional[Settings] = None) -> DatabaseHealthStatus:
    """Run a read-only connectivity, pgvector, and migration check without leaking secrets."""
    active_settings = settings or get_settings()
    ssl_mode = active_settings.get_effective_ssl_mode()

    if not active_settings.is_database_configured():
        return DatabaseHealthStatus(
            status="unconfigured",
            connected=False,
            database_configured=False,
            ssl_mode=ssl_mode,
            pgvector_installed=None,
            alembic_revision=None,
            message="DATABASE_URL is not configured.",
            error_code="DB_NOT_CONFIGURED",
        )

    if active_settings.has_placeholder_database_url():
        return DatabaseHealthStatus(
            status="error",
            connected=False,
            database_configured=True,
            ssl_mode=ssl_mode,
            pgvector_installed=None,
            alembic_revision=None,
            message=(
                "DATABASE_URL still appears to contain placeholder values. "
                "Update backend/.env with your real Supabase Session Pooler connection string."
            ),
            error_code="DB_PLACEHOLDER_URL",
        )

    probe_engine: Optional[Engine] = None
    try:
        # Use an unpooled short-lived engine for health checks so failed probes don't stall.
        probe_engine = create_database_engine(active_settings)
        with probe_engine.connect() as conn:
            conn.execute(text("SELECT 1"))

            pgvector_installed: Optional[bool] = None
            alembic_revision: Optional[str] = None
            if probe_engine.dialect.name == "postgresql":
                ext_row = conn.execute(
                    text("SELECT 1 FROM pg_extension WHERE extname = 'vector'")
                ).first()
                pgvector_installed = ext_row is not None

                has_alembic = conn.execute(
                    text("SELECT to_regclass('public.alembic_version')")
                ).scalar()
                if has_alembic is not None:
                    alembic_revision = conn.execute(
                        text("SELECT version_num FROM public.alembic_version LIMIT 1")
                    ).scalar()

        return DatabaseHealthStatus(
            status="ok",
            connected=True,
            database_configured=True,
            ssl_mode=ssl_mode,
            pgvector_installed=pgvector_installed,
            alembic_revision=alembic_revision,
            message="Database connection succeeded.",
        )
    except OperationalError as exc:
        logger.warning(
            "Database health probe operational failure (%s) for %s",
            type(exc).__name__,
            describe_database_target(active_settings.get_sqlalchemy_database_url()),
        )
        return DatabaseHealthStatus(
            status="error",
            connected=False,
            database_configured=True,
            ssl_mode=ssl_mode,
            pgvector_installed=None,
            alembic_revision=None,
            message="Unable to connect to the PostgreSQL database.",
            error_code="DB_CONNECTION_FAILED",
        )
    except SQLAlchemyError as exc:
        logger.warning(
            "Database health probe SQLAlchemy failure (%s)",
            type(exc).__name__,
        )
        return DatabaseHealthStatus(
            status="error",
            connected=False,
            database_configured=True,
            ssl_mode=ssl_mode,
            pgvector_installed=None,
            alembic_revision=None,
            message="Database health check encountered a database error.",
            error_code="DB_QUERY_FAILED",
        )
    except Exception as exc:  # pragma: no cover - defensive guard
        logger.warning(
            "Database health probe unexpected failure (%s)",
            type(exc).__name__,
        )
        return DatabaseHealthStatus(
            status="error",
            connected=False,
            database_configured=True,
            ssl_mode=ssl_mode,
            pgvector_installed=None,
            alembic_revision=None,
            message="Database health check failed unexpectedly.",
            error_code="DB_CHECK_ERROR",
        )
    finally:
        if probe_engine is not None:
            probe_engine.dispose()
