"""Alembic migration environment loading DATABASE_URL from Pydantic Settings."""

from logging.config import fileConfig

from alembic import context
from sqlalchemy import create_engine, pool

from app.core.config import get_settings
from app.core.database import build_connect_args
from app.models import Base  # noqa: F401 - ensures all ORM tables register on metadata

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _get_database_url() -> str:
    """Resolve and validate DATABASE_URL from Pydantic Settings without logging it."""
    settings = get_settings()
    url = settings.get_sqlalchemy_database_url()
    if not url:
        raise RuntimeError(
            "DATABASE_URL is not configured. Set it in backend/.env before running Alembic."
        )
    if settings.has_placeholder_database_url():
        raise RuntimeError(
            "DATABASE_URL still appears to contain placeholder values. "
            "Update backend/.env with your real Supabase Session Pooler connection string."
        )
    return url


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode without opening a database connection."""
    url = _get_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode using psycopg 3 and enforced SSL."""
    settings = get_settings()
    url = _get_database_url()
    connect_args = build_connect_args(
        database_url=url,
        ssl_mode=settings.database_ssl_mode,
        connect_timeout=settings.database_connect_timeout,
    )

    connectable = create_engine(
        url,
        poolclass=pool.NullPool,
        connect_args=connect_args,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()

    connectable.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
