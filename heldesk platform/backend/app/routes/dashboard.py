from fastapi import APIRouter
from app.database import get_collections

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_dashboard_stats():
    """
    Returns real-time dashboard analytics aggregated directly from MongoDB.
    """
    cols = get_collections()
    tickets_col = cols["tickets"]
    prov_col = cols["provisioning_requests"]
    kb_col = cols["knowledge_articles"]

    # 1. Counts
    total_tickets = tickets_col.count_documents({})
    open_tickets = tickets_col.count_documents({"status": "Open"})
    in_progress_tickets = tickets_col.count_documents({"status": "In Progress"})
    resolved_tickets = tickets_col.count_documents({"status": {"$in": ["Resolved", "Closed"]}})
    
    pending_provisioning = prov_col.count_documents({"status": "Pending"})
    total_knowledge_articles = kb_col.count_documents({})

    # 2. Priority Distribution
    priorities = ["Critical", "High", "Medium", "Low"]
    priority_counts = {}
    for p in priorities:
        priority_counts[p] = tickets_col.count_documents({"priority": p})

    # 3. Category Distribution
    categories = ["Hardware", "Software", "Network", "Access", "Email", "Other"]
    category_counts = {}
    for c in categories:
        category_counts[c] = tickets_col.count_documents({"category": c})

    # 4. Status Breakdown
    statuses = ["Open", "In Progress", "Resolved", "Closed"]
    status_counts = {}
    for s in statuses:
        status_counts[s] = tickets_col.count_documents({"status": s})

    # 5. Recent Tickets (Top 5)
    recent_tickets_raw = list(tickets_col.find().sort("created_at", -1).limit(5))
    recent_tickets = []
    for t in recent_tickets_raw:
        recent_tickets.append({
            "id": str(t.get("_id")),
            "ticket_id": t.get("ticket_id"),
            "employee_name": t.get("employee_name"),
            "issue_title": t.get("issue_title"),
            "category": t.get("category"),
            "priority": t.get("priority"),
            "status": t.get("status"),
            "servicenow_incident_number": t.get("servicenow_incident_number"),
            "created_at": t.get("created_at")
        })

    # 6. Recent Provisioning Requests (Top 5)
    recent_prov_raw = list(prov_col.find().sort("created_at", -1).limit(5))
    recent_requests = []
    for r in recent_prov_raw:
        recent_requests.append({
            "id": str(r.get("_id")),
            "request_id": r.get("request_id"),
            "employee_name": r.get("employee_name"),
            "software_name": r.get("software_name"),
            "status": r.get("status"),
            "created_at": r.get("created_at")
        })

    return {
        "summary": {
            "total_tickets": total_tickets,
            "open_tickets": open_tickets,
            "in_progress_tickets": in_progress_tickets,
            "resolved_tickets": resolved_tickets,
            "pending_requests": pending_provisioning,
            "knowledge_articles_count": total_knowledge_articles
        },
        "priority_distribution": priority_counts,
        "category_distribution": category_counts,
        "status_distribution": status_counts,
        "recent_tickets": recent_tickets,
        "recent_requests": recent_requests
    }
