"""
Role: Alembic environment.
Description: Reads the database URL from the DATABASE_URL variable and
runs migrations against the ORM metadata. Raises when the variable is
absent instead of falling back to any default database.
Author: Bor
"""

import os

from alembic import context
from sqlalchemy import create_engine

from app.db import models  # noqa: F401  imported so the tables register
from app.db.base import Base

target_metadata = Base.metadata


def _database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if url is None:
        raise RuntimeError("DATABASE_URL is not set")
    return url


def run_migrations_offline() -> None:
    context.configure(
        url=_database_url(), target_metadata=target_metadata, literal_binds=True
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    engine = create_engine(_database_url())
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=target_metadata)
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
