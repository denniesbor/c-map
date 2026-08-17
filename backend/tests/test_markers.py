"""
Role: Marker listing contract tests.
Description: Pin the marker field names, filtering by ss_id, and the
round trip of coordinates and attributes.
Author: Bor
"""

from fastapi.testclient import TestClient

from app.db.models import User

LEGACY_MARKER_FIELDS = {
    "id",
    "label",
    "latitude",
    "longitude",
    "attributes",
    "substation",
    "created_by",
    "updated_by",
}

ATTRIBUTES = {
    "role": "Transmission",
    "type": "Three Phase",
    "insulative": "Oil",
    "nested": {"depth": [1, 2, 3]},
}


def _save_markers(
    client: TestClient,
    headers: dict[str, str],
    username: str,
    ss_id: int,
    markers: list[dict],
) -> None:
    response = client.post(
        "/gis/bulk_update/update_markers/",
        headers=headers,
        json={
            "substation_id": ss_id,
            "created_by": username,
            "updated_by": username,
            "markers": markers,
        },
    )
    assert response.status_code == 200, response.text


def test_markers_filtered_by_substation_business_id(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    _save_markers(
        client,
        auth_headers,
        seeded_user.username,
        178424945,
        [
            {
                "label": "Transformer",
                "latitude": 44.4734,
                "longitude": -95.6741,
                "attributes": {},
            }
        ],
    )
    _save_markers(
        client,
        auth_headers,
        seeded_user.username,
        999,
        [
            {
                "label": "Reactors",
                "latitude": 10.0,
                "longitude": 20.0,
                "attributes": {},
            }
        ],
    )
    response = client.get(
        "/gis/markers/?substation=178424945", headers=auth_headers
    )
    assert response.status_code == 200
    markers = response.json()
    assert len(markers) == 1
    assert markers[0]["label"] == "Transformer"


def test_marker_fields_match_the_legacy_serializer(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    _save_markers(
        client,
        auth_headers,
        seeded_user.username,
        1001,
        [
            {
                "label": "Breaker",
                "latitude": 41.5,
                "longitude": -90.25,
                "attributes": ATTRIBUTES,
            }
        ],
    )
    marker = client.get(
        "/gis/markers/?substation=1001", headers=auth_headers
    ).json()[0]
    assert set(marker) == LEGACY_MARKER_FIELDS
    assert marker["created_by"] == seeded_user.username
    assert marker["updated_by"] == seeded_user.username
    assert isinstance(marker["substation"], int)


def test_marker_coordinates_and_attributes_round_trip_without_loss(
    client: TestClient, seeded_user: User, auth_headers: dict[str, str]
) -> None:
    _save_markers(
        client,
        auth_headers,
        seeded_user.username,
        1002,
        [
            {
                "label": "Reactors",
                "latitude": 44.473480899864924,
                "longitude": -95.67412077960932,
                "attributes": ATTRIBUTES,
            }
        ],
    )
    marker = client.get(
        "/gis/markers/?substation=1002", headers=auth_headers
    ).json()[0]
    assert marker["latitude"] == 44.473480899864924
    assert marker["longitude"] == -95.67412077960932
    assert marker["attributes"] == ATTRIBUTES


def test_markers_for_unknown_substation_return_an_empty_list(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.get("/gis/markers/?substation=424242", headers=auth_headers)
    assert response.status_code == 200
    assert response.json() == []


def test_markers_require_authentication(client: TestClient) -> None:
    response = client.get("/gis/markers/?substation=1")
    assert response.status_code == 401
