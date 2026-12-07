from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Optional
from app.services.rag_service import RAGService
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/ai", tags=["AI Resolution & Triage"])

class ClassifyRequest(BaseModel):
    title: str = Field(..., min_length=2, example="Cannot connect to corporate VPN")
    description: str = Field(..., min_length=3, example="Times out on home Wi-Fi after modern authentication.")

class ResolveRequest(BaseModel):
    problem: str = Field(..., min_length=3, example="My Wi-Fi connection is not working.")

class SelfHealActionRequest(BaseModel):
    problem: str
    action_type: Optional[str] = "network_reset"

@router.post("/classify")
def classify_issue(req: ClassifyRequest):
    """
    Intelligent Ticket Triage & Classification endpoint:
    Predicts Category, Priority, and Summary using Hugging Face AI.
    """
    return AIService.classify_ticket(req.title, req.description)

@router.post("/resolve")
def resolve_problem(req: ResolveRequest):
    """
    Auto Resolution / Self-Heal Agent workflow:
    1. Receive problem.
    2. Search MongoDB knowledge base using vector similarity search.
    3. Retrieve relevant articles.
    4. Send retrieved content to Hugging Face LLM.
    5. Generate simple troubleshooting instructions.
    6. Return suggested solution and source articles.
    """
    matched_articles = RAGService.search_similar_articles(req.problem, top_k=3, threshold=0.15)
    ai_result = AIService.generate_resolution(req.problem, matched_articles)

    return {
        "problem": req.problem,
        "solution": ai_result["solution"],
        "sources": ai_result["sources"],
        "model_used": ai_result["model_used"],
        "is_fallback": ai_result["is_fallback"],
        "matched_articles_count": len(matched_articles),
        "articles": matched_articles
    }

@router.post("/self-heal-action")
def run_self_heal_action(req: SelfHealActionRequest):
    """
    Simulated automated self-healing remediation workflow.
    Executes mock diagnostic checks and safely simulated steps without touching the host OS.
    """
    simulated_steps = [
        "Initiating diagnostic check for reported issue...",
        "Validating network adapter and DNS resolver cache...",
        "Simulating corporate certificate and token refresh...",
        "Applying automated self-heal fix profile (Simulated Sandbox)...",
        "Verification complete: Client environment telemetry normal."
    ]
    return {
        "status": "Self-Healing Successful",
        "message": "Automated self-heal simulated remediation finished successfully.",
        "steps": simulated_steps,
        "problem": req.problem
    }
