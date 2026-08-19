from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Case, Lead

router = APIRouter()

@router.get("/")
def get_cases(db: Session = Depends(get_db)):
    cases = db.query(Case).order_by(Case.opened_at.desc()).all()
    return [
        {
            "id": c.id, "case_number": c.case_number, "title": c.title,
            "description": c.description, "status": c.status, "priority": c.priority,
            "investigator": c.investigator, "entity_count": c.entity_count,
            "record_count": c.record_count, "lead_count": c.lead_count,
            "opened_at": c.opened_at.isoformat()
        } for c in cases
    ]

@router.get("/{case_id}")
def get_case(case_id: str, db: Session = Depends(get_db)):
    c = db.query(Case).filter(Case.id == case_id).first()
    if not c:
        return {"error": "Case not found"}
    leads = db.query(Lead).filter(Lead.case_id == case_id).all()
    return {
        "id": c.id, "case_number": c.case_number, "title": c.title,
        "description": c.description, "status": c.status, "priority": c.priority,
        "investigator": c.investigator, "entity_count": c.entity_count,
        "record_count": c.record_count, "lead_count": c.lead_count,
        "opened_at": c.opened_at.isoformat(),
        "leads": [
            {"id": l.id, "priority": l.priority, "title": l.title, "status": l.status}
            for l in leads
        ]
    }
