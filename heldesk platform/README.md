<<<<<<< HEAD
# AI-Powered ITSM Helpdesk Platform

A simple, clean, professional, and fully working prototype of an AI-powered IT Service Management (ITSM) Helpdesk platform.

This project demonstrates five key modern ITSM automation capabilities:
1. **Intelligent Ticket Intake** (AI Category, Priority, and Summary prediction + ServiceNow Incident sync)
2. **Auto Resolution / Self-Heal Agents** (Vector similarity search over SOPs + Grounded LLM troubleshooting steps + Simulated remediation)
3. **Knowledge Management Automation** (CRUD SOP management + Automatic 384-dimensional vector embedding generation + Atlas Vector Search)
4. **Self-Service Portal & AI Chatbot** (RAG pipeline grounded in MongoDB knowledge articles with zero-hallucination guardrails)
5. **Software Provisioning Automation** (Self-service catalog + Admin review + Multi-step automated provisioning simulation)

---

## 1. Project Objectives & Philosophy

- **Prototype for Technical Assessment**: Built with clear, readable code and transparent architecture suitable for beginners and freshers to understand and explain in an interview.
- **Resilient Hybrid Execution**: Supports **live Hugging Face API** and **live ServiceNow REST Table API**, while providing **intelligent local demo fallbacks** (deterministic semantic classifiers, local embeddings via `all-MiniLM-L6-v2`, and mock ServiceNow integration) so that **every single feature works immediately** without requiring paid accounts or complex network setups.
- **Zero-Crash Vector Search**: Tries native MongoDB Atlas `$vectorSearch` pipeline first; if running locally or before index creation on Atlas, it automatically computes cosine similarity over stored dense embeddings in-memory.

---

## 2. Mandatory Technologies

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript (JSX), Bootstrap 5, Bootstrap Icons, Axios, React Router DOM |
| **Backend** | Python 3.12, FastAPI, Pydantic, PyMongo, Uvicorn |
| **Database** | MongoDB Atlas / Local MongoDB (Collections: `tickets`, `knowledge_articles`, `provisioning_requests`, `chat_history`) |
| **AI / NLP** | Hugging Face Inference API (`meta-llama/Llama-3.2-3B-Instruct`), Sentence Transformers (`all-MiniLM-L6-v2`), RAG (Retrieval-Augmented Generation) |
| **Search** | MongoDB Atlas Vector Search / Dense Cosine Vector Similarity |
| **Integration** | ServiceNow REST Table API (`/api/now/table/incident`) with dual Live/Mock mode |

---

## 3. Architecture & RAG Pipeline

### System Architecture Diagram
```
+---------------------------------------------------------------------------------+
|                               React 18 Frontend                                 |
| (Dashboard, My Tickets, Create Ticket, AI Resolution, KB, AI Chat, Provisioning)|
+---------------------------------------+-----------------------------------------+
                                        | Axios (REST API / JSON)
                                        v
+---------------------------------------------------------------------------------+
|                                FastAPI Backend                                  |
|                                                                                 |
|  [routes/]                                                                      |
|  - tickets.py       - knowledge.py      - resolution.py                         |
|  - chatbot.py       - provisioning.py   - dashboard.py    - servicenow.py       |
|                                                                                 |
|  [services/]                                                                    |
|  - ai_service.py: Classification, Priority, Summarization, Troubleshooting     |
|  - rag_service.py: Sentence-Transformers Embeddings & Atlas Vector Search       |
|  - servicenow_service.py: ServiceNow REST Table API Client (Live + Mock)        |
+-------------------+-----------------------------------+-------------------------+
                    |                                   |
         PyMongo    v                        HTTP       v
+-----------------------------+     +-------------------------------+
|    MongoDB Atlas / Local    |     |  Hugging Face Inference API   |
|  - tickets                  |     |  - meta-llama/Llama-3.2-3B    |
|  - knowledge_articles       |     +-------------------------------+
|    (with 384-d embeddings)  |                         |
|  - provisioning_requests    |                         v
|  - chat_history             |     +-------------------------------+
+-----------------------------+     |  ServiceNow REST Table API    |
                                    |  (Live or Mock Mode)          |
                                    +-------------------------------+
```

