"""
Role: Export contract tests.
Description: Pin authentication, the 404 detail for a missing file, and
the corrected media types. The legacy view served GeoJSON with CSV
headers, which the frontend never relied on.
Author: Bor
"""

from fastapi.testclient import TestClient

FILE_NOT_FOUND_DETAIL = "File not found."

CSV_CONTENT = "SS_ID,Marker Label\n1,Transformer\n"
GEOJSON_CONTENT = '{"type": "FeatureCollection", "features": []}'


def test_csv_export_streams_the_file_as_attachment(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    data_dir = client.app.state.settings.data_dir
    (data_dir / "substations.csv").write_text(CSV_CONTENT)
    response = client.get("/gis/substations/export-csv/", headers=auth_headers)
    assert response.status_code == 200
    assert response.text == CSV_CONTENT
    assert response.headers["content-type"].startswith("text/csv")
    assert "substations.csv" in response.headers["content-disposition"]


def test_geojson_export_uses_geojson_media_type_and_filename(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    data_dir = client.app.state.settings.data_dir
    (data_dir / "substations.geojson").write_text(GEOJSON_CONTENT)
    response = client.get("/gis/substations/export-geojson/", headers=auth_headers)
    assert response.status_code == 200
    assert response.text == GEOJSON_CONTENT
    assert response.headers["content-type"].startswith("application/geo+json")
    assert "substations.geojson" in response.headers["content-disposition"]


def test_missing_export_file_returns_legacy_not_found_detail(
    client: TestClient, auth_headers: dict[str, str]
) -> None:
    response = client.get("/gis/substations/export-csv/", headers=auth_headers)
    assert response.status_code == 404
    assert response.json() == {"detail": FILE_NOT_FOUND_DETAIL}


def test_exports_require_authentication(client: TestClient) -> None:
    response = client.get("/gis/substations/export-csv/")
    assert response.status_code == 401
