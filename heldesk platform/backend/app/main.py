import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import get_database
from app.seed import seed_database
from app.services.ai_service import AIService
from app.services.servicenow_service import ServiceNowService
from app.services.rag_service import get_embedding_model

# Routers
from app.routes.tickets import router as tickets_router
from app.routes.knowledge import router as knowledge_router
from app.routes.resolution import router as resolution_router
from app.routes.chatbot import router as chatbot_router
from app.routes.provisioning import router as provisioning_router
from app.routes.dashboard import router as dashboard_router
from app.routes.servicenow import router as servicenow_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    print("==================================================")
    print("[Startup] Initializing AI-ITSM Helpdesk Backend Service")
    print("==================================================")
    try:
        # Check DB
        db = get_database()
        print("[Startup] Verified MongoDB database connection.")
        # Pre-warm embedding model
        get_embedding_model()
        # Seed initial data if empty
        seed_database()
    except Exception as e:
        print(f"[Startup Warning] Startup initialization warning: {e}")
    yield
    print("[Shutdown] AI-ITSM Helpdesk Backend terminated gracefully.")

app = FastAPI(
    title="AI-ITSM Helpdesk Platform API",
    description="Intelligent IT Service Management Prototype with RAG, Hugging Face AI, and ServiceNow Integration",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for React frontend (Vite default is 5173, but allowing all for prototype convenience)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(tickets_router)
app.include_router(knowledge_router)
app.include_router(resolution_router)
app.include_router(chatbot_router)
app.include_router(provisioning_router)
app.include_router(dashboard_router)
app.include_router(servicenow_router)

@app.get("/")
def root():
    return {
        "name": "AI-ITSM Helpdesk API",
        "status": "Online",
        "version": "1.0.0",
        "documentation": "/docs"
    }

@app.get("/api/health")
def health_check():
    """System health check and diagnostic info."""
    db_status = "Connected"
    try:
        db = get_database()
        db.command("ping")
    except Exception as e:
        db_status = f"Disconnected: {str(e)}"

    return {
        "status": "ok",
        "database": db_status,
        "ai_service": {
            "huggingface_configured": AIService.is_hf_configured(),
            "model": os.getenv("HUGGINGFACE_MODEL", "meta-llama/Llama-3.2-3B-Instruct"),
            "embedding_model": os.getenv("EMBEDDING_MODEL_NAME", "all-MiniLM-L6-v2")
        },
        "servicenow_service": {
            "is_configured": ServiceNowService.is_configured(),
            "mode": "LIVE" if ServiceNowService.is_configured() else "MOCK_INTEGRATION_MODE"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
