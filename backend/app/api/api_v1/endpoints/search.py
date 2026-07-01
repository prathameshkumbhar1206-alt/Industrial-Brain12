from fastapi import APIRouter, Depends, HTTPException
import httpx
import os
from pydantic import BaseModel

from app.api import deps
from app.models.user import User

router = APIRouter()

class SearchQuery(BaseModel):
    query: str
    top_k: int = 5

@router.post("/")
async def perform_search(
    query_in: SearchQuery,
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    Search documents via AI service.
    """
    try:
        async with httpx.AsyncClient() as client:
            ai_service_url = os.getenv("AI_SERVICE_URL", "http://localhost:8001")
            response = await client.post(
                f"{ai_service_url}/api/v1/ai/search",
                json=query_in.dict(),
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search service unavailable: {e}")