### RAG (Retrieval-Augmented Generation) Workflow
```
User Issue / Question
        |
        v
Generate 384-d Normalized Dense Vector (Sentence-Transformers: all-MiniLM-L6-v2)
        |
        v
MongoDB Atlas Vector Search ($vectorSearch / Cosine Similarity)
        |
        v
Retrieve Top-3 Relevant Knowledge Base Articles
        |
        v
Pass Retrieved Context + User Query to Hugging Face LLM
        |
        v
Synthesize Actionable, Grounded Troubleshooting Steps
        |
        +---> If match found: Display Solution & Cited KB Sources
        +---> If no match: Guardrail trigger -> Offer 1-click ticket creation
```

---

## 4. Folder Structure

```
heldesk platform/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI app, CORS, Lifespan startup, Health check
│   │   ├── database.py              # PyMongo connection & collection accessors
│   │   ├── seed.py                  # Auto-seeding for KB articles with embeddings & sample tickets
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── ticket.py            # Pydantic schemas for Tickets
│   │   │   ├── knowledge.py         # Pydantic schemas for Knowledge Articles & Search
│   │   │   └── provisioning.py      # Pydantic schemas for Software Requests
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── tickets.py           # Ticket CRUD & Intelligent Intake
│   │   │   ├── dashboard.py         # Real-time statistics aggregated from MongoDB
│   │   │   ├── knowledge.py         # KB CRUD & Vector Similarity Search
│   │   │   ├── chatbot.py           # RAG Chatbot endpoint & chat history
│   │   │   ├── provisioning.py      # Software request intake & approval/rejection
│   │   │   ├── resolution.py        # Auto-Resolution & Simulated Self-Heal actions
│   │   │   └── servicenow.py        # ServiceNow direct incident synchronization
│   │   └── services/
│   │       ├── __init__.py
│   │       ├── ai_service.py        # Hugging Face LLM calls & semantic fallback engine
│   │       ├── rag_service.py       # Sentence-Transformers & Vector Search engine
│   │       └── servicenow_service.py# ServiceNow REST Table API & Mock Mode
│   ├── requirements.txt
│   ├── test_suite.py                # Automated verification script for all 10 requirements
│   ├── .env                         # Active configuration
│   └── .env.example                 # Example configuration template
│
├── frontend/
│   ├── index.html                   # HTML entry point with Inter font & Bootstrap Icons
│   ├── vite.config.js               # Vite bundler configuration
│   ├── package.json                 # React 18, Bootstrap 5, Axios, React Router
│   └── src/
│       ├── main.jsx                 # React root render
│       ├── App.jsx                  # Main router & layout shell
│       ├── App.css                  # Enterprise navy blue & light grey styling
│       ├── components/
│       │   ├── Navbar.jsx           # Top navbar with status pills & role switcher
│       │   ├── Sidebar.jsx          # Dark navy blue sidebar navigation
│       │   ├── StatCard.jsx         # Clean enterprise metric card
│       │   ├── TicketTable.jsx      # Reusable tickets table with badges & actions
│       │   └── Chatbot.jsx          # Interactive RAG chatbot widget
│       ├── pages/
│       │   ├── Dashboard.jsx        # Real-time executive dashboard
│       │   ├── Tickets.jsx          # My Tickets view with status updates
│       │   ├── CreateTicket.jsx     # Intelligent ticket intake with AI triage
│       │   ├── Resolution.jsx       # Auto-Resolution & Self-Heal workflow
│       │   ├── KnowledgeBase.jsx    # Knowledge Management & Vector Search
│       │   ├── ChatbotPage.jsx      # Self-Service Virtual Assistant
│       │   ├── Provisioning.jsx     # Software Provisioning & Audit Logs
│       │   └── Settings.jsx         # System health, Vector index JSON, and .env reference
│       └── services/
│           └── api.js               # Axios client for all backend endpoints
│
├── sample_data/
│   ├── knowledge_articles.json      # Sample KB articles with SOP instructions
│   ├── tickets.json                 # Realistic sample IT support tickets
│   └── software_requests.json       # Sample enterprise software requests
└── README.md
```

---

## 5. MongoDB Atlas & Vector Search Setup

### Step 1: Create Free MongoDB Atlas Cluster
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0 Sandbox** cluster.
3. Under **Database Access**, create a database user (e.g., `itsm_user` and password).
4. Under **Network Access**, add `0.0.0.0/0` (Allow Access from Anywhere) or your current IP.
5. Click **Connect** > **Drivers** > copy your connection URI string:
   ```env
   MONGODB_URI=mongodb+srv://itsm_user:<password>@cluster0.mongodb.net/?retryWrites=true&w=majority
   ```
