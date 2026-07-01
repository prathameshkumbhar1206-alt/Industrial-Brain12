from fastapi import APIRouter, Depends, HTTPException
import httpx
import os
from typing import Dict, Any

from app.api import deps
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=Dict[str, Any])
async def get_knowledge_graph(
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    Retrieve knowledge graph data from AI service.
    """
    try:
        async with httpx.AsyncClient() as client:
            ai_service_url = os.getenv("AI_SERVICE_URL", "http://localhost:8001")
            response = await client.get(
                f"{ai_service_url}/api/v1/ai/graph",
                timeout=10.0
            )
            response.raise_for_status()
            return response.json()
    except Exception as e:
        # For Hackathon MVP: return mock graph if ai service fails
        return {
            "nodes": [
                {"id": "1", "label": "Document 1", "type": "Document"},
                {"id": "2", "label": "Pump P-204", "type": "Asset"},
                {"id": "3", "label": "High Vibration", "type": "FailureCode"}
            ],
            "edges": [
                {"source": "1", "target": "2", "label": "REFERENCES"},
                {"source": "2", "target": "3", "label": "EXPERIENCED"}
            ]
        }
