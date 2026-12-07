from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.database import get_collections
from app.models.ticket import TicketCreate, TicketUpdate, TicketResponse
from app.services.ai_service import AIService
from app.services.servicenow_service import ServiceNowService

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])

def format_ticket(doc) -> dict:
    return {
        "id": str(doc.get("_id")),
        "ticket_id": doc.get("ticket_id", "TCK-UNKNOWN"),
        "employee_name": doc.get("employee_name", ""),
        "email": doc.get("email", ""),
        "issue_title": doc.get("issue_title", ""),
        "issue_description": doc.get("issue_description", ""),
        "category": doc.get("category", "Other"),
        "priority": doc.get("priority", "Medium"),
        "summary": doc.get("summary", ""),
        "status": doc.get("status", "Open"),
        "servicenow_incident_number": doc.get("servicenow_incident_number"),
        "created_at": doc.get("created_at", ""),
        "updated_at": doc.get("updated_at", ""),
        "resolution_notes": doc.get("resolution_notes")
    }

@router.post("", response_model=TicketResponse, status_code=201)
def create_ticket(ticket_in: TicketCreate):
    cols = get_collections()
    tickets_col = cols["tickets"]

    # 1. AI Analysis (Category, Priority, Summary)
    ai_result = AIService.classify_ticket(ticket_in.issue_title, ticket_in.issue_description)
    category = ai_result["category"]
    priority = ai_result["priority"]
    summary = ai_result["summary"]

    # 2. Generate Ticket Identifier
    count = tickets_col.count_documents({}) + 1
    ticket_id = f"TCK-{datetime.now().strftime('%Y%m')}-{count:04d}"

    # 3. ServiceNow Integration (Live or Mock Mode)
    now_res = ServiceNowService.create_incident(
        short_description=f"[{ticket_id}] {ticket_in.issue_title}",
        description=f"Employee: {ticket_in.employee_name} ({ticket_in.email})\n\n{ticket_in.issue_description}",
        category=category,
        priority=priority
    )
    snow_number = now_res.get("incident_number")

    now_iso = datetime.now().isoformat()
    doc = {
        "ticket_id": ticket_id,
        "employee_name": ticket_in.employee_name,
        "email": ticket_in.email,
        "issue_title": ticket_in.issue_title,
        "issue_description": ticket_in.issue_description,
        "category": category,
        "priority": priority,
        "summary": summary,
        "status": "Open",
        "servicenow_incident_number": snow_number,
        "servicenow_meta": now_res,
        "ai_meta": ai_result,
        "created_at": now_iso,
        "updated_at": now_iso,
        "resolution_notes": None
    }

    result = tickets_col.insert_one(doc)
    doc["_id"] = result.inserted_id
    return format_ticket(doc)

@router.get("", response_model=List[TicketResponse])
def get_tickets(
    status: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None
):
    cols = get_collections()
    query = {}
    if status and status != "All":
        query["status"] = status
    if category and category != "All":
        query["category"] = category
    if search:
        query["$or"] = [
            {"ticket_id": {"$regex": search, "$options": "i"}},
            {"issue_title": {"$regex": search, "$options": "i"}},
            {"employee_name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]

    docs = list(cols["tickets"].find(query).sort("created_at", -1))
    return [format_ticket(d) for d in docs]

@router.get("/{id}", response_model=TicketResponse)
def get_ticket(id: str):
    cols = get_collections()
    query = {}
    if ObjectId.is_valid(id):
        query = {"_id": ObjectId(id)}
    else:
        query = {"ticket_id": id}

    doc = cols["tickets"].find_one(query)
    if not doc:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return format_ticket(doc)

@router.put("/{id}", response_model=TicketResponse)
def update_ticket(id: str, update_in: TicketUpdate):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"ticket_id": id}

    existing = cols["tickets"].find_one(query)
    if not existing:
        raise HTTPException(status_code=404, detail="Ticket not found")

    updates = {"updated_at": datetime.now().isoformat()}
    if update_in.status:
        updates["status"] = update_in.status
    if update_in.category:
        updates["category"] = update_in.category
    if update_in.priority:
        updates["priority"] = update_in.priority
    if update_in.resolution_notes is not None:
        updates["resolution_notes"] = update_in.resolution_notes

    cols["tickets"].update_one(query, {"$set": updates})
    updated = cols["tickets"].find_one(query)
    return format_ticket(updated)

@router.delete("/{id}")
def delete_ticket(id: str):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"ticket_id": id}
    res = cols["tickets"].delete_one(query)
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return {"success": True, "message": f"Ticket {id} deleted successfully"}
