"""
Role: Database engine and declarative base.
Description: Builds the SQLAlchemy engine from the configured database
URL. Sessions are created per request by the API dependency layer.
Author: Bor
"""

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


def build_engine(database_url: str) -> Engine:
    # SQLite requires the thread flag because the test client issues
    # requests from a worker thread.
    connect_args = (
        {"check_same_thread": False} if database_url.startswith("sqlite") else {}
    )
    return create_engine(database_url, connect_args=connect_args)
