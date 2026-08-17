"""
Role: Marker replacement service.
Description: Replaces every marker of one substation in a single
transaction. The legacy Django view deleted and recreated markers in
separate statements without a transaction, so a failure could leave a
substation empty. Here a failure rolls the whole replacement back.
Author: Bor
"""

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.core.logger import get_logger
from app.db.models import Marker, Substation, User
from app.schemas.markers import MarkerData

log = get_logger(__name__)


def replace_markers(
    session: Session,
    ss_id: int,
    created_by: User,
    updated_by: User,
    markers_data: list[MarkerData],
) -> None:
    try:
        substation = session.scalar(
            select(Substation).where(Substation.ss_id == ss_id)
        )
        if substation is None:
            substation = Substation(
                ss_id=ss_id, created_by=created_by, updated_by=updated_by
            )
            session.add(substation)
            session.flush()
        else:
            substation.updated_by = updated_by
            # Assigned explicitly because the legacy auto_now field advanced
            # on every save, even when the updater did not change.
            substation.updated_at = func.now()
            session.execute(
                delete(Marker).where(Marker.substation_id == substation.id)
            )
        session.add_all(
            Marker(
                substation_id=substation.id,
                label=data.label,
                latitude=data.latitude,
                longitude=data.longitude,
                attributes=data.attributes,
            )
            for data in markers_data
        )
        session.commit()
    except Exception:
        session.rollback()
        raise
    log.info(
        "replaced markers for substation %s with %s markers", ss_id, len(markers_data)
    )
