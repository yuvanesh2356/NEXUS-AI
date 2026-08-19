from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text, Integer, Boolean
from sqlalchemy.orm import relationship
from database import Base
import uuid
from datetime import datetime


class Case(Base):
    __tablename__ = "cases"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    case_number = Column(String, unique=True, index=True)
    title = Column(String)
    description = Column(Text)
    status = Column(String, default="active")  # active, closed, review
    priority = Column(String, default="medium")  # low, medium, high, critical
    investigator = Column(String)
    opened_at = Column(DateTime, default=datetime.utcnow)
    entity_count = Column(Integer, default=0)
    record_count = Column(Integer, default=0)
    lead_count = Column(Integer, default=0)


class Person(Base):
    __tablename__ = "persons"
    id = Column(String, primary_key=True)
    name = Column(String)
    alias = Column(String)
    age = Column(Integer)
    location = Column(String)
    case_id = Column(String, ForeignKey("cases.id"))
    risk_score = Column(Float, default=0.0)
    note = Column(Text)


class Phone(Base):
    __tablename__ = "phones"
    id = Column(String, primary_key=True)
    number = Column(String, unique=True)
    owner_id = Column(String, ForeignKey("persons.id"))
    carrier = Column(String)
    case_id = Column(String, ForeignKey("cases.id"))


class BankAccount(Base):
    __tablename__ = "bank_accounts"
    id = Column(String, primary_key=True)
    account_number = Column(String, unique=True)
    owner_id = Column(String, ForeignKey("persons.id"))
    bank_name = Column(String)
    account_type = Column(String)
    case_id = Column(String, ForeignKey("cases.id"))


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(String, primary_key=True)
    from_account = Column(String, ForeignKey("bank_accounts.id"))
    to_account = Column(String, ForeignKey("bank_accounts.id"))
    amount = Column(Float)
    currency = Column(String, default="INR")
    timestamp = Column(DateTime)
    note = Column(Text)
    case_id = Column(String, ForeignKey("cases.id"))
    flagged = Column(Boolean, default=False)


class CDRRecord(Base):
    __tablename__ = "cdr_records"
    id = Column(String, primary_key=True)
    caller_phone = Column(String, ForeignKey("phones.id"))
    receiver_phone = Column(String)
    timestamp = Column(DateTime)
    duration_seconds = Column(Integer)
    call_type = Column(String)  # outgoing, incoming
    tower_location = Column(String)
    case_id = Column(String, ForeignKey("cases.id"))


class IPActivity(Base):
    __tablename__ = "ip_activities"
    id = Column(String, primary_key=True)
    ip_address = Column(String)
    activity_type = Column(String)
    target_url = Column(String)
    timestamp = Column(DateTime)
    person_id = Column(String, ForeignKey("persons.id"))
    case_id = Column(String, ForeignKey("cases.id"))


class SocialAccount(Base):
    __tablename__ = "social_accounts"
    id = Column(String, primary_key=True)
    handle = Column(String)
    platform = Column(String)
    owner_id = Column(String, ForeignKey("persons.id"))
    case_id = Column(String, ForeignKey("cases.id"))


class SocialActivity(Base):
    __tablename__ = "social_activities"
    id = Column(String, primary_key=True)
    account_id = Column(String, ForeignKey("social_accounts.id"))
    activity_type = Column(String)  # post, message, login
    content = Column(Text)
    timestamp = Column(DateTime)
    location = Column(String)
    case_id = Column(String, ForeignKey("cases.id"))


class Relationship(Base):
    __tablename__ = "relationships"
    id = Column(String, primary_key=True)
    entity_a_id = Column(String)
    entity_a_type = Column(String)
    entity_b_id = Column(String)
    entity_b_type = Column(String)
    relationship_type = Column(String)  # CALLED, TRANSFERRED, ACCESSED, etc.
    source = Column(String)  # CDR, BANKING, IPDR, SOCIAL
    timestamp = Column(DateTime)
    case_id = Column(String, ForeignKey("cases.id"))
    weight = Column(Float, default=1.0)


class Lead(Base):
    __tablename__ = "leads"
    id = Column(String, primary_key=True)
    case_id = Column(String, ForeignKey("cases.id"))
    priority = Column(String)  # HIGH, MEDIUM, LOW
    title = Column(String)
    description = Column(Text)
    reason = Column(Text)
    sources = Column(String)  # comma-separated
    related_entities = Column(String)  # JSON string
    evidence_ids = Column(String)  # JSON string
    status = Column(String, default="open")
    created_at = Column(DateTime, default=datetime.utcnow)


class InvestigationEvent(Base):
    __tablename__ = "investigation_events"
    id = Column(String, primary_key=True)
    case_id = Column(String, ForeignKey("cases.id"))
    source = Column(String)  # CDR, BANKING, IPDR, SOCIAL
    event_type = Column(String)
    description = Column(Text)
    entities = Column(String)  # JSON
    timestamp = Column(DateTime)
    record_id = Column(String)
    record_type = Column(String)


class BridgeEntity(Base):
    __tablename__ = "bridge_entities"
    id = Column(String, primary_key=True)
    case_id = Column(String, ForeignKey("cases.id"))
    entity_id = Column(String)
    entity_type = Column(String)
    entity_name = Column(String)
    network_a_entities = Column(String)  # JSON
    network_b_entities = Column(String)  # JSON
    connection_count = Column(Integer)
    sources = Column(String)
    confidence = Column(Float)
    reason = Column(Text)
    detected_at = Column(DateTime, default=datetime.utcnow)
