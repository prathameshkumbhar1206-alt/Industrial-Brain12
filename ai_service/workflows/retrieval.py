"""
Hybrid retrieval: vector (semantic) + BM25 (lexical), merged via reciprocal
rank fusion. Falls back to a deterministic lexical stub if sentence-transformers
or rank-bm25 are unavailable so the demo never breaks.
"""
from __future__ import annotations

import logging
import os
import re
import sys
from typing import List, Dict, Any, Optional, Tuple

logger = logging.getLogger(__name__)

CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
CHROMA_COLLECTION = os.getenv("CHROMA_COLLECTION", "industrial_brain_docs")
EMBED_MODEL_NAME = os.getenv("EMBED_MODEL_NAME", "sentence-transformers/all-MiniLM-L6-v2")
USE_REAL_EMBEDDINGS = os.getenv("USE_REAL_EMBEDDINGS", "1") == "1"
EMBEDDING_DIM = int(os.getenv("FAKE_EMBEDDING_DIM", "384"))  # all-MiniLM-L6-v2 is 384

# Optional imports - keep the service alive even if the heavy deps are missing.
_chroma = None
_fake = None
_st = None
_bm25 = None
_chroma_available = False
_st_available = False
_bm25_available = False

try:
    from langchain_community.vectorstores import Chroma as _chroma  # type: ignore
    from langchain.embeddings import FakeEmbeddings as _fake  # type: ignore
    _chroma_available = True
except Exception as exc:  # pragma: no cover
    print(f"[retrieval] Chroma deps missing: {exc}", file=sys.stderr)

try:
    from langchain_community.embeddings import HuggingFaceEmbeddings as _st  # type: ignore
    _st_available = True
except Exception as exc:
    print(f"[retrieval] sentence-transformers not available: {exc}", file=sys.stderr)

try:
    from rank_bm25 import BM25Okapi as _bm25  # type: ignore
    _bm25_available = True
except Exception as exc:
    print(f"[retrieval] rank-bm25 not available: {exc}", file=sys.stderr)


# ---------------------------------------------------------------------------
# Embeddings
# ---------------------------------------------------------------------------

_EMBEDDINGS = None


def get_embeddings():
    """Return a singleton embedding function. Prefers real sentence-transformers,
    falls back to FakeEmbeddings if the model is unavailable."""
    global _EMBEDDINGS
    if _EMBEDDINGS is not None:
        return _EMBEDDINGS

    if USE_REAL_EMBEDDINGS and _st_available:
        try:
            logger.info("Loading sentence-transformers model %s", EMBED_MODEL_NAME)
            _EMBEDDINGS = _st(
                model_name=EMBED_MODEL_NAME,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True},
            )
            logger.info("Real embeddings ready")
            return _EMBEDDINGS
        except Exception as exc:
            logger.warning("Failed to load sentence-transformers: %s - falling back to FakeEmbeddings", exc)

    if _fake is not None:
        logger.warning("Using FakeEmbeddings (semantic search will be meaningless)")
        _EMBEDDINGS = _fake(size=EMBEDDING_DIM)
        return _EMBEDDINGS

    return None


# ---------------------------------------------------------------------------
# Vector store
# ---------------------------------------------------------------------------

_VECTORSTORE = None


def get_vectorstore():
    global _VECTORSTORE
    if _VECTORSTORE is not None:
        return _VECTORSTORE
    if not _chroma_available:
        return None
    embeddings = get_embeddings()
    if embeddings is None:
        return None
    try:
        _VECTORSTORE = _chroma(
            collection_name=CHROMA_COLLECTION,
            embedding_function=embeddings,
            persist_directory=CHROMA_PERSIST_DIR,
        )
        return _VECTORSTORE
    except Exception as exc:
        logger.exception("Failed to open Chroma: %s", exc)
        return None


# ---------------------------------------------------------------------------
# BM25 index (rebuilt lazily from whatever is in Chroma)
# ---------------------------------------------------------------------------

_BM25_INDEX: Optional[Tuple[Any, List[Dict[str, Any]]]] = None
_BM25_CACHE_VERSION: Optional[int] = None


_TOKENIZE_RE = re.compile(r"[A-Za-z0-9_]+")


def _tokenize(text: str) -> List[str]:
    return [t.lower() for t in _TOKENIZE_RE.findall(text or "")]


def _build_bm25_index() -> Optional[Tuple[Any, List[Dict[str, Any]]]]:
    """Reconstruct a BM25 index over the same chunks that are in Chroma."""
    if not _bm25_available:
        return None

    vs = get_vectorstore()
    if vs is None:
        return None

    try:
        # Pull all docs from the collection. For a 10-50 doc demo corpus this
        # is fine. For production you'd persist a separate BM25 index.
        raw = vs.get()
    except Exception as exc:
        logger.warning("BM25 build failed (chroma.get): %s", exc)
        return None

    docs = raw.get("documents") or []
    metas = raw.get("metadatas") or []
    if not docs:
        return None

    # Use the *number of items* as a cheap cache-buster. If the corpus grows
    # we rebuild.
    version = len(docs)
    global _BM25_INDEX, _BM25_CACHE_VERSION
    if _BM25_INDEX is not None and _BM25_CACHE_VERSION == version:
        return _BM25_INDEX

    tokenized = [_tokenize(d) for d in docs]
    index = _bm25(tokenized)
    rows = [{"content": d, "metadata": m or {}} for d, m in zip(docs, metas)]
    _BM25_INDEX = (index, rows)
    _BM25_CACHE_VERSION = version
    logger.info("BM25 index built over %d chunks", len(rows))
    return _BM25_INDEX


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def _stub_results(query: str) -> List[Dict[str, Any]]:
    return [
        {
            "content": (
                f"(stub) No index hit for '{query}'. In production this would return "
                "the closest maintenance work order or SOP chunk."
            ),
            "metadata": {"source": "stub"},
            "similarity_score": 0.0,
            "retrieval": "stub",
        }
    ]


