import json
import logging
import os
import time
from contextlib import asynccontextmanager
from typing import List, Dict, Any, AsyncIterator

from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from dotenv import load_dotenv

# Load .env if present so GROQ_API_KEY and friends are available before
# any module below tries to read them.
load_dotenv()

from ingestion.pipeline import process_document_pipeline
from workflows.retrieval import search_documents, index_size
from workflows.graph import get_graph_data
from workflows.chat import generate_chat_response, stream_chat_response

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO"),
    format="%(asctime)s [%(levelname)s] %(name)s :: %(message)s",
)
logger = logging.getLogger("ai_service")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("AI service starting up (model=%s)", os.getenv("GROQ_MODEL", "llama3-70b-8192"))
    if os.getenv("SEED_DEMO_DATA", "1") == "1":
        try:
            from ingestion.seed import seed_all
            counts = seed_all()
            logger.info("Seed complete: %s", counts)
        except Exception as exc:
            logger.exception("Demo seed failed: %s", exc)
    yield
    logger.info("AI service shutting down")


app = FastAPI(
    title="Industrial Brain AI - AI Service",
    description="Agentic Core powered by LangGraph",
    version="0.3.0",
    lifespan=lifespan,
)


class DocumentIngestRequest(BaseModel):
    document_id: int = Field(..., ge=1)
    file_path: str = Field(..., min_length=1)


@app.post("/api/v1/ai/ingest")
async def trigger_ingestion(request: DocumentIngestRequest, background_tasks: BackgroundTasks):
    if not os.path.exists(request.file_path):
        raise HTTPException(status_code=404, detail=f"File not found: {request.file_path}")
    background_tasks.add_task(process_document_pipeline, request.file_path, request.document_id)
    return {
        "status": "processing",
        "message": f"Document {request.document_id} queued for AI ingestion.",
    }


class SearchQuery(BaseModel):
    query: str = Field(..., min_length=1)
    top_k: int = Field(5, ge=1, le=50)


@app.post("/api/v1/ai/search")
def ai_search(request: SearchQuery):
    try:
        results = search_documents(request.query, request.top_k)
    except Exception as exc:
        logger.exception("Search failed for query=%r", request.query)
        raise HTTPException(status_code=500, detail=f"Search failed: {exc}") from exc
    return {"results": results}


@app.get("/api/v1/ai/graph")
def ai_graph():
    try:
        return get_graph_data()
    except Exception as exc:
        logger.exception("Graph query failed")
        raise HTTPException(status_code=500, detail=f"Graph query failed: {exc}") from exc

from workflows.graph import get_analytics_data

@app.get("/api/v1/ai/analytics")
def ai_analytics():
    try:
        return get_analytics_data()
    except Exception as exc:
        logger.exception("Analytics query failed")
        raise HTTPException(status_code=500, detail=f"Analytics query failed: {exc}") from exc


class ChatRequest(BaseModel):
    messages: List[Dict[str, str]] = Field(..., min_length=1)


@app.post("/api/v1/ai/chat")
def ai_chat(request: ChatRequest):
    try:
        return generate_chat_response(request.messages)
    except Exception as exc:
        logger.exception("Chat generation failed")
        raise HTTPException(status_code=500, detail=f"Chat generation failed: {exc}") from exc


# ---- Streaming chat (SSE) -------------------------------------------------

def _sse(event: str, data: Any) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False, default=str)}\n\n"


@app.post("/api/v1/ai/chat/stream")
async def ai_chat_stream(request: ChatRequest):
    """Server-Sent Events stream of the LangGraph conversation.

    Events emitted:
      - phase   {name, tool, args}  - the agent started a new phase / tool call
      - token   {delta}              - a single LLM token (when streaming is available)
      - citation {title, content}    - a tool produced a source the UI should render
      - done    {response, citations, confidence_score}
      - error   {message}
    """

    async def event_source() -> AsyncIterator[str]:
        start = time.time()
        try:
            async for evt in stream_chat_response(request.messages):
                yield _sse(evt["event"], evt["data"])
        except Exception as exc:
            logger.exception("Streaming chat failed")
            yield _sse("error", {"message": str(exc)})
        finally:
            logger.info("Chat stream finished in %.2fs", time.time() - start)

    return StreamingResponse(
        event_source(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",  # disable nginx buffering
            "Connection": "keep-alive",
        },
    )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "AI Service is running",
        "groq_configured": bool(os.getenv("GROQ_API_KEY")),
        "index_size": index_size(),
    }
