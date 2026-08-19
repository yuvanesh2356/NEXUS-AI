from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import InvestigationEvent
from typing import Optional

router = APIRouter()

@router.get("/{case_id}")
def get_timeline(
    case_id: str,
    source: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(InvestigationEvent).filter(InvestigationEvent.case_id == case_id)
    if source and source.upper() != "ALL":
        query = query.filter(InvestigationEvent.source == source.upper())
    events = query.order_by(InvestigationEvent.timestamp.asc()).all()
    return [
        {
            "id": e.id, "source": e.source, "event_type": e.event_type,
            "description": e.description, "entities": e.entities,
            "timestamp": e.timestamp.isoformat(),
            "record_id": e.record_id, "record_type": e.record_type
        }
        for e in events
    ]
