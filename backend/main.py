from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from seed import seed
from routers import cases, entities, graph, timeline, bridge, leads, evidence, reports

# Create tables
models.Base.metadata.create_all(bind=engine)

# Seed data
seed()

app = FastAPI(title="NEXUS AI API", version="1.0.0",
              description="Multi-Source Investigative Analytics Platform — Hackathon Prototype")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cases.router, prefix="/api/cases", tags=["Cases"])
app.include_router(entities.router, prefix="/api/entities", tags=["Entities"])
app.include_router(graph.router, prefix="/api/graph", tags=["Graph"])
app.include_router(timeline.router, prefix="/api/timeline", tags=["Timeline"])
app.include_router(bridge.router, prefix="/api/bridge", tags=["Bridge"])
app.include_router(leads.router, prefix="/api/leads", tags=["Leads"])
app.include_router(evidence.router, prefix="/api/evidence", tags=["Evidence"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])


@app.get("/api/dashboard")
def dashboard_stats(db=None):
    from database import SessionLocal
    from models import Case, Person, Lead, Relationship, InvestigationEvent
    from sqlalchemy import func
    db = SessionLocal()
    try:
        active_cases = db.query(Case).filter(Case.status == "active").count()
        total_entities = db.query(Person).count()
        cross_source_connections = db.query(Relationship).filter(Relationship.weight >= 3.0).count()
        total_leads = db.query(Lead).count()
        high_leads = db.query(Lead).filter(Lead.priority == "HIGH").count()
        recent_events = db.query(InvestigationEvent).order_by(
            InvestigationEvent.timestamp.desc()).limit(5).all()
        cases = db.query(Case).order_by(Case.opened_at.desc()).all()

        source_dist = {
            "CDR": db.query(InvestigationEvent).filter(InvestigationEvent.source == "CDR").count(),
            "BANKING": db.query(InvestigationEvent).filter(InvestigationEvent.source == "BANKING").count(),
            "IPDR": db.query(InvestigationEvent).filter(InvestigationEvent.source == "IPDR").count(),
            "SOCIAL": db.query(InvestigationEvent).filter(InvestigationEvent.source == "SOCIAL").count(),
        }

        return {
            "active_cases": active_cases,
            "total_entities": total_entities,
            "cross_source_connections": cross_source_connections,
            "total_leads": total_leads,
            "high_priority_leads": high_leads,
            "source_distribution": source_dist,
            "recent_activity": [
                {
                    "id": e.id, "source": e.source, "event_type": e.event_type,
                    "description": e.description, "timestamp": e.timestamp.isoformat(),
                    "case_id": e.case_id
                } for e in recent_events
            ],
            "cases": [
                {
                    "id": c.id, "case_number": c.case_number, "title": c.title,
                    "status": c.status, "priority": c.priority, "investigator": c.investigator,
                    "entity_count": c.entity_count, "record_count": c.record_count,
                    "lead_count": c.lead_count, "opened_at": c.opened_at.isoformat()
                } for c in cases
            ]
        }
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "NEXUS AI API is running", "version": "1.0.0",
            "note": "Synthetic/Simulated Data — Hackathon Prototype"}
