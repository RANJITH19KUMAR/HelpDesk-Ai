from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.database import get_collections
from app.models.provisioning import ProvisioningCreate, ProvisioningResponse

router = APIRouter(prefix="/api/provisioning", tags=["Software Provisioning"])

def format_req(doc) -> dict:
    return {
        "id": str(doc.get("_id")),
        "request_id": doc.get("request_id", "PRV-UNKNOWN"),
        "employee_name": doc.get("employee_name", ""),
        "email": doc.get("email", ""),
        "software_name": doc.get("software_name", ""),
        "business_reason": doc.get("business_reason", ""),
        "status": doc.get("status", "Pending"),
        "created_at": doc.get("created_at", ""),
        "updated_at": doc.get("updated_at", ""),
        "provisioning_logs": doc.get("provisioning_logs", [])
    }

@router.post("", response_model=ProvisioningResponse, status_code=201)
def create_software_request(req_in: ProvisioningCreate):
    cols = get_collections()
    count = cols["provisioning_requests"].count_documents({}) + 1
    request_id = f"PRV-{datetime.now().strftime('%Y%m')}-{count:04d}"
    now_iso = datetime.now().isoformat()

    doc = {
        "request_id": request_id,
        "employee_name": req_in.employee_name,
        "email": req_in.email,
        "software_name": req_in.software_name,
        "business_reason": req_in.business_reason,
        "status": "Pending",
        "created_at": now_iso,
        "updated_at": now_iso,
        "provisioning_logs": [f"Request submitted on {now_iso[:10]}. Awaiting IT Administrator review."]
    }

    res = cols["provisioning_requests"].insert_one(doc)
    doc["_id"] = res.inserted_id
    return format_req(doc)

@router.get("", response_model=List[ProvisioningResponse])
def get_software_requests(status: Optional[str] = None):
    cols = get_collections()
    query = {}
    if status and status != "All":
        query["status"] = status
    docs = list(cols["provisioning_requests"].find(query).sort("created_at", -1))
    return [format_req(d) for d in docs]

@router.put("/{id}/approve", response_model=ProvisioningResponse)
def approve_software_request(id: str):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"request_id": id}

    req = cols["provisioning_requests"].find_one(query)
    if not req:
        raise HTTPException(status_code=404, detail="Software request not found")

    sw = req.get("software_name", "Software")
    now_iso = datetime.now().isoformat()

    # Simulated automated provisioning workflow
    logs = req.get("provisioning_logs", [])
    logs.append(f"[{now_iso[11:19]}] IT Administrator approved the request.")
    logs.append(f"[{now_iso[11:19]}] Automated Engine: Validating enterprise software license pool for '{sw}'.")
    logs.append(f"[{now_iso[11:19]}] Automated Engine: Target endpoint agent verified. Dispatching silent installation payload.")
    logs.append(f"[{now_iso[11:19]}] Automated Engine: Application installation verified. Registry policies applied.")
    logs.append(f"[{now_iso[11:19]}] Provisioning Completed: '{sw}' is now available for {req.get('email')}.")

    updates = {
        "status": "Provisioned",
        "updated_at": now_iso,
        "provisioning_logs": logs
    }

    cols["provisioning_requests"].update_one(query, {"$set": updates})
    updated = cols["provisioning_requests"].find_one(query)
    return format_req(updated)

@router.put("/{id}/reject", response_model=ProvisioningResponse)
def reject_software_request(id: str, reason: Optional[str] = "Request does not meet current organizational policy."):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"request_id": id}

    req = cols["provisioning_requests"].find_one(query)
    if not req:
        raise HTTPException(status_code=404, detail="Software request not found")

    now_iso = datetime.now().isoformat()
    logs = req.get("provisioning_logs", [])
    logs.append(f"[{now_iso[11:19]}] IT Administrator rejected request. Reason: {reason}")

    updates = {
        "status": "Rejected",
        "updated_at": now_iso,
        "provisioning_logs": logs
    }

    cols["provisioning_requests"].update_one(query, {"$set": updates})
    updated = cols["provisioning_requests"].find_one(query)
    return format_req(updated)
