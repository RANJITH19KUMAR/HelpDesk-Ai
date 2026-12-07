from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.database import get_collections
from app.services.rag_service import RAGService
from app.services.ai_service import AIService

router = APIRouter(prefix="/api/chat", tags=["Chatbot"])

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=2, example="My Outlook application is not opening.")
    session_id: Optional[str] = "default-session"

@router.post("")
def chat(req: ChatRequest):
    """
    RAG-grounded Virtual Assistant:
    1. Receive question.
    2. Convert to embedding & vector search MongoDB.
    3. Retrieve top 3 articles.
    4. Generate grounded LLM response.
    5. Save chat in MongoDB.
    """
    cols = get_collections()
    chat_col = cols["chat_history"]

    # 1 & 2. Vector search knowledge base
    matched_articles = RAGService.search_similar_articles(req.message, top_k=3, threshold=0.18)

    # 3. Grounded answer generation
    ai_resp = AIService.generate_chat_answer(req.message, matched_articles)

    now_iso = datetime.now().isoformat()
    record = {
        "session_id": req.session_id,
        "user_message": req.message,
        "ai_response": ai_resp["answer"],
        "sources": ai_resp["sources"],
        "model_used": ai_resp["model_used"],
        "is_fallback": ai_resp.get("is_fallback", False),
        "created_at": now_iso
    }
    chat_col.insert_one(record)

    return {
        "answer": ai_resp["answer"],
        "sources": ai_resp["sources"],
        "can_create_ticket": ai_resp["can_create_ticket"],
        "model_used": ai_resp["model_used"],
        "is_fallback": ai_resp.get("is_fallback", False),
        "created_at": now_iso
    }

@router.get("/history")
def get_chat_history(session_id: Optional[str] = "default-session", limit: int = 50):
    cols = get_collections()
    cursor = cols["chat_history"].find({"session_id": session_id}).sort("created_at", 1).limit(limit)
    messages = []
    for doc in cursor:
        messages.append({
            "id": str(doc.get("_id")),
            "user_message": doc.get("user_message"),
            "ai_response": doc.get("ai_response"),
            "sources": doc.get("sources", []),
            "model_used": doc.get("model_used"),
            "created_at": doc.get("created_at")
        })
    return messages

@router.delete("/history")
def clear_chat_history(session_id: Optional[str] = "default-session"):
    cols = get_collections()
    cols["chat_history"].delete_many({"session_id": session_id})
    return {"success": True, "message": "Chat history cleared"}
