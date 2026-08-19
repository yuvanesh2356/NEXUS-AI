from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Lead
from typing import Optional
import json

router = APIRouter()

@router.get("/{case_id}")
def get_leads(
    case_id: str,
    priority: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(Lead).filter(Lead.case_id == case_id)
    if priority:
        query = query.filter(Lead.priority == priority.upper())
    leads = query.order_by(
        Lead.priority.asc()  # HIGH < LOW alphabetically, will re-sort client side
    ).all()

    priority_order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    leads_sorted = sorted(leads, key=lambda l: priority_order.get(l.priority, 9))

    return [
        {
            "id": l.id, "priority": l.priority, "title": l.title,
            "description": l.description, "reason": l.reason,
            "sources": l.sources.split(",") if l.sources else [],
            "related_entities": json.loads(l.related_entities) if l.related_entities else [],
            "evidence_ids": json.loads(l.evidence_ids) if l.evidence_ids else [],
            "status": l.status, "created_at": l.created_at.isoformat()
        }
        for l in leads_sorted
    ]
