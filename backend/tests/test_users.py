"""
Role: Current user contract tests.
Description: Pin the profile field list and the unauthorized details the
legacy DRF stack returned.
Author: Bor
"""

from fastapi.testclient import TestClient

from app.db.models import User

MISSING_CREDENTIALS_DETAIL = "Authentication credentials were not provided."


def test_me_returns_the_legacy_profile_field_list(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    response = client.get("/gis/users/me/", headers=auth_headers)
    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"id", "username", "email", "first_name", "last_name"}
    assert body["username"] == seeded_user.username
    assert body["email"] == seeded_user.email


def test_me_without_token_returns_legacy_unauthorized_detail(
    client: TestClient,
) -> None:
    response = client.get("/gis/users/me/")
    assert response.status_code == 401
    assert response.json() == {"detail": MISSING_CREDENTIALS_DETAIL}


def test_me_rejects_malformed_token(client: TestClient) -> None:
    response = client.get(
        "/gis/users/me/", headers={"Authorization": "Bearer garbage"}
    )
    assert response.status_code == 401
