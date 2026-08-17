"""
Role: Marker schemas.
Description: Response shape for marker listings and the request body of
the bulk replacement route. Field names and label validation match the
legacy serializers.
In responses, substation carries the database id of the substation row
and created_by and updated_by carry usernames, as the legacy
MarkerSerializer produced. A null updater renders as Unknown because the
legacy placeholder lookup of John Doe was removed.
Author: Bor
"""

from typing import Annotated

from pydantic import BaseModel
from pydantic import StringConstraints

MISSING_USERNAME = "Unknown"
MarkerLabel = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=100),
]


class MarkerResponse(BaseModel):
    id: int
    label: str
    latitude: float
    longitude: float
    attributes: dict
    substation: int
    created_by: str
    updated_by: str


class MarkerData(BaseModel):
    label: MarkerLabel
    latitude: float
    longitude: float
    attributes: dict


class BulkMarkerUpdateRequest(BaseModel):
    substation_id: int
    created_by: str
    updated_by: str
    markers: list[MarkerData]
