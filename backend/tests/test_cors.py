"""
Role: CORS contract tests.
Description: Verifies that the configured frontend origin can make an
authenticated request through a browser preflight.
Author: Bor
"""

from fastapi.testclient import TestClient


def test_configured_frontend_origin_passes_preflight(client: TestClient) -> None:
    response = client.options(
        "/gis/users/me/",
        headers={
            "Origin": "http://localhost:5175",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5175"
    assert "GET" in response.headers["access-control-allow-methods"]
    assert "authorization" in response.headers["access-control-allow-headers"].lower()
