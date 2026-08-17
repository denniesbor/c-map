"""
Role: Marker listing route.
Description: /gis/markers/ returns markers, filtered by the substation
query parameter holding the substation business id (ss_id), as the
frontend requests them. Usernames come from the substation's creator and
updater relations.
Author: Bor
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user, get_db
from app.db.models import Marker, Substation, User
from app.schemas.markers import MISSING_USERNAME, MarkerResponse

router = APIRouter()


def _to_response(marker: Marker) -> MarkerResponse:
    substation = marker.substation
    updated_by = (
        substation.updated_by.username if substation.updated_by else MISSING_USERNAME
    )
    return MarkerResponse(
        id=marker.id,
        label=marker.label,
        latitude=marker.latitude,
        longitude=marker.longitude,
        attributes=marker.attributes,
        substation=substation.id,
        created_by=substation.created_by.username,
        updated_by=updated_by,
    )


@router.get("/gis/markers/", response_model=list[MarkerResponse])
def list_markers(
    substation: int | None = Query(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[MarkerResponse]:
    query = (
        select(Marker)
        .options(
            joinedload(Marker.substation).joinedload(Substation.created_by),
            joinedload(Marker.substation).joinedload(Substation.updated_by),
        )
        .order_by(Marker.id)
    )
    if substation is not None:
        query = query.join(Marker.substation).where(Substation.ss_id == substation)
    markers = db.scalars(query).all()
    return [_to_response(marker) for marker in markers]