def _normalize_vector(distance: float) -> float:
    # Chroma default distance is L2 squared for cosine-normalized embeddings,
    # so 0 = identical, 2 = opposite. Convert to a 0..1 similarity.
    return max(0.0, 1.0 - float(distance) / 2.0)


def search_documents(
    query: str,
    top_k: int = 5,
    *,
    use_bm25: bool = True,
    use_vector: bool = True,
) -> List[Dict[str, Any]]:
    """Hybrid retrieval. Returns top-k chunks with a fused similarity score.

    Each result contains: {content, metadata, similarity_score, retrieval}
    where `retrieval` is one of: "vector", "bm25", "rrf", "stub".
    """
    if not query or not query.strip():
        return []

    vector_hits: List[Dict[str, Any]] = []
    bm25_hits: List[Dict[str, Any]] = []

    if use_vector:
        vs = get_vectorstore()
        if vs is not None:
            try:
                results = vs.similarity_search_with_score(query, k=max(top_k, 5))
                for doc, distance in results:
                    vector_hits.append({
                        "content": doc.page_content,
                        "metadata": doc.metadata or {},
                        "score": _normalize_vector(distance),
                    })
            except Exception as exc:
                logger.warning("Vector search failed: %s", exc)

    if use_bm25:
        bm = _build_bm25_index()
        if bm is not None:
            index, rows = bm
            try:
                scores = index.get_scores(_tokenize(query))
                ranked = sorted(enumerate(scores), key=lambda x: x[1], reverse=True)[: max(top_k, 5)]
                for i, s in ranked:
                    if s <= 0:
                        continue
                    bm25_hits.append({
                        "content": rows[i]["content"],
                        "metadata": rows[i]["metadata"],
                        "score": float(s),
                    })
            except Exception as exc:
                logger.warning("BM25 scoring failed: %s", exc)

    fused = _reciprocal_rank_fusion(vector_hits, bm25_hits, k=top_k)

    if not fused:
        return _stub_results(query)

    return fused


def _reciprocal_rank_fusion(
    vector_hits: List[Dict[str, Any]],
    bm25_hits: List[Dict[str, Any]],
    *,
    k: int = 5,
    c: int = 60,
) -> List[Dict[str, Any]]:
    """Reciprocal rank fusion. RRF score = sum(1 / (c + rank)) across lists.

    Each hit carries the source list so the UI can show "vector match" vs
    "keyword match" badges.
    """
    rrf: Dict[str, Dict[str, Any]] = {}

    def _key(item: Dict[str, Any]) -> str:
        meta = item.get("metadata") or {}
        return f"{meta.get('document_id', '?')}::{hash(item['content'])}"

    for rank, item in enumerate(vector_hits):
        key = _key(item)
        rrf.setdefault(key, {"content": item["content"], "metadata": item["metadata"], "score": 0.0, "sources": []})
        rrf[key]["score"] += 1.0 / (c + rank + 1)
        rrf[key]["sources"].append("vector")

    for rank, item in enumerate(bm25_hits):
        key = _key(item)
        rrf.setdefault(key, {"content": item["content"], "metadata": item["metadata"], "score": 0.0, "sources": []})
        rrf[key]["score"] += 1.0 / (c + rank + 1)
        rrf[key]["sources"].append("bm25")

    ranked = sorted(rrf.values(), key=lambda x: x["score"], reverse=True)[:k]

    # Normalize RRF to 0..1
    max_score = ranked[0]["score"] if ranked else 1.0
    out: List[Dict[str, Any]] = []
    for item in ranked:
        norm = item["score"] / max_score if max_score else 0.0
        retrieval = "rrf" if len(item["sources"]) > 1 else item["sources"][0]
        out.append({
            "content": item["content"],
            "metadata": item["metadata"],
            "similarity_score": round(norm, 4),
            "retrieval": retrieval,
        })
    return out


# ---------------------------------------------------------------------------
# Indexing helper - exposed for the ingestion pipeline
# ---------------------------------------------------------------------------

def add_texts(texts: List[str], metadatas: List[Dict[str, Any]]) -> bool:
    """Add chunks to both Chroma (vector) and the in-memory BM25 cache."""
    if not texts:
        return True

    vs = get_vectorstore()
    if vs is not None:
        try:
            vs.add_texts(texts=texts, metadatas=metadatas)
            try:
                vs.persist()
            except AttributeError:
                pass
        except Exception as exc:
            logger.warning("Chroma add_texts failed: %s", exc)

    # Reset BM25 so it rebuilds on the next query.
    global _BM25_INDEX, _BM25_CACHE_VERSION
    _BM25_INDEX = None
    _BM25_CACHE_VERSION = None

    return True


def index_size() -> int:
    """Best-effort count of chunks in the index."""
    vs = get_vectorstore()
    if vs is None:
        return 0
    try:
        return int(vs._collection.count())  # type: ignore[attr-defined]
    except Exception:
        return 0