*(Note: If you have local MongoDB installed, `mongodb://localhost:27017` works automatically without configuration).*

### Step 2: Configure Atlas Vector Search Index
1. In the MongoDB Atlas Web Console, select your cluster and click **Atlas Search** tab.
2. Click **Create Search Index** > select **Atlas Vector Search (JSON Editor)**.
3. Select database: `ai_itsm_helpdesk` and collection: `knowledge_articles`.
4. Set Index Name to: `vector_index`.
5. Paste the following JSON definition into the editor:
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 384,
      "similarity": "cosine"
    }
  ]
}
```
6. Click **Next** and **Create Search Index**. Atlas will index the 384-dimensional dense vectors generated by `all-MiniLM-L6-v2`.

---

## 6. Hugging Face AI Setup

1. Sign up for a free account at [Hugging Face](https://huggingface.co).
2. Go to **Settings > Access Tokens** (`https://huggingface.co/settings/tokens`).
3. Create a new token with **Read** access.
4. Copy the token into `backend/.env`:
   ```env
   HUGGINGFACE_API_KEY=hf_your_token_here
   HUGGINGFACE_MODEL=meta-llama/Llama-3.2-3B-Instruct
   ```
5. **Intelligent Fallback Guarantee**: If `HUGGINGFACE_API_KEY` is omitted or empty, the application uses an internal deterministic IT semantic classifier and grounded resolution engine. The UI clearly labels when fallback mode is active, satisfying the technical assessment rule against pretending fallback results are from live LLMs.

---

## 7. ServiceNow Integration Setup

The backend communicates with ServiceNow using the official **REST Table API** (`/api/now/table/incident`) with HTTP Basic Authentication.

