"""
Role: Bulk marker replacement route.
Description: /gis/bulk_update/update_markers/ accepts the legacy body of
substation_id, created_by, updated_by, and markers, then replaces the
substation's markers atomically. Unknown usernames return the legacy 404
body of {"error": ...}. Unlike the legacy view, usernames must match the
authenticated user, because the browser must not act on behalf of
another account. The frontend always sends the authenticated username
for both fields.
Author: Bor
"""

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.db.models import User
from app.schemas.markers import BulkMarkerUpdateRequest
from app.services.marker_replacement import replace_markers

USERNAME_MISMATCH_ERROR = (
    "created_by and updated_by must match the authenticated user"
)

router = APIRouter()


def _user_not_found(username: str) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={"error": f"User with username {username} not found"},
    )


@router.post("/gis/bulk_update/update_markers/")
def update_markers(
    body: BulkMarkerUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> JSONResponse:
    created_by = db.scalar(select(User).where(User.username == body.created_by))
    if created_by is None:
        return _user_not_found(body.created_by)
    updated_by = db.scalar(select(User).where(User.username == body.updated_by))
    if updated_by is None:
        return _user_not_found(body.updated_by)
    if created_by.id != current_user.id or updated_by.id != current_user.id:
        return JSONResponse(
            status_code=403, content={"error": USERNAME_MISMATCH_ERROR}
        )
    replace_markers(db, body.substation_id, created_by, updated_by, body.markers)
    return JSONResponse({"status": "markers updated"})
