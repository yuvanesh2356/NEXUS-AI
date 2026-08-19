"""
Synthetic data seeder for NEXUS AI — Hackathon Prototype
All data is fictional/simulated. No real personal data used.
"""
from database import SessionLocal, engine, Base
from models import (
    Case, Person, Phone, BankAccount, Transaction,
    CDRRecord, IPActivity, SocialAccount, SocialActivity,
    Relationship, Lead, InvestigationEvent, BridgeEntity
)
from datetime import datetime, timedelta
import uuid

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(Case).first():
        print("Database already seeded.")
        db.close()
        return

    print("Seeding synthetic data...")

    # ─── CASE NX-2026-014 (Hero Demo Case) ───────────────────────────────────
    case1 = Case(
        id="case-001",
        case_number="NX-2026-014",
        title="Suspected Financial Network",
        description="Potential coordinated financial activity across multiple entities detected through cross-source analysis. Investigation initiated based on anomalous transaction patterns and communication clustering.",
        status="active",
        priority="critical",
        investigator="Inspector R. Sharma",
        opened_at=datetime(2026, 8, 15, 9, 0, 0),
        entity_count=7,
        record_count=42,
        lead_count=3
    )

    case2 = Case(
        id="case-002",
        case_number="NX-2026-009",
        title="Digital Footprint Anomaly",
        description="Unusual IP activity and social media bursts correlated with financial withdrawals.",
        status="review",
        priority="high",
        investigator="Inspector P. Gupta",
        opened_at=datetime(2026, 8, 10, 11, 30, 0),
        entity_count=4,
        record_count=18,
        lead_count=2
    )

    case3 = Case(
        id="case-003",
        case_number="NX-2026-021",
        title="Communication Cluster Alpha",
        description="Tight communication cluster identified across 6 phone numbers with no apparent organizational link.",
        status="active",
        priority="medium",
        investigator="Inspector K. Nair",
        opened_at=datetime(2026, 8, 18, 8, 0, 0),
        entity_count=6,
        record_count=28,
        lead_count=1
    )

    db.add_all([case1, case2, case3])
    db.flush()

    # ─── PERSONS ──────────────────────────────────────────────────────────────
    person_a = Person(id="person-001", name="Aryan Mehta", alias="A.M.", age=34,
                      location="Delhi", case_id="case-001", risk_score=7.2,
                      note="Primary subject. Network A anchor.")
    person_b = Person(id="person-002", name="Priya Sharma", alias="P.S.", age=29,
                      location="Mumbai", case_id="case-001", risk_score=5.8,
                      note="Network B anchor. Received funds.")
    person_c = Person(id="person-003", name="Rohan Das", alias="R.D.", age=41,
                      location="Pune", case_id="case-001", risk_score=9.1,
                      note="BRIDGE ENTITY — connects Network A and Network B through 3 data sources.")
    person_d = Person(id="person-004", name="Kavitha Menon", alias="K.M.", age=27,
                      location="Chennai", case_id="case-001", risk_score=3.2,
                      note="Peripheral contact. Low risk.")

    db.add_all([person_a, person_b, person_c, person_d])
    db.flush()

    # ─── PHONES ───────────────────────────────────────────────────────────────
    phone_a = Phone(id="phone-001", number="+91 90000-11111", owner_id="person-001",
                    carrier="Synthetic Telecom", case_id="case-001")
    phone_b = Phone(id="phone-002", number="+91 90000-22222", owner_id="person-002",
                    carrier="Synthetic Telecom", case_id="case-001")
    phone_c = Phone(id="phone-003", number="+91 90000-33333", owner_id="person-003",
                    carrier="Synthetic Mobile", case_id="case-001")
    phone_d = Phone(id="phone-004", number="+91 90000-44444", owner_id="person-004",
                    carrier="Synthetic Mobile", case_id="case-001")

    db.add_all([phone_a, phone_b, phone_c, phone_d])
    db.flush()

    # ─── BANK ACCOUNTS ────────────────────────────────────────────────────────
    acc_a = BankAccount(id="acc-001", account_number="AC-1001", owner_id="person-001",
                        bank_name="Synthetic Bank Ltd.", account_type="savings", case_id="case-001")
    acc_b = BankAccount(id="acc-002", account_number="AC-1002", owner_id="person-002",
                        bank_name="Simulated National Bank", account_type="current", case_id="case-001")
    acc_c = BankAccount(id="acc-003", account_number="AC-1003", owner_id="person-003",
                        bank_name="Synthetic Bank Ltd.", account_type="savings", case_id="case-001")
    acc_d = BankAccount(id="acc-004", account_number="AC-1004", owner_id="person-004",
                        bank_name="Fictitious Finance Corp.", account_type="savings", case_id="case-001")

    db.add_all([acc_a, acc_b, acc_c, acc_d])
    db.flush()

    # ─── SOCIAL ACCOUNTS ──────────────────────────────────────────────────────
    social_a = SocialAccount(id="soc-001", handle="@entity_aryan", platform="SynthBook",
                             owner_id="person-001", case_id="case-001")
    social_b = SocialAccount(id="soc-002", handle="@priya_s_official", platform="SynthBook",
                             owner_id="person-002", case_id="case-001")
    social_c = SocialAccount(id="soc-003", handle="@shadow_trace", platform="SynthBook",
                             owner_id="person-003", case_id="case-001")

    db.add_all([social_a, social_b, social_c])
    db.flush()

    # ─── HERO CASE TIMELINE (2026-08-15) ──────────────────────────────────────
    base_dt = datetime(2026, 8, 15, 10, 0, 0)

    # CDR Records
    cdr1 = CDRRecord(id="cdr-001", caller_phone="phone-001", receiver_phone="+91 90000-33333",
                     timestamp=base_dt + timedelta(minutes=5), duration_seconds=134,
                     call_type="outgoing", tower_location="Connaught Place, Delhi", case_id="case-001")
    cdr2 = CDRRecord(id="cdr-002", caller_phone="phone-003", receiver_phone="+91 90000-22222",
                     timestamp=base_dt + timedelta(minutes=75), duration_seconds=87,
                     call_type="outgoing", tower_location="Shivajinagar, Pune", case_id="case-001")
    cdr3 = CDRRecord(id="cdr-003", caller_phone="phone-001", receiver_phone="+91 90000-44444",
                     timestamp=base_dt - timedelta(days=2, hours=3), duration_seconds=210,
                     call_type="outgoing", tower_location="Connaught Place, Delhi", case_id="case-001")
    cdr4 = CDRRecord(id="cdr-004", caller_phone="phone-004", receiver_phone="+91 90000-33333",
                     timestamp=base_dt - timedelta(days=1, hours=5), duration_seconds=45,
                     call_type="outgoing", tower_location="T. Nagar, Chennai", case_id="case-001")

    db.add_all([cdr1, cdr2, cdr3, cdr4])

    # Transactions
    txn1 = Transaction(id="txn-001", from_account="acc-001", to_account="acc-003",
                       amount=48000, timestamp=base_dt + timedelta(minutes=18),
                       note="Fund transfer — reference: INV-2088", case_id="case-001", flagged=True)
    txn2 = Transaction(id="txn-002", from_account="acc-003", to_account="acc-002",
                       amount=47500, timestamp=base_dt + timedelta(minutes=62),
                       note="Onward transfer — no reference", case_id="case-001", flagged=True)
    txn3 = Transaction(id="txn-003", from_account="acc-002", to_account="acc-004",
                       amount=12000, timestamp=base_dt + timedelta(hours=3, minutes=15),
                       note="Bill settlement", case_id="case-001", flagged=False)
    txn4 = Transaction(id="txn-004", from_account="acc-001", to_account="acc-003",
                       amount=22000, timestamp=base_dt - timedelta(days=5),
                       note="Prior transfer — reference: INV-2044", case_id="case-001", flagged=True)

    db.add_all([txn1, txn2, txn3, txn4])

    # IP Activities
    ip1 = IPActivity(id="ip-001", ip_address="10.10.10.5", activity_type="Banking Portal Access",
                     target_url="syntheticbank.local/accounts/AC-1003",
                     timestamp=base_dt + timedelta(minutes=26),
                     person_id="person-003", case_id="case-001")
    ip2 = IPActivity(id="ip-002", ip_address="10.10.10.5", activity_type="Social Media Login",
                     target_url="synthbook.local/login",
                     timestamp=base_dt + timedelta(minutes=38),
                     person_id="person-003", case_id="case-001")
    ip3 = IPActivity(id="ip-003", ip_address="10.10.10.12", activity_type="Banking Portal Access",
                     target_url="syntheticbank.local/accounts/AC-1001",
                     timestamp=base_dt - timedelta(days=1, hours=2),
                     person_id="person-001", case_id="case-001")
    ip4 = IPActivity(id="ip-004", ip_address="10.10.10.5", activity_type="Encrypted Data Transfer",
                     target_url="unknown-endpoint.local",
                     timestamp=base_dt + timedelta(minutes=55),
                     person_id="person-003", case_id="case-001")

    db.add_all([ip1, ip2, ip3, ip4])

    # Social Activities
    sa1 = SocialActivity(id="sa-001", account_id="soc-003", activity_type="login",
                         content="Account session started", timestamp=base_dt + timedelta(minutes=41),
                         location="Pune", case_id="case-001")
    sa2 = SocialActivity(id="sa-002", account_id="soc-003", activity_type="post",
                         content="[Encrypted/private content — not publicly visible]",
                         timestamp=base_dt + timedelta(minutes=44),
                         location="Pune", case_id="case-001")
    sa3 = SocialActivity(id="sa-003", account_id="soc-001", activity_type="post",
                         content="[Public post — no investigative relevance detected]",
                         timestamp=base_dt - timedelta(hours=2),
                         location="Delhi", case_id="case-001")
    sa4 = SocialActivity(id="sa-004", account_id="soc-002", activity_type="login",
                         content="Account session started",
                         timestamp=base_dt + timedelta(minutes=68),
                         location="Mumbai", case_id="case-001")

    db.add_all([sa1, sa2, sa3, sa4])

    # ─── RELATIONSHIPS ────────────────────────────────────────────────────────
    rels = [
        Relationship(id="rel-001", entity_a_id="person-001", entity_a_type="Person",
                     entity_b_id="phone-001", entity_b_type="Phone",
                     relationship_type="OWNS", source="CDR", timestamp=base_dt, case_id="case-001"),
        Relationship(id="rel-002", entity_a_id="phone-001", entity_a_type="Phone",
                     entity_b_id="phone-003", entity_b_type="Phone",
                     relationship_type="CALLED", source="CDR",
                     timestamp=base_dt + timedelta(minutes=5), case_id="case-001", weight=3.0),
        Relationship(id="rel-003", entity_a_id="acc-001", entity_a_type="BankAccount",
                     entity_b_id="acc-003", entity_b_type="BankAccount",
                     relationship_type="TRANSFERRED", source="BANKING",
                     timestamp=base_dt + timedelta(minutes=18), case_id="case-001", weight=4.0),
        Relationship(id="rel-004", entity_a_id="acc-003", entity_a_type="BankAccount",
                     entity_b_id="acc-002", entity_b_type="BankAccount",
                     relationship_type="TRANSFERRED", source="BANKING",
                     timestamp=base_dt + timedelta(minutes=62), case_id="case-001", weight=4.0),
        Relationship(id="rel-005", entity_a_id="person-003", entity_a_type="Person",
                     entity_b_id="ip-001", entity_b_type="IPActivity",
                     relationship_type="ACCESSED", source="IPDR",
                     timestamp=base_dt + timedelta(minutes=26), case_id="case-001", weight=2.5),
        Relationship(id="rel-006", entity_a_id="soc-003", entity_a_type="SocialAccount",
                     entity_b_id="person-003", entity_b_type="Person",
                     relationship_type="ASSOCIATED_WITH", source="SOCIAL",
                     timestamp=base_dt + timedelta(minutes=41), case_id="case-001", weight=2.0),
        Relationship(id="rel-007", entity_a_id="phone-003", entity_a_type="Phone",
                     entity_b_id="phone-002", entity_b_type="Phone",
                     relationship_type="CALLED", source="CDR",
                     timestamp=base_dt + timedelta(minutes=75), case_id="case-001", weight=3.0),
        Relationship(id="rel-008", entity_a_id="person-001", entity_a_type="Person",
                     entity_b_id="acc-001", entity_b_type="BankAccount",
                     relationship_type="OWNS", source="BANKING", timestamp=base_dt, case_id="case-001"),
        Relationship(id="rel-009", entity_a_id="person-002", entity_a_type="Person",
                     entity_b_id="acc-002", entity_b_type="BankAccount",
                     relationship_type="OWNS", source="BANKING", timestamp=base_dt, case_id="case-001"),
        Relationship(id="rel-010", entity_a_id="person-003", entity_a_type="Person",
                     entity_b_id="acc-003", entity_b_type="BankAccount",
                     relationship_type="OWNS", source="BANKING", timestamp=base_dt, case_id="case-001"),
        Relationship(id="rel-011", entity_a_id="person-003", entity_a_type="Person",
                     entity_b_id="phone-003", entity_b_type="Phone",
                     relationship_type="OWNS", source="CDR", timestamp=base_dt, case_id="case-001"),
        Relationship(id="rel-012", entity_a_id="person-002", entity_a_type="Person",
                     entity_b_id="phone-002", entity_b_type="Phone",
                     relationship_type="OWNS", source="CDR", timestamp=base_dt, case_id="case-001"),
    ]
    db.add_all(rels)

    # ─── INVESTIGATION EVENTS (for RECON timeline) ────────────────────────────
    events = [
        InvestigationEvent(id="evt-001", case_id="case-001", source="CDR",
                           event_type="Call",
                           description="Aryan Mehta (+91 90000-11111) called +91 90000-33333 — 2m 14s",
                           entities='["person-001","phone-001","phone-003"]',
                           timestamp=base_dt + timedelta(minutes=5),
                           record_id="cdr-001", record_type="CDRRecord"),
        InvestigationEvent(id="evt-002", case_id="case-001", source="BANKING",
                           event_type="Transaction",
                           description="₹48,000 transferred from AC-1001 (Aryan Mehta) → AC-1003 (Rohan Das)",
                           entities='["person-001","person-003","acc-001","acc-003"]',
                           timestamp=base_dt + timedelta(minutes=18),
                           record_id="txn-001", record_type="Transaction"),
        InvestigationEvent(id="evt-003", case_id="case-001", source="IPDR",
                           event_type="Network Activity",
                           description="IP 10.10.10.5 accessed Banking Portal — Account AC-1003",
                           entities='["person-003","ip-001"]',
                           timestamp=base_dt + timedelta(minutes=26),
                           record_id="ip-001", record_type="IPActivity"),
        InvestigationEvent(id="evt-004", case_id="case-001", source="IPDR",
                           event_type="Network Activity",
                           description="IP 10.10.10.5 — Social media platform login detected",
                           entities='["person-003","ip-002"]',
                           timestamp=base_dt + timedelta(minutes=38),
                           record_id="ip-002", record_type="IPActivity"),
        InvestigationEvent(id="evt-005", case_id="case-001", source="SOCIAL",
                           event_type="Account Activity",
                           description="@shadow_trace account session initiated — location: Pune",
                           entities='["person-003","soc-003"]',
                           timestamp=base_dt + timedelta(minutes=41),
                           record_id="sa-001", record_type="SocialActivity"),
        InvestigationEvent(id="evt-006", case_id="case-001", source="SOCIAL",
                           event_type="Post Activity",
                           description="@shadow_trace — private content posted (content restricted)",
                           entities='["person-003","soc-003"]',
                           timestamp=base_dt + timedelta(minutes=44),
                           record_id="sa-002", record_type="SocialActivity"),
        InvestigationEvent(id="evt-007", case_id="case-001", source="IPDR",
                           event_type="Network Activity",
                           description="IP 10.10.10.5 — Encrypted data transfer to unknown endpoint",
                           entities='["person-003","ip-004"]',
                           timestamp=base_dt + timedelta(minutes=55),
                           record_id="ip-004", record_type="IPActivity"),
        InvestigationEvent(id="evt-008", case_id="case-001", source="BANKING",
                           event_type="Transaction",
                           description="₹47,500 transferred from AC-1003 (Rohan Das) → AC-1002 (Priya Sharma)",
                           entities='["person-003","person-002","acc-003","acc-002"]',
                           timestamp=base_dt + timedelta(minutes=62),
                           record_id="txn-002", record_type="Transaction"),
        InvestigationEvent(id="evt-009", case_id="case-001", source="SOCIAL",
                           event_type="Account Activity",
                           description="@priya_s_official account session initiated — location: Mumbai",
                           entities='["person-002","soc-002"]',
                           timestamp=base_dt + timedelta(minutes=68),
                           record_id="sa-004", record_type="SocialActivity"),
        InvestigationEvent(id="evt-010", case_id="case-001", source="CDR",
                           event_type="Call",
                           description="Rohan Das (+91 90000-33333) called Priya Sharma (+91 90000-22222) — 1m 27s",
                           entities='["person-003","person-002","phone-003","phone-002"]',
                           timestamp=base_dt + timedelta(minutes=75),
                           record_id="cdr-002", record_type="CDRRecord"),
    ]
    db.add_all(events)

    # ─── LEADS ────────────────────────────────────────────────────────────────
    leads = [
        Lead(id="lead-001", case_id="case-001", priority="HIGH",
             title="Cross-source bridge entity detected connecting two financial networks",
             description="Entity 'Rohan Das' (AC-1003 / +91 90000-33333 / @shadow_trace) appears to act as a conduit between Network A (Aryan Mehta) and Network B (Priya Sharma) across CDR, Banking, and Social data sources.",
             reason="Phone +91 90000-33333 received call from Aryan Mehta (CDR). AC-1003 received ₹48,000 from AC-1001 and immediately transferred ₹47,500 to AC-1002 (Banking). IP 10.10.10.5 accessed banking portal post-transfer (IPDR). @shadow_trace became active within 3 minutes of the transfer (Social).",
             sources="CDR,BANKING,IPDR,SOCIAL",
             related_entities='["person-003","person-001","person-002","acc-003","phone-003","soc-003"]',
             evidence_ids='["cdr-001","txn-001","txn-002","ip-001","sa-001"]',
             status="open"),
        Lead(id="lead-002", case_id="case-001", priority="MEDIUM",
             title="Rapid sequential fund movement — potential layering pattern",
             description="₹48,000 transferred into AC-1003 and ₹47,500 transferred out within 44 minutes. Pattern consistent with financial layering. Requires investigator review.",
             reason="Time delta between incoming and outgoing transfer: 44 minutes. Amount difference: ₹500. No transaction reference on outgoing transfer.",
             sources="BANKING",
             related_entities='["person-003","acc-003","acc-001","acc-002"]',
             evidence_ids='["txn-001","txn-002"]',
             status="open"),
        Lead(id="lead-003", case_id="case-001", priority="LOW",
             title="Social account activation correlated with IP and banking activity",
             description="@shadow_trace (Rohan Das) social account activated 15 minutes after banking portal access from same IP. Temporal proximity warrants review.",
             reason="IP 10.10.10.5 accessed banking portal at 10:26. Social login from same session at 10:38. @shadow_trace post at 10:44. All from Pune geolocation.",
             sources="SOCIAL,IPDR",
             related_entities='["person-003","soc-003","ip-001","ip-002"]',
             evidence_ids='["ip-001","ip-002","sa-001","sa-002"]',
             status="open"),
    ]
    db.add_all(leads)

    # ─── BRIDGE ENTITY ────────────────────────────────────────────────────────
    bridge = BridgeEntity(
        id="bridge-001",
        case_id="case-001",
        entity_id="person-003",
        entity_type="Person",
        entity_name="Rohan Das",
        network_a_entities='["person-001","phone-001","acc-001"]',
        network_b_entities='["person-002","phone-002","acc-002"]',
        connection_count=6,
        sources="CDR,BANKING,IPDR,SOCIAL",
        confidence=0.91,
        reason="Rohan Das connects Network A (Aryan Mehta) and Network B (Priya Sharma) through: (1) CDR — received call from Aryan's phone; (2) Banking — received ₹48,000 from AC-1001, forwarded ₹47,500 to AC-1002; (3) IPDR — IP 10.10.10.5 accessed banking portal post-transfer; (4) Social — @shadow_trace activated within 3 minutes of transfer confirmation. Temporal proximity across all 4 sources within 70-minute window.",
        detected_at=datetime(2026, 8, 15, 11, 30, 0)
    )
    db.add(bridge)

    db.commit()
    print("[OK] Synthetic data seeded successfully.")
    db.close()


if __name__ == "__main__":
    seed()
