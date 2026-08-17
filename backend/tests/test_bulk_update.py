"""
Role: Bulk replacement contract tests.
Description: Pin creation, replacement, the empty list workflow the
frontend calls allowEmpty, the legacy 404 body for unknown usernames,
and the added requirement that usernames match the token owner.
Author: Bor
"""

import pytest
from fastapi.testclient import TestClient

from app.db.models import User
from tests.conftest import login_headers


def _payload(username: str, ss_id: int, markers: list[dict]) -> dict:
    return {
        "substation_id": ss_id,
        "created_by": username,
        "updated_by": username,
        "markers": markers,
    }


def _marker(label: str) -> dict:
    return {
        "label": label,
        "latitude": 40.0,
        "longitude": -75.0,
        "attributes": {"type": "air core"},
    }


def test_bulk_update_creates_substation_and_markers(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 500, [_marker("A"), _marker("B")]),
    )
    assert response.status_code == 200
    assert response.json() == {"status": "markers updated"}
    markers = client.get("/gis/markers/?substation=500", headers=auth_headers).json()
    assert [m["label"] for m in markers] == ["A", "B"]


def test_bulk_update_replaces_all_previous_markers(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 501, [_marker("Old1"), _marker("Old2")]),
    )
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 501, [_marker("New")]),
    )
    assert response.status_code == 200
    markers = client.get("/gis/markers/?substation=501", headers=auth_headers).json()
    assert [m["label"] for m in markers] == ["New"]


def test_bulk_update_with_empty_list_clears_markers(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 502, [_marker("Gone")]),
    )
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 502, []),
    )
    assert response.status_code == 200
    markers = client.get("/gis/markers/?substation=502", headers=auth_headers).json()
    assert markers == []


def test_bulk_update_reports_unknown_username_with_legacy_body(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    payload = _payload(seeded_user.username, 503, [])
    payload["created_by"] = "ghost"
    response = client.post(
        "/gis/bulk_update/update_markers/", headers=auth_headers, json=payload
    )
    assert response.status_code == 404
    assert response.json() == {"error": "User with username ghost not found"}


def test_bulk_update_rejects_username_of_another_account(
    client: TestClient,
    seeded_user: User,
    second_user: User,
    auth_headers: dict[str, str],
) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(second_user.username, 504, []),
    )
    assert response.status_code == 403


def test_second_user_updating_keeps_creator_and_changes_updater(
    client: TestClient,
    seeded_user: User,
    second_user: User,
    auth_headers: dict[str, str],
) -> None:
    client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 505, [_marker("First")]),
    )
    second_headers = login_headers(client, second_user.username)
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=second_headers,
        json=_payload(second_user.username, 505, [_marker("Second")]),
    )
    assert response.status_code == 200
    marker = client.get(
        "/gis/markers/?substation=505", headers=auth_headers
    ).json()[0]
    assert marker["created_by"] == seeded_user.username
    assert marker["updated_by"] == second_user.username


def test_bulk_update_rejects_malformed_body_with_bad_request(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json={"substation_id": "not-a-number"},
    )
    assert response.status_code == 400


@pytest.mark.parametrize("label", ["", "   ", "x" * 101])
def test_bulk_update_rejects_invalid_marker_labels(
    client: TestClient,
    seeded_user: User,
    auth_headers: dict[str, str],
    label: str,
) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=auth_headers,
        json=_payload(seeded_user.username, 506, [_marker(label)]),
    )

    assert response.status_code == 400


def test_bulk_update_requires_authentication(client: TestClient) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/", json=_payload("noah", 1, [])
    )
    assert response.status_code == 401
