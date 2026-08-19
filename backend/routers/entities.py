from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Person, Phone, BankAccount, SocialAccount

router = APIRouter()

@router.get("/{case_id}")
def get_entities(case_id: str, db: Session = Depends(get_db)):
    persons = db.query(Person).filter(Person.case_id == case_id).all()
    phones = db.query(Phone).filter(Phone.case_id == case_id).all()
    accounts = db.query(BankAccount).filter(BankAccount.case_id == case_id).all()
    socials = db.query(SocialAccount).filter(SocialAccount.case_id == case_id).all()
    return {
        "persons": [{"id": p.id, "name": p.name, "alias": p.alias, "age": p.age,
                     "location": p.location, "risk_score": p.risk_score, "note": p.note}
                    for p in persons],
        "phones": [{"id": p.id, "number": p.number, "owner_id": p.owner_id, "carrier": p.carrier}
                   for p in phones],
        "bank_accounts": [{"id": a.id, "account_number": a.account_number, "owner_id": a.owner_id,
                           "bank_name": a.bank_name}
                          for a in accounts],
        "social_accounts": [{"id": s.id, "handle": s.handle, "platform": s.platform,
                             "owner_id": s.owner_id}
                            for s in socials],
    }
