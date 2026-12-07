from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class ProvisioningCreate(BaseModel):
    employee_name: str = Field(..., min_length=2, example="Alice Smith")
    email: EmailStr = Field(..., example="alice.smith@company.com")
    software_name: str = Field(..., example="Visual Studio Code")
    business_reason: str = Field(..., min_length=5, example="Required for frontend React development tasks.")

class ProvisioningResponse(BaseModel):
    id: str
    request_id: str
    employee_name: str
    email: str
    software_name: str
    business_reason: str
    status: str # Pending, Approved, Rejected, Provisioned
    created_at: str
    updated_at: str
    provisioning_logs: Optional[List[str]] = []
