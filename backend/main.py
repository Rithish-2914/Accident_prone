from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List
import os

from . import models, database

# Create DB tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Accident-Prone Area Heatmap API")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# API Endpoints
@app.post("/report", response_model=models.IncidentResponse)
def report_incident(incident: models.IncidentCreate, db: Session = Depends(get_db)):
    if incident.notify_police:
        print(f"🚨 [POLICE DISPATCH INITIATED] \n=> Type: {incident.type} ({incident.severity} Severity)\n=> Location: {incident.latitude}, {incident.longitude}\n=> Units have been dispatched immediately!\n")

    db_incident = models.Incident(
        latitude=incident.latitude,
        longitude=incident.longitude,
        type=incident.type,
        severity=incident.severity,
        notify_police=incident.notify_police,
        description=incident.description
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident

@app.get("/incidents", response_model=List[models.IncidentResponse])
def get_incidents(db: Session = Depends(get_db)):
    return db.query(models.Incident).all()

# Serve Frontend static files
frontend_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.exists(frontend_dir):
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
