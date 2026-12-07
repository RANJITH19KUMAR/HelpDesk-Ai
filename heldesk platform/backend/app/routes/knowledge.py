from fastapi import APIRouter, HTTPException
from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.database import get_collections
from app.models.knowledge import KnowledgeCreate, KnowledgeUpdate, KnowledgeResponse, KnowledgeSearchRequest
from app.services.rag_service import RAGService

router = APIRouter(prefix="/api/knowledge", tags=["Knowledge Base"])

def format_article(doc) -> dict:
    return {
        "id": str(doc.get("_id")),
        "article_id": doc.get("article_id", "KB-UNKNOWN"),
        "title": doc.get("title", ""),
        "category": doc.get("category", "General"),
        "description": doc.get("description", ""),
        "solution_steps": doc.get("solution_steps", ""),
        "created_at": doc.get("created_at", ""),
        "updated_at": doc.get("updated_at", ""),
        "similarity_score": doc.get("similarity_score")
    }

@router.post("", response_model=KnowledgeResponse, status_code=201)
def create_article(art_in: KnowledgeCreate):
    cols = get_collections()
    kb_col = cols["knowledge_articles"]

    # Generate dense vector embedding for semantic search
    embedding_text = f"{art_in.title}\nCategory: {art_in.category}\n{art_in.description}\n{art_in.solution_steps}"
    embedding = RAGService.generate_embedding(embedding_text)

    count = kb_col.count_documents({}) + 1
    article_id = f"KB-{count:04d}"
    now_iso = datetime.now().isoformat()

    doc = {
        "article_id": article_id,
        "title": art_in.title,
        "category": art_in.category,
        "description": art_in.description,
        "solution_steps": art_in.solution_steps,
        "embedding": embedding,
        "created_at": now_iso,
        "updated_at": now_iso
    }

    res = kb_col.insert_one(doc)
    doc["_id"] = res.inserted_id
    return format_article(doc)

@router.get("", response_model=List[KnowledgeResponse])
def get_articles(category: Optional[str] = None, search: Optional[str] = None):
    cols = get_collections()
    query = {}
    if category and category != "All":
        query["category"] = category
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"solution_steps": {"$regex": search, "$options": "i"}}
        ]

    # Exclude raw embedding vectors to optimize payload size
    docs = list(cols["knowledge_articles"].find(query, {"embedding": 0}).sort("created_at", -1))
    return [format_article(d) for d in docs]

@router.get("/{id}", response_model=KnowledgeResponse)
def get_article(id: str):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"article_id": id}
    doc = cols["knowledge_articles"].find_one(query, {"embedding": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Knowledge article not found")
    return format_article(doc)

@router.put("/{id}", response_model=KnowledgeResponse)
def update_article(id: str, art_in: KnowledgeUpdate):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"article_id": id}

    existing = cols["knowledge_articles"].find_one(query)
    if not existing:
        raise HTTPException(status_code=404, detail="Knowledge article not found")

    title = art_in.title if art_in.title is not None else existing.get("title")
    category = art_in.category if art_in.category is not None else existing.get("category")
    description = art_in.description if art_in.description is not None else existing.get("description")
    solution_steps = art_in.solution_steps if art_in.solution_steps is not None else existing.get("solution_steps")

    # Regenerate embedding with updated content
    embedding_text = f"{title}\nCategory: {category}\n{description}\n{solution_steps}"
    embedding = RAGService.generate_embedding(embedding_text)

    updates = {
        "title": title,
        "category": category,
        "description": description,
        "solution_steps": solution_steps,
        "embedding": embedding,
        "updated_at": datetime.now().isoformat()
    }

    cols["knowledge_articles"].update_one(query, {"$set": updates})
    updated = cols["knowledge_articles"].find_one(query, {"embedding": 0})
    return format_article(updated)

@router.delete("/{id}")
def delete_article(id: str):
    cols = get_collections()
    query = {"_id": ObjectId(id)} if ObjectId.is_valid(id) else {"article_id": id}
    res = cols["knowledge_articles"].delete_one(query)
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Knowledge article not found")
    return {"success": True, "message": f"Article {id} deleted successfully"}

@router.post("/search", response_model=List[KnowledgeResponse])
def search_knowledge(req: KnowledgeSearchRequest):
    """Semantic Vector Similarity Search across knowledge articles."""
    results = RAGService.search_similar_articles(req.query, top_k=req.limit or 3)
    return [format_article(r) for r in results]
