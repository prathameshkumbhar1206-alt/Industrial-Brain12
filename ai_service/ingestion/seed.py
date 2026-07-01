"""
Seed the vector + BM25 index and the knowledge graph on startup if they are empty.

This is what makes the demo work even when Neo4j and Chroma are fresh containers.
"""
from __future__ import annotations

import logging
import os
from typing import Any, Dict

from ingestion.seed_data import SEED_DOCUMENTS, MOCK_WORK_ORDERS, MOCK_INCIDENTS

logger = logging.getLogger(__name__)

# Map the same seed IDs into the graph for the RCA / compliance tools.
SEED_GRAPH_TRIPLES: list[tuple[str, str, str, str]] = [
    # (source_label, source_id, rel_type, target_label, target_id)
    ("Asset", "P-204", "EXPERIENCED", "FailureCode", "BearingDegradation"),
    ("Asset", "P-204", "EXPERIENCED", "FailureCode", "SealLeakage"),
    ("Asset", "P-204", "EXPERIENCED", "FailureCode", "HighVibration"),
    ("Asset", "P-204", "MAINTAINED_BY", "Personnel", "MSingh"),
    ("Asset", "P-204", "MAINTAINED_BY", "Personnel", "RPatel"),
    ("Asset", "P-204", "DOCUMENTED_IN", "Document", "DOC-1001"),
    ("Asset", "P-204", "DOCUMENTED_IN", "Document", "DOC-1005"),
    ("Asset", "P-204", "DOCUMENTED_IN", "Document", "DOC-1007"),
    ("Asset", "P-204", "REFERENCED_IN", "WorkOrder", "WO-87998"),

    ("Asset", "C-101", "EXPERIENCED", "FailureCode", "SealLeakage"),
    ("Asset", "C-101", "EXPERIENCED", "FailureCode", "LOTOViolation"),
    ("Asset", "C-101", "GOVERNED_BY", "Regulation", "OSHA-1910.147"),
    ("Asset", "C-101", "DOCUMENTED_IN", "Document", "DOC-1002"),
    ("Asset", "C-101", "DOCUMENTED_IN", "Document", "DOC-1006"),

    ("Asset", "B-300", "EXPERIENCED", "FailureCode", "HighNOxEmissions"),
    ("Asset", "B-300", "EXPERIENCED", "FailureCode", "ActuatorOverdue"),
    ("Asset", "B-300", "GOVERNED_BY", "Regulation", "ISO-9001"),
    ("Asset", "B-300", "DOCUMENTED_IN", "Document", "DOC-1003"),
    ("Asset", "B-300", "DOCUMENTED_IN", "Document", "DOC-1008"),

    ("Regulation", "OSHA-1910.147", "REFERENCED_IN", "Document", "DOC-1004"),
    ("Regulation", "ISO-9001", "REFERENCED_IN", "Document", "DOC-1008"),

    ("FailureCode", "BearingDegradation", "CAUSED_BY", "FailureCode", "LubricationStarvation"),
    ("FailureCode", "LOTOViolation", "CITED_IN", "Document", "DOC-1006"),
]


def seed_vector_index() -> int:
    """Push all SEED_DOCUMENTS into the vector + BM25 index. Returns count added."""
    from workflows.retrieval import add_texts, index_size

    if index_size() > 0:
        logger.info("Vector index already has %d chunks - skipping seed", index_size())
        return 0

    texts = [d["text"] for d in SEED_DOCUMENTS]
    metadatas = [
        {
            "document_id": d["id"],
            "title": d["title"],
            "type": d["type"],
            "source": d["source"],
        }
        for d in SEED_DOCUMENTS
    ]

    try:
        add_texts(texts, metadatas)
        logger.info("Seeded %d documents into vector + BM25 index", len(texts))
        return len(texts)
    except Exception as exc:
        logger.exception("Failed to seed vector index: %s", exc)
        return 0


def seed_knowledge_graph() -> int:
    """Mirror the seed documents + their relationships into Neo4j.

    Skipped gracefully if Neo4j is unreachable - the demo will still work,
    just with vector-only retrieval.
    """
    try:
        from workflows.graph import driver
    except Exception as exc:
        logger.warning("Could not import Neo4j driver: %s", exc)
        return 0

    if driver is None:
        return 0

    added = 0
    try:
        with driver.session() as session:
            # Documents
            for d in SEED_DOCUMENTS:
                session.run(
                    "MERGE (doc:Document {id: $id}) "
                    "SET doc.name = $name, doc.type = $type",
                    id=f"DOC-{d['id']}",
                    name=d["title"],
                    type=d["type"],
                )
                added += 1

            # Work orders
            for wo in MOCK_WORK_ORDERS:
                session.run(
                    "MERGE (w:WorkOrder {id: $id}) "
                    "SET w.date = $date, w.type = $type, w.summary = $summary, w.technician = $tech "
                    "WITH w "
                    "MATCH (a:Asset {id: $asset}) "
                    "MERGE (a)-[:HAS_WORK_ORDER]->(w)",
                    id=wo["id"],
                    date=wo["date"],
                    type=wo["type"],
                    summary=wo["summary"],
                    tech=wo["technician"],
                    asset=wo["asset_id"],
                )

            # Incidents
            for inc in MOCK_INCIDENTS:
                session.run(
                    "MERGE (i:Incident {id: $id}) "
                    "SET i.date = $date, i.summary = $summary, i.category = $cat "
                    "WITH i "
                    "MATCH (a:Asset {id: $asset}) "
                    "MERGE (a)-[:EXPERIENCED]->(i)",
                    id=inc["id"],
                    date=inc["date"],
                    summary=inc["summary"],
                    cat=inc["category"],
                    asset=inc["asset"],
                )

            # Hand-curated relationships
            for s_label, s_id, rel, t_label, t_id in SEED_GRAPH_TRIPLES:
                safe_rel = "".join(c for c in rel if c.isalnum() or c == "_").upper()
                session.run(
                    f"MERGE (s:{s_label} {{id: $s_id}}) "
                    f"MERGE (t:{t_label} {{id: $t_id}}) "
                    f"MERGE (s)-[:{safe_rel}]->(t)",
                    s_id=s_id,
                    t_id=t_id,
                )

        logger.info("Seeded %d documents + relationships into Neo4j", added)
        return added
    except Exception as exc:
        logger.warning("Failed to seed Neo4j (graph tools will fall back to mock data): %s", exc)
        return 0


def seed_all() -> Dict[str, int]:
    """Convenience wrapper - seed both the vector store and the knowledge graph."""
    return {
        "documents_indexed": seed_vector_index(),
        "graph_nodes_added": seed_knowledge_graph(),
    }
