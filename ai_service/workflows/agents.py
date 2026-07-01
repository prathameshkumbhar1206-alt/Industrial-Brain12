"""
Agent tool implementations. Each one queries the knowledge graph when available
and falls back to fixture data (incidents, work orders, regulations) when
Neo4j is empty or unreachable - so the demo always has grounded context.
"""
import logging
import os
from typing import Dict, Any, List

from workflows.retrieval import search_documents
from workflows.graph import driver as neo4j_driver
from ingestion.seed_data import MOCK_WORK_ORDERS, MOCK_INCIDENTS

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _neo4j_available() -> bool:
    return neo4j_driver is not None


def _run_cypher(query: str, **params) -> List[Dict[str, Any]]:
    """Execute a read-only Cypher query. Returns [] on any failure."""
    if not _neo4j_available():
        return []
    try:
        with neo4j_driver.session() as session:
            result = session.run(query, **params)
            return [dict(record) for record in result]
    except Exception as exc:
        logger.warning("Cypher query failed: %s", exc)
        return []


# ---------------------------------------------------------------------------
# Tools
# ---------------------------------------------------------------------------

def perform_root_cause_analysis(asset_id: str) -> str:
    """
    Root Cause Analysis for the given asset. Pulls the asset's known failures
    and related work orders from the graph, then runs a hybrid vector search
    over historical maintenance logs and incident reports.
    """
    logger.info("RCA for asset=%s", asset_id)

    graph_data = ""
    if _neo4j_available():
        records = _run_cypher(
            """
            MATCH (a {id: $asset_id})-[r]->(related)
            RETURN type(r) AS relationship,
                   labels(related)[0] AS type,
                   related.id AS id,
                   coalesce(related.name, related.summary, related.date) AS detail
            LIMIT 30
            """,
            asset_id=asset_id,
        )
        if records:
            lines = [f"- {r['relationship']} -> [{r['type']}] {r['id']}: {r['detail']}" for r in records]
            graph_data = f"Knowledge Graph events for {asset_id}:\n" + "\n".join(lines)
        else:
            graph_data = f"No structural events for {asset_id} in the knowledge graph."

        # Also pull the most recent work orders
        wo_records = _run_cypher(
            """
            MATCH (a {id: $asset_id})-[:HAS_WORK_ORDER]->(w)
            RETURN w.id AS id, w.date AS date, w.type AS type,
                   w.summary AS summary, w.technician AS technician
            ORDER BY w.date DESC LIMIT 5
            """,
            asset_id=asset_id,
        )
        if wo_records:
            graph_data += "\n\nRecent work orders:\n" + "\n".join(
                f"- {r['id']} ({r['date']}, {r['type']}, {r['technician']}): {r['summary']}"
                for r in wo_records
            )
    else:
        # Fixture fallback
        relevant = [wo for wo in MOCK_WORK_ORDERS if wo["asset_id"].upper() == asset_id.upper()]
        incidents = [i for i in MOCK_INCIDENTS if i["asset"].upper() == asset_id.upper()]
        lines = []
        for wo in relevant:
            lines.append(f"- WO {wo['id']} ({wo['date']}, {wo['type']}, {wo['technician']}): {wo['summary']}")
        for inc in incidents:
            lines.append(f"- Incident {inc['id']} ({inc['date']}, {inc['category']}): {inc['summary']}")
        graph_data = f"Knowledge Graph events for {asset_id} (from fixtures):\n" + (
            "\n".join(lines) if lines else f"No historical events for {asset_id} in fixtures."
        )

    # Hybrid (vector + BM25) search over the document corpus
    vector_results = search_documents(f"failure root cause maintenance {asset_id}", top_k=4)
    vector_lines = []
    for i, doc in enumerate(vector_results):
        src = (doc.get("metadata") or {}).get("title", "document")
        vector_lines.append(f"[{i+1}] {src} ({doc.get('retrieval', 'vector')}): {doc.get('content', '')[:400]}")
    vector_data = "Document corpus hits:\n" + "\n".join(vector_lines) if vector_lines else "No document hits."

    return (
        f"--- ROOT CAUSE ANALYSIS CONTEXT FOR {asset_id} ---\n\n"
        f"{graph_data}\n\n"
        f"{vector_data}\n"
        "--- END CONTEXT ---\n"
        "INSTRUCTIONS: Use the graph events and document hits to synthesize a probable "
        "Root Cause Analysis. Highlight recurring issues and cite specific work orders / "
        "incidents by ID."
    )


