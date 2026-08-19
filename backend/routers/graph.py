from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Person, Phone, BankAccount, SocialAccount, Relationship

router = APIRouter()

NODE_COLORS = {
    "Person": "#3b82f6",
    "Phone": "#10b981",
    "BankAccount": "#f59e0b",
    "Transaction": "#ef4444",
    "IPAddress": "#8b5cf6",
    "SocialAccount": "#ec4899",
    "Location": "#6b7280",
}

@router.get("/{case_id}")
def get_graph(case_id: str, db: Session = Depends(get_db)):
    nodes = []
    edges = []

    persons = db.query(Person).filter(Person.case_id == case_id).all()
    phones = db.query(Phone).filter(Phone.case_id == case_id).all()
    accounts = db.query(BankAccount).filter(BankAccount.case_id == case_id).all()
    socials = db.query(SocialAccount).filter(SocialAccount.case_id == case_id).all()
    rels = db.query(Relationship).filter(Relationship.case_id == case_id).all()

    # Build nodes
    for p in persons:
        nodes.append({
            "id": p.id, "label": p.name, "type": "Person",
            "data": {"name": p.name, "alias": p.alias, "location": p.location,
                     "risk_score": p.risk_score, "note": p.note},
            "is_bridge": p.id == "person-003"
        })
    for ph in phones:
        nodes.append({
            "id": ph.id, "label": ph.number, "type": "Phone",
            "data": {"number": ph.number, "carrier": ph.carrier, "owner_id": ph.owner_id},
            "is_bridge": ph.id == "phone-003"
        })
    for a in accounts:
        nodes.append({
            "id": a.id, "label": a.account_number, "type": "BankAccount",
            "data": {"account_number": a.account_number, "bank_name": a.bank_name,
                     "owner_id": a.owner_id},
            "is_bridge": a.id == "acc-003"
        })
    for s in socials:
        nodes.append({
            "id": s.id, "label": s.handle, "type": "SocialAccount",
            "data": {"handle": s.handle, "platform": s.platform, "owner_id": s.owner_id},
            "is_bridge": s.id == "soc-003"
        })

    # Build edges
    for r in rels:
        edges.append({
            "id": r.id,
            "source": r.entity_a_id,
            "target": r.entity_b_id,
            "label": r.relationship_type,
            "source_type": r.source,
            "weight": r.weight,
            "timestamp": r.timestamp.isoformat() if r.timestamp else None
        })

    return {"nodes": nodes, "edges": edges}
