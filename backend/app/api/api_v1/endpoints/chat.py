"""
Chat proxy: forwards conversation requests to the AI service.

Two endpoints:
  - POST /api/v1/chat        - one-shot, returns the final response
  - POST /api/v1/chat/stream - Server-Sent Events stream with live tool trace

The one-shot endpoint is bounded by AI_SERVICE_TIMEOUT_SECONDS (45s) which is
enough for a single LangGraph turn. The streaming endpoint never times out
client-side (the upstream stream naturally terminates when the agent finishes
or fails).
"""
from __future__ import annotations

import json
import logging
import os
from typing import Any, AsyncIterator, Dict, List

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from app.api import deps
from app.models.user import User

router = APIRouter()
logger = logging.getLogger(__name__)

AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://localhost:8001").rstrip("/")
AI_SERVICE_TIMEOUT_SECONDS = float(os.getenv("AI_SERVICE_TIMEOUT_SECONDS", "45"))


class ChatMessage(BaseModel):
    role: str
    content: str = Field(..., min_length=1)


class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., min_length=1)


@router.post("", response_model=Dict[str, Any])
async def chat_completion(
    chat_in: ChatRequest,
    current_user: User = Depends(deps.get_current_active_user),
):
    """One-shot chat proxy."""
    target_url = f"{AI_SERVICE_URL}/api/v1/ai/chat"
    payload = {"messages": [m.model_dump() for m in chat_in.messages]}
    logger.info("Chat proxy -> user=%s turns=%d", current_user.email, len(chat_in.messages))

    try:
        async with httpx.AsyncClient(timeout=AI_SERVICE_TIMEOUT_SECONDS) as client:
            upstream = await client.post(target_url, json=payload)
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={"detail": f"AI service timed out after {AI_SERVICE_TIMEOUT_SECONDS:.0f}s. Please retry."},
        )
    except httpx.RequestError as exc:
        logger.exception("Failed to reach AI service")
        return JSONResponse(status_code=502, content={"detail": f"Could not reach AI service: {exc}"})

    if upstream.status_code >= 500:
        logger.error("AI service returned %s: %s", upstream.status_code, upstream.text[:500])
        return JSONResponse(status_code=502, content={"detail": "AI service encountered an error."})

    if upstream.status_code >= 400:
        try:
            return JSONResponse(status_code=upstream.status_code, content=upstream.json())
        except ValueError:
            return JSONResponse(status_code=upstream.status_code, content={"detail": upstream.text or "AI rejected the request."})

    try:
        return upstream.json()
    except ValueError:
        return JSONResponse(status_code=502, content={"detail": "AI service returned an invalid response."})


@router.post("/stream")
async def chat_stream(
    chat_in: ChatRequest,
    request: Request,
    current_user: User = Depends(deps.get_current_active_user),
):
    """Stream the agent's reasoning and answer as Server-Sent Events.

    We use a very long read timeout but no overall write timeout - the SSE
    stream is open until the agent finishes. The client (Next.js EventSource)
    sees a continuous stream of `event:` lines.
    """
    target_url = f"{AI_SERVICE_URL}/api/v1/ai/chat/stream"
    payload = {"messages": [m.model_dump() for m in chat_in.messages]}
    logger.info("Chat stream -> user=%s turns=%d", current_user.email, len(chat_in.messages))

    timeout = httpx.Timeout(connect=10.0, read=None, write=10.0, pool=10.0)

    async def relay() -> AsyncIterator[bytes]:
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                async with client.stream("POST", target_url, json=payload) as upstream:
                    if upstream.status_code != 200:
                        body = await upstream.aread()
                        err = body.decode("utf-8", errors="replace")[:500]
                        yield f"event: error\ndata: {json.dumps({'message': err or f'Upstream {upstream.status_code}'})}\n\n".encode()
                        return
                    async for chunk in upstream.aiter_bytes():
                        if await request.is_disconnected():
                            logger.info("Client disconnected - closing upstream stream")
                            return
                        yield chunk
        except httpx.RequestError as exc:
            logger.exception("Streaming request failed")
            yield f"event: error\ndata: {json.dumps({'message': f'Could not reach AI service: {exc}'})}\n\n".encode()

    return StreamingResponse(
        relay(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
