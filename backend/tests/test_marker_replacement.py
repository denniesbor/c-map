"""
Role: Marker replacement transaction tests.
Description: Forces a marker insert to fail after deletion has started and
verifies that the previous marker set survives the rollback.
Author: Bor
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy import select

from app.db.models import Marker
from app.db.models import User
from app.schemas.markers import MarkerData
from app.services.marker_replacement import replace_markers


def test_failed_replacement_restores_previous_markers(
    client: TestClient,
    seeded_user: User,
    auth_headers: dict[str, str],
) -> None:
    payload = {
        "substation_id": 700,
        "created_by": seeded_user.username,
        "updated_by": seeded_user.username,
        "markers": [
            {
                "label": "Existing",
                "latitude": 40.0,
                "longitude": -75.0,
                "attributes": {},
            }
        ],
    }
    response = client.post(
        "/gis/bulk_update/update_markers/", headers=auth_headers, json=payload
    )
    assert response.status_code == 200

    session = client.app.state.session_factory()

    def fail_marker_insert(mapper: object, connection: object, target: Marker) -> None:
        raise RuntimeError("injected marker insert failure")

    event.listen(Marker, "before_insert", fail_marker_insert)
    try:
        user = session.scalar(select(User).where(User.id == seeded_user.id))
        assert user is not None
        with pytest.raises(RuntimeError, match="injected marker insert failure"):
            replace_markers(
                session,
                700,
                user,
                user,
                [
                    MarkerData(
                        label="Replacement",
                        latitude=41.0,
                        longitude=-76.0,
                        attributes={},
                    )
                ],
            )
    finally:
        event.remove(Marker, "before_insert", fail_marker_insert)
        session.close()

    markers = client.get(
        "/gis/markers/?substation=700", headers=auth_headers
    ).json()
    assert [marker["label"] for marker in markers] == ["Existing"]
