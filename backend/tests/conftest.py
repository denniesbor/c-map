"""
Role: Shared test fixtures.
Description: Builds the application against a database created from the
ORM metadata and provides seeded users, a client, and login helpers. By
default the database is a SQLite file in the pytest temporary directory.
Set TEST_DATABASE_URL to run the identical contract suite against
PostgreSQL.
Author: Bor
"""

import os
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.core.security import hash_password
from app.core.settings import Settings
from app.db.base import Base
from app.db.models import Marker, Substation, User
from app.main import create_app

TEST_SECRET_KEY = "unit-test-secret-key-of-forty-characters!"
TEST_PASSWORD = "correct-horse-battery"


@pytest.fixture()
def settings(tmp_path: Path) -> Settings:
    database_url = os.getenv(
        "TEST_DATABASE_URL", f"sqlite:///{tmp_path}/contract.db"
    )
    data_dir = tmp_path / "data"
    data_dir.mkdir()
    return Settings(
        database_url=database_url,
        secret_key=TEST_SECRET_KEY,
        data_dir=data_dir,
    )


@pytest.fixture()
def client(settings: Settings) -> Iterator[TestClient]:
    application = create_app(settings)
    Base.metadata.create_all(application.state.engine)
    with TestClient(application) as test_client:
        yield test_client
    session = application.state.session_factory()
    try:
        session.execute(delete(Marker))
        session.execute(delete(Substation))
        session.execute(delete(User))
        session.commit()
    finally:
        session.close()
    application.state.engine.dispose()


@pytest.fixture()
def seeded_user(client: TestClient) -> User:
    return _create_user(
        client,
        username="noah",
        email="noah@example.org",
        first_name="Noah",
        last_name="Fields",
    )


@pytest.fixture()
def second_user(client: TestClient) -> User:
    return _create_user(
        client,
        username="evan",
        email="evan@example.org",
        first_name="Evan",
        last_name="Rivers",
    )


def _create_user(
    client: TestClient,
    username: str,
    email: str,
    first_name: str,
    last_name: str,
    is_active: bool = True,
) -> User:
    session = client.app.state.session_factory()
    try:
        user = User(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name,
            password=hash_password(TEST_PASSWORD),
            is_active=is_active,
        )
        session.add(user)
        session.commit()
        session.refresh(user)
    finally:
        session.close()
    return user


@pytest.fixture()
def auth_headers(client: TestClient, seeded_user: User) -> dict[str, str]:
    return login_headers(client, seeded_user.username)


def login_headers(client: TestClient, username: str) -> dict[str, str]:
    response = client.post(
        "/api/token/", json={"username": username, "password": TEST_PASSWORD}
    )
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access']}"}
