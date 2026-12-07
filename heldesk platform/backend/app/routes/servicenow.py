from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import Optional
from app.services.servicenow_service import ServiceNowService

router = APIRouter(prefix="/api/servicenow", tags=["ServiceNow"])

class IncidentCreateRequest(BaseModel):
    short_description: str = Field(..., min_length=3)
    description: str = Field(..., min_length=5)
    category: Optional[str] = "Hardware"
    priority: Optional[str] = "Medium"

@router.post("/incidents")
def create_servicenow_incident(req: IncidentCreateRequest):
    return ServiceNowService.create_incident(
        short_description=req.short_description,
        description=req.description,
        category=req.category,
        priority=req.priority
    )

@router.get("/incidents/{id}")
def get_servicenow_incident(id: str):
    return ServiceNowService.get_incident(id)
