from datetime import datetime
from app.database import get_collections
from app.services.rag_service import RAGService

SAMPLE_KB_ARTICLES = [
    {
        "article_id": "KB-0001",
        "title": "Wi-Fi Connection and Network Troubleshooting",
        "category": "Network",
        "description": "Comprehensive guide for diagnosing and fixing wireless network connectivity failures and drops.",
        "solution_steps": "1. Turn your device's Wi-Fi adapter off, wait 10 seconds, and turn it back on.\n2. Open Command Prompt and type 'ipconfig /flushdns' then press Enter.\n3. Forget the 'Corp-Secure-WiFi' network from Network Settings and reconnect with your domain credentials.\n4. If using a home router, restart the modem/router.\n5. If the issue persists, contact IT Service Desk with your MAC address."
    },
    {
        "article_id": "KB-0002",
        "title": "Microsoft Outlook Not Opening or Freezing on Startup",
        "category": "Email",
        "description": "Steps to resolve Outlook hanging on 'Loading Profile' or crashing immediately upon launch.",
        "solution_steps": "1. Press Windows Key + R, type 'outlook.exe /safe' and press Enter to launch Outlook in Safe Mode.\n2. Go to File > Options > Add-ins and disable third-party COM Add-ins.\n3. Close Outlook, navigate to Task Manager, and kill any lingering 'OUTLOOK.EXE' processes.\n4. Run Quick Repair: Open Windows Settings > Apps > Installed apps > Microsoft 365 > Modify > Quick Repair.\n5. Restart your workstation."
    },
    {
        "article_id": "KB-0003",
        "title": "Corporate VPN Connection Timeout and Authentication Errors",
        "category": "Network",
        "description": "Troubleshooting GlobalProtect / Cisco AnyConnect VPN failures when working remotely.",
        "solution_steps": "1. Verify that your home internet is working by loading standard web pages.\n2. Open Authenticator on your mobile phone and approve the latest MFA challenge.\n3. In the VPN client, select the secondary portal gateway (e.g., vpn-west.company.com).\n4. Reset winsock catalog by opening PowerShell as admin and running 'netsh winsock reset'.\n5. Restart your computer and reconnect."
    },
    {
        "article_id": "KB-0004",
        "title": "Domain Password Reset and Multi-Factor Authentication (MFA) Setup",
        "category": "Access",
        "description": "Self-service procedure to unlock user accounts or reset expired domain passwords.",
        "solution_steps": "1. Navigate to the self-service portal at https://passwordreset.company.com.\n2. Enter your corporate email and complete the Microsoft Authenticator or SMS verification.\n3. Choose a new password meeting the complexity policy: at least 12 characters, uppercase, lowercase, numbers, and symbols.\n4. Wait 2 minutes for Active Directory synchronization across all regional domain controllers.\n5. Lock and unlock your computer with the new password."
    },
    {
        "article_id": "KB-0005",
        "title": "Office Printer Offline and Print Queue Clearing",
        "category": "Hardware",
        "description": "Guide to resolving printer offline errors and clearing jammed spooler print jobs in Windows.",
        "solution_steps": "1. Open Windows Run (Win + R), type 'services.msc' and press Enter.\n2. Locate 'Print Spooler' service, right-click, and select Stop.\n3. Open Windows Explorer and navigate to 'C:\\Windows\\System32\\spool\\PRINTERS'. Delete all pending files inside this folder.\n4. Return to Services, right-click 'Print Spooler' and select Start.\n5. Verify that the printer shows 'Ready' in Printers & Scanners settings."
    },
    {
        "article_id": "KB-0006",
        "title": "Visual Studio Code and Development Environment Configuration",
        "category": "Software",
        "description": "Standard setup instructions and policy compliance for developer workstations.",
        "solution_steps": "1. Request approval via Software Provisioning portal for Visual Studio Code.\n2. Ensure corporate proxy environment variables (HTTP_PROXY, HTTPS_PROXY) are configured if required.\n3. Install approved extensions from enterprise marketplace only.\n4. Verify Git executable path in Settings: terminal.integrated.shell.windows."
    }
]

