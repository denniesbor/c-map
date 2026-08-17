"""
Role: Authentication contract tests.
Description: Pin the login and refresh behavior the frontend depends on,
including the exact failure detail string SimpleJWT produced.
Author: Bor
"""

from fastapi.testclient import TestClient

from app.db.models import User
from tests.conftest import TEST_PASSWORD, _create_user

LOGIN_FAILED_DETAIL = "No active account found with the given credentials"


def test_login_returns_access_and_refresh_for_valid_credentials(
    client: TestClient, seeded_user: User
) -> None:
    response = client.post(
        "/api/token/",
        json={"username": seeded_user.username, "password": TEST_PASSWORD},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["access"]
    assert body["refresh"]


def test_login_rejects_wrong_password_with_legacy_detail(
    client: TestClient, seeded_user: User
) -> None:
    response = client.post(
        "/api/token/",
        json={"username": seeded_user.username, "password": "wrong"},
    )
    assert response.status_code == 401
    assert response.json() == {"detail": LOGIN_FAILED_DETAIL}


def test_login_rejects_unknown_username(client: TestClient) -> None:
    response = client.post(
        "/api/token/", json={"username": "nobody", "password": TEST_PASSWORD}
    )
    assert response.status_code == 401
    assert response.json() == {"detail": LOGIN_FAILED_DETAIL}


def test_login_rejects_inactive_user(client: TestClient) -> None:
    _create_user(
        client,
        username="dormant",
        email="dormant@example.org",
        first_name="Dormant",
        last_name="User",
        is_active=False,
    )
    response = client.post(
        "/api/token/", json={"username": "dormant", "password": TEST_PASSWORD}
    )
    assert response.status_code == 401
    assert response.json() == {"detail": LOGIN_FAILED_DETAIL}


def test_login_rejects_missing_fields_with_bad_request(client: TestClient) -> None:
    response = client.post("/api/token/", json={"username": "noah"})
    assert response.status_code == 400


def test_refresh_returns_new_access_token(
    client: TestClient, seeded_user: User
) -> None:
    pair = client.post(
        "/api/token/",
        json={"username": seeded_user.username, "password": TEST_PASSWORD},
    ).json()
    response = client.post("/api/token/refresh/", json={"refresh": pair["refresh"]})
    assert response.status_code == 200
    access = response.json()["access"]
    check = client.get(
        "/gis/users/me/", headers={"Authorization": f"Bearer {access}"}
    )
    assert check.status_code == 200


def test_refresh_rejects_access_token_in_place_of_refresh(
    client: TestClient, seeded_user: User
) -> None:
    pair = client.post(
        "/api/token/",
        json={"username": seeded_user.username, "password": TEST_PASSWORD},
    ).json()
    response = client.post("/api/token/refresh/", json={"refresh": pair["access"]})
    assert response.status_code == 401


def test_refresh_rejects_garbage_token(client: TestClient) -> None:
    response = client.post("/api/token/refresh/", json={"refresh": "not-a-token"})
    assert response.status_code == 401
