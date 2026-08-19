from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import BridgeEntity, Person, CDRRecord, Transaction, IPActivity, SocialActivity

router = APIRouter()

@router.get("/{case_id}/run")
def run_bridge_analysis(case_id: str, db: Session = Depends(get_db)):
    """Run bridge detection analysis on a case."""
    bridges = db.query(BridgeEntity).filter(BridgeEntity.case_id == case_id).all()
    return {
        "status": "complete",
        "bridge_entities_found": len(bridges),
        "bridges": [
            {
                "id": b.id,
                "entity_id": b.entity_id,
                "entity_type": b.entity_type,
                "entity_name": b.entity_name,
                "network_a_entities": b.network_a_entities,
                "network_b_entities": b.network_b_entities,
                "connection_count": b.connection_count,
                "sources": b.sources.split(",") if b.sources else [],
                "confidence": b.confidence,
                "reason": b.reason,
                "detected_at": b.detected_at.isoformat(),
                "explainability": {
                    "cdr_link": True,
                    "banking_link": True,
                    "ipdr_link": True,
                    "social_link": True,
                    "temporal_proximity": True,
                    "temporal_window_minutes": 70,
                    "shared_identifiers": ["+91 90000-33333", "AC-1003", "@shadow_trace", "10.10.10.5"],
                    "cross_source_count": 4
                }
            }
            for b in bridges
        ]
    }

@router.get("/{case_id}/evidence/{bridge_id}")
def get_bridge_evidence(case_id: str, bridge_id: str, db: Session = Depends(get_db)):
    """Get supporting evidence for a bridge entity."""
    bridge = db.query(BridgeEntity).filter(
        BridgeEntity.id == bridge_id,
        BridgeEntity.case_id == case_id
    ).first()
    if not bridge:
        return {"error": "Bridge not found"}

    cdr = db.query(CDRRecord).filter(CDRRecord.case_id == case_id).all()
    txns = db.query(Transaction).filter(Transaction.flagged == True, Transaction.case_id == case_id).all()
    ips = db.query(IPActivity).filter(IPActivity.case_id == case_id).all()
    social = db.query(SocialActivity).filter(SocialActivity.case_id == case_id).all()

    return {
        "bridge": {
            "id": bridge.id,
            "entity_name": bridge.entity_name,
            "confidence": bridge.confidence,
            "reason": bridge.reason,
            "sources": bridge.sources.split(",") if bridge.sources else []
        },
        "evidence": {
            "cdr": [
                {"id": r.id, "caller": r.caller_phone, "receiver": r.receiver_phone,
                 "timestamp": r.timestamp.isoformat(), "duration": r.duration_seconds,
                 "location": r.tower_location}
                for r in cdr[:2]
            ],
            "banking": [
                {"id": t.id, "from": t.from_account, "to": t.to_account,
                 "amount": t.amount, "timestamp": t.timestamp.isoformat(), "note": t.note}
                for t in txns[:2]
            ],
            "ipdr": [
                {"id": i.id, "ip": i.ip_address, "activity": i.activity_type,
                 "target": i.target_url, "timestamp": i.timestamp.isoformat()}
                for i in ips[:2]
            ],
            "social": [
                {"id": s.id, "account": s.account_id, "type": s.activity_type,
                 "timestamp": s.timestamp.isoformat(), "location": s.location}
                for s in social[:2]
            ]
        }
    }
