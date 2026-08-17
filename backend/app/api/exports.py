"""
Role: Export routes.
Description: Serve the substation CSV and GeoJSON files from the
configured data directory. The legacy view served the GeoJSON file with
CSV headers and a CSV filename. The frontend names downloads itself, so
these routes use correct media types and filenames instead.
Author: Bor
"""

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse

from app.api.deps import get_current_user
from app.db.models import User

FILE_NOT_FOUND_DETAIL = "File not found."

router = APIRouter()


def _serve(directory: Path, filename: str, media_type: str) -> FileResponse:
    path = directory / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail=FILE_NOT_FOUND_DETAIL)
    return FileResponse(path, media_type=media_type, filename=filename)


@router.get("/gis/substations/export-csv/")
def export_csv(
    request: Request, user: User = Depends(get_current_user)
) -> FileResponse:
    return _serve(request.app.state.settings.data_dir, "substations.csv", "text/csv")


@router.get("/gis/substations/export-geojson/")
def export_geojson(
    request: Request, user: User = Depends(get_current_user)
) -> FileResponse:
    return _serve(
        request.app.state.settings.data_dir,
        "substations.geojson",
        "application/geo+json",
    )