SAMPLE_TICKETS = [
    {
        "ticket_id": "TCK-2026-0001",
        "employee_name": "Sarah Connor",
        "email": "sarah.connor@cyberdyne.org",
        "issue_title": "Intermittent Wi-Fi drops in 4th floor conference room",
        "issue_description": "During team sprint meetings, our laptops continuously lose Wi-Fi connection and cannot re-authenticate for 5-10 minutes.",
        "category": "Network",
        "priority": "High",
        "summary": "Wi-Fi disconnection occurring regularly in 4th floor conference room.",
        "status": "In Progress",
        "servicenow_incident_number": "INC0049210",
        "created_at": "2026-11-01T09:30:00",
        "updated_at": "2026-11-01T10:15:00",
        "resolution_notes": "Network engineering investigating access point AP-402."
    },
    {
        "ticket_id": "TCK-2026-0002",
        "employee_name": "David Miller",
        "email": "david.miller@company.com",
        "issue_title": "Outlook crashes every time I open meeting invites",
        "issue_description": "Whenever I click on an email containing a calendar invite or Teams meeting link, Outlook freezes and closes unexpectedly.",
        "category": "Email",
        "priority": "Medium",
        "summary": "Outlook application crashing when opening meeting invitations.",
        "status": "Open",
        "servicenow_incident_number": "INC0049215",
        "created_at": "2026-11-02T11:15:00",
        "updated_at": "2026-11-02T11:15:00",
        "resolution_notes": None
    },
    {
        "ticket_id": "TCK-2026-0003",
        "employee_name": "Elena Rostova",
        "email": "elena.rostova@techcorp.io",
        "issue_title": "Second monitor not detected through USB-C docking station",
        "issue_description": "My Dell docking station only projects display to the primary screen. The DisplayPort monitor shows 'No Signal'.",
        "category": "Hardware",
        "priority": "Low",
        "summary": "External monitor display signal failure through USB-C dock.",
        "status": "Resolved",
        "servicenow_incident_number": "INC0049180",
        "created_at": "2026-10-30T14:20:00",
        "updated_at": "2026-10-31T09:00:00",
        "resolution_notes": "Updated DisplayLink docking firmware and power cycled the monitor."
    }
]

SAMPLE_PROVISIONING = [
    {
        "request_id": "PRV-2026-0001",
        "employee_name": "Alex Jenkins",
        "email": "alex.jenkins@company.com",
        "software_name": "Visual Studio Code",
        "business_reason": "Required for building the new cloud automation scripts and web UI frontend.",
        "status": "Provisioned",
        "created_at": "2026-11-01T08:00:00",
        "updated_at": "2026-11-01T08:05:00",
        "provisioning_logs": [
            "Request submitted on 2026-11-01.",
            "IT Administrator approved the request.",
            "Provisioning Completed: 'Visual Studio Code' is now available for alex.jenkins@company.com."
        ]
    },
    {
        "request_id": "PRV-2026-0002",
        "employee_name": "Priya Sharma",
        "email": "priya.sharma@company.com",
        "software_name": "Docker Desktop",
        "business_reason": "Needed for local container testing of microservice architecture prototype.",
        "status": "Pending",
        "created_at": "2026-11-02T13:45:00",
        "updated_at": "2026-11-02T13:45:00",
        "provisioning_logs": [
            "Request submitted on 2026-11-02. Awaiting IT Administrator review."
        ]
    }
]

def seed_database():
    cols = get_collections()
    kb_col = cols["knowledge_articles"]
    tickets_col = cols["tickets"]
    prov_col = cols["provisioning_requests"]

    # Seed Knowledge Base if empty
    if kb_col.count_documents({}) == 0:
        print("[Database Seed] Seeding knowledge base articles with embeddings...")
        for art in SAMPLE_KB_ARTICLES:
            text = f"{art['title']}\nCategory: {art['category']}\n{art['description']}\n{art['solution_steps']}"
            art["embedding"] = RAGService.generate_embedding(text)
            art["created_at"] = datetime.now().isoformat()
            art["updated_at"] = datetime.now().isoformat()
            kb_col.insert_one(art)
        print(f"[Database Seed] Seeded {len(SAMPLE_KB_ARTICLES)} knowledge articles successfully.")

    # Seed Tickets if empty
    if tickets_col.count_documents({}) == 0:
        print("[Database Seed] Seeding sample support tickets...")
        for t in SAMPLE_TICKETS:
            tickets_col.insert_one(t)
        print(f"[Database Seed] Seeded {len(SAMPLE_TICKETS)} tickets successfully.")

    # Seed Provisioning if empty
    if prov_col.count_documents({}) == 0:
        print("[Database Seed] Seeding sample software provisioning requests...")
        for p in SAMPLE_PROVISIONING:
            prov_col.insert_one(p)
        print(f"[Database Seed] Seeded {len(SAMPLE_PROVISIONING)} software requests successfully.")
