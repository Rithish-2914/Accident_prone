from sqlalchemy import Column, Integer, String, Float, Text, DateTime
import datetime
from .database import Base
from pydantic import BaseModel
from typing import Optional

# SQLAlchemy Model
class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    type = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    notify_police = Column(Integer, default=0) # 0 for False, 1 for True
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

# Pydantic Schemas
class IncidentCreate(BaseModel):
    latitude: float
    longitude: float
    type: str
    severity: str
    notify_police: bool = False
    description: Optional[str] = None

class IncidentResponse(IncidentCreate):
    id: int
    created_at: datetime.datetime

    class Config:
        from_attributes = True
