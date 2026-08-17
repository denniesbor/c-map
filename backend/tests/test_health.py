"""
Role: Readiness endpoint tests.
Description: Verifies that health reports readiness only when the database
is reachable and the application schema exists.
Author: Bor
"""

from pathlib import Path

from fastapi.testclient import TestClient

from app.core.settings import Settings
from app.main import create_app

TEST_SECRET_KEY = "health-test-secret-key-of-forty-characters"


def test_health_reports_ready_when_database_schema_exists(
    client: TestClient,
) -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_reports_unavailable_when_schema_is_missing(tmp_path: Path) -> None:
    settings = Settings(
        database_url=f"sqlite:///{tmp_path}/empty.db",
        secret_key=TEST_SECRET_KEY,
        data_dir=tmp_path,
    )
    application = create_app(settings)

    with TestClient(application) as client:
        response = client.get("/health")

    application.state.engine.dispose()
    assert response.status_code == 503
    assert response.json() == {
        "detail": "Database is unavailable or the application schema is missing"
    }
