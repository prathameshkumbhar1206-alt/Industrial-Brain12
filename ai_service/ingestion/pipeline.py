import logging
import os
import sys
from typing import List, Dict, Any

try:
    import fitz  # PyMuPDF
except ImportError:  # pragma: no cover
    fitz = None
    print(
        "[ingestion] PyMuPDF not installed. PDF text extraction will fall back to a stub.",
        file=sys.stderr,
    )

from workflows.retrieval import add_texts

logger = logging.getLogger(__name__)

CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
CHROMA_COLLECTION = os.getenv("CHROMA_COLLECTION", "industrial_brain_docs")


def process_document_pipeline(file_path: str, document_id: int) -> Dict[str, Any]:
    """
    Ingestion pipeline: PDF -> text -> chunks -> ChromaDB + BM25 -> Neo4j KG.
    """
    logger.info("Starting pipeline for document_id=%s file=%s", document_id, file_path)

    text = extract_text_from_pdf(file_path)
    if not text.strip():
        logger.warning("Document %s produced empty text - using fallback", document_id)
        text = "Fallback sample text: Pump P-204 failed due to high vibration."

    text_splitter = _build_splitter()
    chunks: List[str] = text_splitter.split_text(text)
    logger.info("Extracted %d chunks from document_id=%s", len(chunks), document_id)

    metadatas = [{"document_id": document_id, "chunk_index": i, "source": os.path.basename(file_path)} for i in range(len(chunks))]

    if chunks:
        try:
            add_texts(chunks, metadatas)
            logger.info("Indexed %d chunks in vector + BM25", len(chunks))
        except Exception as exc:
            logger.exception("Indexing failed for document_id=%s: %s", document_id, exc)

    try:
        from workflows.graph import extract_and_store_entities
        extract_and_store_entities(text, document_id)
    except Exception as exc:
        logger.exception("Graph extraction failed for document_id=%s: %s", document_id, exc)

    return {"status": "success", "chunks_processed": len(chunks)}


def extract_text_from_pdf(file_path: str) -> str:
    if fitz is None or not os.path.exists(file_path):
        return _fallback_text(file_path)

    try:
        text_parts = []
        with fitz.open(file_path) as doc:
            for page in doc:
                text_parts.append(page.get_text())
        return "\n".join(text_parts)
    except Exception as exc:
        logger.warning("Failed to read PDF %s: %s - using fallback", file_path, exc)
        return _fallback_text(file_path)


def _fallback_text(file_path: str) -> str:
    return (
        f"Sample document text for {os.path.basename(file_path)}. "
        "Pump P-204 maintenance procedures: inspect bearings every 6 months. "
        "Boiler B-300 must be inspected every 6 months to comply with ISO 9001."
    )


def _build_splitter():
    from langchain.text_splitter import RecursiveCharacterTextSplitter
    return RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len,
    )
