from fastapi import APIRouter, HTTPException
import httpx
import os

router = APIRouter()

@router.get("/")
async def get_analytics():
    try:
        async with httpx.AsyncClient() as client:
            ai_service_url = os.getenv("AI_SERVICE_URL", "http://localhost:8001")
            response = await client.get(
                f"{ai_service_url}/api/v1/ai/analytics",
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch analytics from AI service: {str(e)}")
