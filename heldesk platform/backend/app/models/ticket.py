from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class TicketCreate(BaseModel):
    employee_name: str = Field(..., min_length=2, example="John Doe")
    email: EmailStr = Field(..., example="john.doe@company.com")
    issue_title: str = Field(..., min_length=3, example="VPN connection fails on home Wi-Fi")
    issue_description: str = Field(..., min_length=5, example="Whenever I connect to the corporate VPN, it times out after 30 seconds.")

class TicketUpdate(BaseModel):
    status: Optional[str] = Field(None, example="In Progress") # Open, In Progress, Resolved, Closed
    category: Optional[str] = None
    priority: Optional[str] = None
    resolution_notes: Optional[str] = None
    assigned_to: Optional[str] = None

class TicketResponse(BaseModel):
    id: str
    ticket_id: str
    employee_name: str
    email: str
    issue_title: str
    issue_description: str
    category: str
    priority: str
    summary: str
    status: str
    servicenow_incident_number: Optional[str] = None
    created_at: str
    updated_at: str
    resolution_notes: Optional[str] = None
