from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import CDRRecord, Transaction, IPActivity, SocialActivity, Phone, BankAccount, SocialAccount
from typing import Optional

router = APIRouter()

@router.get("/{case_id}")
def get_evidence(
    case_id: str,
    source: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    result = {}
    src = source.upper() if source else "ALL"

    if src in ("ALL", "CDR"):
        records = db.query(CDRRecord).filter(CDRRecord.case_id == case_id).all()
        phones = {p.id: p.number for p in db.query(Phone).filter(Phone.case_id == case_id).all()}
        result["cdr"] = [
            {
                "id": r.id, "source": "CDR",
                "caller": phones.get(r.caller_phone, r.caller_phone),
                "receiver": r.receiver_phone,
                "timestamp": r.timestamp.isoformat(),
                "duration_seconds": r.duration_seconds,
                "call_type": r.call_type,
                "tower_location": r.tower_location
            }
            for r in records
        ]

    if src in ("ALL", "BANKING"):
        txns = db.query(Transaction).filter(Transaction.case_id == case_id).all()
        accs = {a.id: a.account_number for a in db.query(BankAccount).filter(BankAccount.case_id == case_id).all()}
        result["banking"] = [
            {
                "id": t.id, "source": "BANKING",
                "from_account": accs.get(t.from_account, t.from_account),
                "to_account": accs.get(t.to_account, t.to_account),
                "amount": t.amount, "currency": t.currency,
                "timestamp": t.timestamp.isoformat(),
                "note": t.note, "flagged": t.flagged
            }
            for t in txns
        ]

    if src in ("ALL", "IPDR"):
        ips = db.query(IPActivity).filter(IPActivity.case_id == case_id).all()
        result["ipdr"] = [
            {
                "id": i.id, "source": "IPDR",
                "ip_address": i.ip_address, "activity_type": i.activity_type,
                "target_url": i.target_url, "timestamp": i.timestamp.isoformat(),
                "person_id": i.person_id
            }
            for i in ips
        ]

    if src in ("ALL", "SOCIAL"):
        acts = db.query(SocialActivity).filter(SocialActivity.case_id == case_id).all()
        socs = {s.id: s.handle for s in db.query(SocialAccount).filter(SocialAccount.case_id == case_id).all()}
        result["social"] = [
            {
                "id": a.id, "source": "SOCIAL",
                "account": socs.get(a.account_id, a.account_id),
                "activity_type": a.activity_type,
                "content": a.content, "timestamp": a.timestamp.isoformat(),
                "location": a.location
            }
            for a in acts
        ]

    return result