### To Connect a Live ServiceNow Instance:
1. Register for a free Developer Instance at [developer.servicenow.com](https://developer.servicenow.com).
2. Add your credentials to `backend/.env`:
   ```env
   SERVICENOW_INSTANCE_URL=https://devXXXXX.service-now.com
   SERVICENOW_USERNAME=admin
   SERVICENOW_PASSWORD=your_instance_password
   SERVICENOW_MOCK_MODE=false
   ```

### Default Mock Integration Mode:
- If `SERVICENOW_MOCK_MODE=true` or credentials are left blank, the application automatically runs in **Mock Integration Mode**.
- It generates valid incident identifiers (e.g., `INC0049210`), tracks status, and displays:
  `"(Mock ServiceNow Mode - Configure .env for Live Instance)"`.
- The entire ticket lifecycle, database storage, and frontend operate seamlessly.

---

## 8. Backend Installation & Execution

### Prerequisites:
- Python 3.10+ (Tested on Python 3.12)
- Pip

### Commands:
```bash
# 1. Open a terminal and navigate to the backend directory
cd "c:\Users\Suriya N\Desktop\heldesk platform\backend"

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start the FastAPI backend server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The backend starts at `http://127.0.0.1:8000`.
- API Documentation (Swagger UI): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

On first launch, the backend automatically seeds the database with initial IT knowledge articles, vector embeddings, support tickets, and software requests.

---

## 9. Frontend Installation & Execution

### Prerequisites:
- Node.js (v18+ or v20+)
- npm

### Commands:
```bash
# 1. Open a second terminal and navigate to the frontend directory
cd "c:\Users\Suriya N\Desktop\heldesk platform\frontend"

# 2. Install dependencies
npm install

# 3. Start Vite development server
npm run dev
```

The frontend launches at `http://localhost:5173`. Open your browser and navigate to this URL.

---

## 10. Complete REST API Endpoints

### Tickets
- `POST   /api/tickets` — Intelligent ticket intake with AI classification and ServiceNow sync
- `GET    /api/tickets` — List all tickets with filtering by status, category, or search
- `GET    /api/tickets/{id}` — Retrieve single ticket by MongoDB ID or Ticket ID
- `PUT    /api/tickets/{id}` — Update ticket status, priority, or resolution notes
- `DELETE /api/tickets/{id}` — Delete a ticket

### Dashboard
- `GET    /api/dashboard/stats` — Real-time ticket counts, priority/category distribution, recent items

### Knowledge Base & RAG
- `POST   /api/knowledge` — Create new SOP article and generate 384-d vector embedding
- `GET    /api/knowledge` — Retrieve all articles (optimized without raw vector payload)
- `GET    /api/knowledge/{id}` — Get single article details
- `PUT    /api/knowledge/{id}` — Update article and regenerate embedding
- `DELETE /api/knowledge/{id}` — Delete article
- `POST   /api/knowledge/search` — Semantic vector similarity search across articles

### AI & Auto-Resolution
- `POST   /api/ai/classify` — Predict category, priority, and summary for an issue
- `POST   /api/ai/resolve` — Retrieve relevant KB articles and synthesize troubleshooting guide
- `POST   /api/ai/self-heal-action` — Execute simulated remediation diagnostics and auto-fix

### Chatbot
- `POST   /api/chat` — Grounded RAG chatbot interaction
- `GET    /api/chat/history` — Fetch past conversation sessions
- `DELETE /api/chat/history` — Clear conversation history

### Software Provisioning
- `POST   /api/provisioning` — Submit new enterprise software request
- `GET    /api/provisioning` — List software requests
- `PUT    /api/provisioning/{id}/approve` — Approve request and run automated simulated provisioning
- `PUT    /api/provisioning/{id}/reject` — Reject request with audit reason

### ServiceNow Integration
- `POST   /api/servicenow/incidents` — Direct ServiceNow incident creation
- `GET    /api/servicenow/incidents/{id}` — Fetch ServiceNow incident status

---

## 11. Testing & Demonstration Guide

You can run the automated verification script from `backend/`:
```bash
cd "c:\Users\Suriya N\Desktop\heldesk platform\backend"
python test_suite.py
```

### Manual Interactive Walkthrough (Browser UI):

1. **Dashboard (`/`)**:
   - Verify summary cards (Total Tickets, Open, Resolved, Pending).
   - Check Priority Breakdown progress bars and Category Breakdown tags.
   - Click quick action buttons to navigate directly to functional workflows.

2. **Intelligent Ticket Intake (`/create-ticket`)**:
   - Use the **Quick Test Templates** (e.g. "VPN Outage" or "Outlook Freezing").
   - Click **Preview AI Triage** to see real-time AI classification before submission.
   - Click **Submit Ticket**. Observe the generated `TCK-2026-XXXX` ID, predicted category, priority, executive summary, and linked ServiceNow Incident number.

3. **My Tickets (`/tickets`)**:
   - Filter tickets by status (Open, In Progress, Resolved) or category.
   - Search by keyword or ticket ID.
   - Click eye icon to view full details modal and update status.

4. **AI Auto Resolution / Self-Heal (`/resolution`)**:
   - Select or type: `"My Wi-Fi connection is not working."`
   - Click **Analyze & Resolve**.
   - Review the grounded solution and cited Knowledge Base articles.
   - Click **Mark as Resolved** to trigger the simulated auto-fix workflow and view the terminal-style diagnostic logs.
   - Click **Create Support Ticket** to escalate directly to intake.

5. **Knowledge Management (`/knowledge`)**:
   - Toggle **Vector Similarity** search and enter `"wireless network connection drops"` to test semantic search.
   - Click **Add Article** to add a new SOP; verify that the embedding is automatically generated and saved.

6. **AI Assistant (`/chatbot`)**:
   - Click a quick-prompt chip such as `"My Outlook application is not opening."`
   - Observe the response grounded in the relevant KB article with sources cited.
   - Test a query with no relevant article to verify the zero-hallucination guardrail and support ticket recommendation.

7. **Software Provisioning (`/provisioning`)**:
   - Submit a request for `"Visual Studio Code"`.
   - In the top navbar, ensure Role is set to **IT Admin**.
   - Click **Approve** and observe the simulated provisioning audit logs transition from Pending to `Provisioned`.

8. **Settings (`/settings`)**:
   - Review live connection status for MongoDB, Hugging Face, and ServiceNow.
   - Copy the MongoDB Atlas Vector Search JSON definition with one click.

---

## 12. Prototype Limitations

- **Simulated Actions**: In accordance with the technical assessment guidelines, self-healing remediation and software provisioning are safely simulated and do not modify host operating system files or install background binaries.
- **Demo Role Switching**: Uses a convenient header toggle (Employee vs. IT Admin) instead of complex enterprise OAuth/SAML, keeping the prototype focused on core ITSM workflows.
- **ServiceNow Dual Mode**: Out of the box, uses mock synchronization with official Table API schema payloads; configuring `.env` activates real REST calls.
=======
# HelpDesk-Ai
>>>>>>> 0f561b636e02de3a937631d87b30deddae97508d
