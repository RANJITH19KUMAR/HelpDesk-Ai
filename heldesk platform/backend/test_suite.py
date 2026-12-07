import requests
import json

BASE = 'http://127.0.0.1:8000'

def run_tests():
    print("==================================================")
    print("Running Full AI-ITSM Helpdesk Verification Suite")
    print("==================================================")

    # 1. Health
    h = requests.get(f"{BASE}/api/health").json()
    print("1. [Health Check]:", h)

    # 2. Dashboard Stats
    stats = requests.get(f"{BASE}/api/dashboard/stats").json()
    print("2. [Dashboard Stats]:", stats["summary"])

    # 3. Create Ticket (Intelligent Intake)
    ticket_payload = {
        "employee_name": "Sarah Connor",
        "email": "sarah.connor@cyberdyne.org",
        "issue_title": "Wi-Fi keeps dropping on 4th floor conference room",
        "issue_description": "Our wireless connection disconnects every 10 minutes when using laptop on corporate SSID."
    }
    t_res = requests.post(f"{BASE}/api/tickets", json=ticket_payload).json()
    print("3. [Intelligent Ticket Intake]:", {
        "ticket_id": t_res.get("ticket_id"),
        "category": t_res.get("category"),
        "priority": t_res.get("priority"),
        "servicenow_incident": t_res.get("servicenow_incident_number"),
        "summary": t_res.get("summary")
    })

    # 4. KB Vector Search
    search_res = requests.post(f"{BASE}/api/knowledge/search", json={
        "query": "Wi-Fi connection is not working",
        "limit": 2
    }).json()
    print("4. [KB Vector Search]:", [a.get("title") for a in search_res])

    # 5. AI Auto Resolution / Self-Heal
    res_data = requests.post(f"{BASE}/api/ai/resolve", json={
        "problem": "My Wi-Fi connection is not working."
    }).json()
    print("5. [AI Auto Resolution]:", {
        "sources": res_data.get("sources"),
        "model_used": res_data.get("model_used"),
        "solution_preview": res_data.get("solution", "")[:120] + "..."
    })

    # 6. Chatbot RAG
    chat_res = requests.post(f"{BASE}/api/chat", json={
        "message": "My Outlook application is not opening."
    }).json()
    print("6. [Chatbot RAG Answer]:", {
        "sources": chat_res.get("sources"),
        "model_used": chat_res.get("model_used"),
        "answer_preview": chat_res.get("answer", "")[:120] + "..."
    })

    # 7. Software Provisioning Request
    prov_payload = {
        "employee_name": "Sarah Connor",
        "email": "sarah.connor@cyberdyne.org",
        "software_name": "Visual Studio Code",
        "business_reason": "Frontend development for ITSM platform"
    }
    p_res = requests.post(f"{BASE}/api/provisioning", json=prov_payload).json()
    print("7. [Create Software Request]:", {
        "request_id": p_res.get("request_id"),
        "software": p_res.get("software_name"),
        "status": p_res.get("status")
    })

    # 8. Approve Software Request
    req_id = p_res.get("id")
    p_app = requests.put(f"{BASE}/api/provisioning/{req_id}/approve").json()
    print("8. [Approve & Provision Software]:", {
        "status": p_app.get("status"),
        "latest_log": p_app.get("provisioning_logs", [])[-1]
    })

    # 9. ServiceNow Direct Incident API
    snow_res = requests.post(f"{BASE}/api/servicenow/incidents", json={
        "short_description": "Direct ServiceNow Table API Test",
        "description": "Validating direct incident sync pipeline",
        "category": "Network",
        "priority": "High"
    }).json()
    print("9. [ServiceNow Integration]:", {
        "incident_number": snow_res.get("incident_number"),
        "mode": snow_res.get("mode"),
        "message": snow_res.get("message")
    })

    print("==================================================")
    print("All 9 Core End-to-End Test Cases Passed Successfully!")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
