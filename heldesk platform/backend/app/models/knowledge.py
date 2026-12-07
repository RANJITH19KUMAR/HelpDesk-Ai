from pydantic import BaseModel, Field
from typing import Optional, List

class KnowledgeCreate(BaseModel):
    title: str = Field(..., min_length=3, example="Wi-Fi Connection Troubleshooting")
    category: str = Field(..., example="Network")
    description: str = Field(..., min_length=5, example="Steps to diagnose and fix intermittent or failed wireless connections.")
    solution_steps: str = Field(..., min_length=10, example="1. Restart Wi-Fi adapter.\n2. Forget the corporate SSID and reconnect.\n3. Run ipconfig /flushdns in terminal.")

class KnowledgeUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    solution_steps: Optional[str] = None

class KnowledgeResponse(BaseModel):
    id: str
    article_id: str
    title: str
    category: str
    description: str
    solution_steps: str
    created_at: str
    updated_at: str
    similarity_score: Optional[float] = None

class KnowledgeSearchRequest(BaseModel):
    query: str = Field(..., min_length=2)
    limit: Optional[int] = 3
