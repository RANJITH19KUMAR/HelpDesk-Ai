import os
import numpy as np
from typing import List, Dict, Any, Optional
from sentence_transformers import SentenceTransformer
from app.database import get_collections

EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL_NAME", "all-MiniLM-L6-v2")

# Global singleton for SentenceTransformer model
_model_instance = None

def get_embedding_model():
    global _model_instance
    if _model_instance is None:
        try:
            print(f"[RAGService] Loading SentenceTransformer model '{EMBEDDING_MODEL_NAME}'...")
            _model_instance = SentenceTransformer(EMBEDDING_MODEL_NAME)
            print("[RAGService] Embedding model loaded successfully.")
        except Exception as e:
            print(f"[RAGService] Error loading embedding model: {e}")
            _model_instance = None
    return _model_instance

def compute_cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """Computes cosine similarity between two float vectors."""
    a = np.array(vec1, dtype=float)
    b = np.array(vec2, dtype=float)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(np.dot(a, b) / (norm_a * norm_b))

class RAGService:
    @staticmethod
    def generate_embedding(text: str) -> List[float]:
        """Generates a normalized 384-dimensional dense vector for input text."""
        model = get_embedding_model()
        if model:
            emb = model.encode(text, convert_to_numpy=True)
            return emb.tolist()
        # Fallback dummy vector if model fails to load
        return [0.0] * 384

    @classmethod
    def search_similar_articles(cls, query: str, top_k: int = 3, threshold: float = 0.25) -> List[Dict[str, Any]]:
        """
        Searches knowledge articles using:
        1. MongoDB Atlas $vectorSearch aggregation pipeline if index exists.
        2. Cosine similarity over embeddings stored in MongoDB as fallback.
        """
        cols = get_collections()
        kb_col = cols["knowledge_articles"]

        query_vector = cls.generate_embedding(query)
        articles_result = []

        # 1. Attempt MongoDB Atlas Native Vector Search
        try:
            pipeline = [
                {
                    "$vectorSearch": {
                        "index": "vector_index",
                        "path": "embedding",
                        "queryVector": query_vector,
                        "numCandidates": max(20, top_k * 5),
                        "limit": top_k
                    }
                },
                {
                    "$project": {
                        "embedding": 0,
                        "score": {"$meta": "vectorSearchScore"}
                    }
                }
            ]
            cursor = kb_col.aggregate(pipeline)
            for doc in cursor:
                doc["id"] = str(doc.get("_id"))
                score = doc.get("score", 0.0)
                if score >= threshold:
                    articles_result.append(doc)
            
            if articles_result:
                return articles_result
        except Exception as atlas_err:
            # Atlas Vector Search index might not be configured or running on local MongoDB
            pass

        # 2. Fallback: In-memory cosine similarity over MongoDB articles with stored embeddings
        try:
            all_articles = list(kb_col.find())
            scored_articles = []
            for art in all_articles:
                art_id = str(art.get("_id"))
                art_emb = art.get("embedding")
                
                score = 0.0
                if art_emb and isinstance(art_emb, list) and len(art_emb) == len(query_vector):
                    score = compute_cosine_similarity(query_vector, art_emb)
                else:
                    # Simple text match fallback if embedding is missing
                    query_words = set(query.lower().split())
                    title_words = set(art.get("title", "").lower().split())
                    desc_words = set(art.get("description", "").lower().split())
                    overlap = len(query_words.intersection(title_words.union(desc_words)))
                    score = overlap / max(1, len(query_words)) * 0.8

                if score >= threshold:
                    art["id"] = art_id
                    art["similarity_score"] = round(score, 4)
                    if "embedding" in art:
                        del art["embedding"]
                    if "_id" in art:
                        del art["_id"]
                    scored_articles.append((score, art))

            # Sort by similarity descending
            scored_articles.sort(key=lambda x: x[0], reverse=True)
            return [item[1] for item in scored_articles[:top_k]]
        except Exception as e:
            print(f"[RAGService] Error in similarity search fallback: {e}")
            return []

    @staticmethod
    def get_atlas_vector_index_definition() -> Dict[str, Any]:
        """Returns the JSON definition required to configure MongoDB Atlas Vector Search."""
        return {
            "fields": [
                {
                    "type": "vector",
                    "path": "embedding",
                    "numDimensions": 384,
                    "similarity": "cosine"
                }
            ]
        }