def check_compliance_gap(regulation_name: str, process_name: str) -> str:
    """Check for compliance gaps between a regulation and a process / SOP."""
    logger.info("Compliance gap check: regulation=%s process=%s", regulation_name, process_name)

    reg_results = search_documents(
        f"regulatory requirement standard {regulation_name}", top_k=3
    )
    process_results = search_documents(
        f"SOP procedure {process_name}", top_k=3
    )

    reg_context = "\n\n".join(
        f"[{i+1}] {(d.get('metadata') or {}).get('title', 'document')}: {d.get('content', '')}"
        for i, d in enumerate(reg_results)
    )
    process_context = "\n\n".join(
        f"[{i+1}] {(d.get('metadata') or {}).get('title', 'document')}: {d.get('content', '')}"
        for i, d in enumerate(process_results)
    )

    return (
        f"--- COMPLIANCE GAP ANALYSIS ---\n\n"
        f"REGULATION ({regulation_name}):\n{reg_context or '(no matches)'}\n\n"
        f"CURRENT PROCESS ({process_name}):\n{process_context or '(no matches)'}\n\n"
        "--- END CONTEXT ---\n"
        "INSTRUCTIONS: Compare the regulation against the current process. Identify any "
        "specific requirements from the regulation that are missing from the process. "
        "Output a gap analysis with concrete corrective actions."
    )


def analyze_lessons_learned(issue_description: str) -> str:
    """Find historical incidents and near-misses related to the issue."""
    logger.info("Lessons learned: issue=%s", issue_description[:80])

    # Graph: pull incidents that share failure categories
    graph_data = ""
    if _neo4j_available():
        records = _run_cypher(
            """
            MATCH (i:Incident)
            WHERE toLower(i.summary) CONTAINS toLower($needle)
               OR toLower(i.category) CONTAINS toLower($needle)
            RETURN i.id AS id, i.date AS date, i.category AS category, i.summary AS summary
            ORDER BY i.date DESC LIMIT 5
            """,
            needle=issue_description[:50],
        )
        if records:
            graph_data = "Historical incidents:\n" + "\n".join(
                f"- {r['id']} ({r['date']}, {r['category']}): {r['summary']}" for r in records
            )
    else:
        needle = issue_description.lower()
        matching = [
            i for i in MOCK_INCIDENTS
            if needle in i["summary"].lower() or needle in i["category"].lower()
        ]
        if matching:
            graph_data = "Historical incidents (fixtures):\n" + "\n".join(
                f"- {i['id']} ({i['date']}, {i['category']}): {i['summary']}" for i in matching
            )
        else:
            # Surface the broader catalog so the agent always has *something*
            graph_data = "All recent incidents (fixtures):\n" + "\n".join(
                f"- {i['id']} ({i['date']}, {i['category']}): {i['summary']}" for i in MOCK_INCIDENTS
            )

    # Vector + BM25 over the doc corpus
    results = search_documents(f"incident near miss lessons learned {issue_description}", top_k=4)
    context = "\n\n".join(
        f"[{i+1}] {(d.get('metadata') or {}).get('title', 'document')}: {d.get('content', '')}"
        for i, d in enumerate(results)
    )

    return (
        f"--- HISTORICAL LESSONS LEARNED CONTEXT ---\n\n"
        f"{graph_data}\n\n"
        f"Document corpus hits:\n{context or '(no matches)'}\n\n"
        "--- END CONTEXT ---\n"
        "INSTRUCTIONS: Synthesize a 'Lessons Learned' warning summary based on these "
        "historical records that relates to the user's current issue. Call out patterns "
        "and proactive actions."
    )
