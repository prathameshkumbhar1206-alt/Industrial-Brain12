import logging
import os
from typing import List, Optional

from neo4j import GraphDatabase
from neo4j.exceptions import ServiceUnavailable

logger = logging.getLogger(__name__)

NEO4J_URI = os.getenv("NEO4J_URI", "bolt://localhost:7687")
NEO4J_USER = os.getenv("NEO4J_USER", "neo4j")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD", "password")

# Try to construct the driver but don't crash the whole service if Neo4j is
# unreachable at boot - the agent tools will fall back to fixture data.
try:
    driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASSWORD))
    driver.verify_connectivity()
    logger.info("Connected to Neo4j at %s", NEO4J_URI)
except Exception as exc:
    logger.warning("Neo4j unavailable at %s: %s - graph features will use fixtures", NEO4J_URI, exc)
    driver = None


# ---- Pydantic models for structured Groq extraction -----------------------

from pydantic import BaseModel, Field  # noqa: E402
from langchain_groq import ChatGroq  # noqa: E402

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")


class Entity(BaseModel):
    id: str = Field(description="Unique identifier (e.g. P-204, ISO-9001)")
    type: str = Field(description="Asset, FailureCode, Regulation, Personnel, Date")
    name: str = Field(description="Human readable name of the entity")


class Relationship(BaseModel):
    source_id: str
    target_id: str
    type: str = Field(description="REFERENCES, EXPERIENCED, COMPLIES_WITH, MAINTAINED_BY, etc.")


class DocumentAnalytics(BaseModel):
    downtime_hours: float = Field(default=0.0, description="Downtime duration in hours mentioned in the document. 0 if none.")
    cost: float = Field(default=0.0, description="Cost in dollars mentioned in the document. 0 if none.")
    root_cause_type: str = Field(default="Unknown", description="Root cause category: Mechanical, Electrical, Software, Human Error, or Unknown.")


class KnowledgeGraph(BaseModel):
    entities: List[Entity] = Field(default_factory=list)
    relationships: List[Relationship] = Field(default_factory=list)
    analytics: DocumentAnalytics = Field(default_factory=DocumentAnalytics)


def extract_and_store_entities(text: str, document_id: int) -> None:
    """Use ChatGroq to extract entities and relationships from a document chunk."""
    logger.info("Extracting entities for Document %s using Groq", document_id)

    if not GROQ_API_KEY:
        logger.info("No GROQ_API_KEY - skipping real extraction")
        return
    if driver is None:
        logger.info("Neo4j unavailable - skipping graph extraction")
        return

    try:
        llm = ChatGroq(temperature=0, groq_api_key=GROQ_API_KEY, model=GROQ_MODEL, max_tokens=1024)
        extractor = llm.with_structured_output(KnowledgeGraph)
        system_prompt = (
            "You are an expert industrial engineering AI. Extract all key equipment, "
            "failures, processes, and regulations from the text. Output a structured "
            "knowledge graph. ALSO extract the total downtime_hours, cost, and root_cause_type "
            "if mentioned. If not explicitly mentioned, use 0 and 'Unknown'."
        )
        result: KnowledgeGraph = extractor.invoke(f"{system_prompt}\n\nTEXT:\n{text[:4000]}")

        with driver.session() as session:
            # Create the document node with analytics properties
            session.run(
                """
                MERGE (d:Document {id: $id}) 
                SET d.name = $name, 
                    d.downtime_hours = $downtime_hours, 
                    d.cost = $cost, 
                    d.root_cause_type = $root_cause_type
                """,
                id=f"DOC-{document_id}",
                name=f"Document {document_id}",
                downtime_hours=result.analytics.downtime_hours,
                cost=result.analytics.cost,
                root_cause_type=result.analytics.root_cause_type
            )

            for entity in result.entities:
                safe_type = "".join(c for c in entity.type if c.isalnum()) or "Entity"
                session.run(
                    f"MERGE (e:{safe_type} {{id: $id}}) SET e.name = $name",
                    id=entity.id,
                    name=entity.name,
                )
                session.run(
                    f"MATCH (d:Document {{id: $doc_id}}) MATCH (e:{safe_type} {{id: $ent_id}}) "
                    "MERGE (d)-[:REFERENCES]->(e)",
                    doc_id=f"DOC-{document_id}",
                    ent_id=entity.id,
                )

            for rel in result.relationships:
                safe_rel = "".join(c for c in rel.type if c.isalnum() or c == "_").upper() or "RELATED_TO"
                session.run(
                    f"MATCH (a {{id: $source_id}}) MATCH (b {{id: $target_id}}) "
                    f"MERGE (a)-[:{safe_rel}]->(b)",
                    source_id=rel.source_id,
                    target_id=rel.target_id,
                )

        logger.info("Updated Neo4j for Document %s with %d entities", document_id, len(result.entities))
    except Exception as exc:
        logger.exception("Graph extraction failed for document_id=%s: %s", document_id, exc)


def get_graph_data(limit: int = 100) -> dict:
    """Return a subgraph for the ReactFlow visualization."""
    if driver is None:
        return _mock_graph()

    try:
        with driver.session() as session:
            result = session.run(f"MATCH (n)-[r]->(m) RETURN n, r, m LIMIT {int(limit)}")
            nodes = []
            edges = []
            seen = set()

            for record in result:
                n = record["n"]
                m = record["m"]
                r = record["r"]

                if n.element_id not in seen:
                    nodes.append({
                        "id": str(n.element_id),
                        "label": dict(n).get("name", "Unknown"),
                        "type": list(n.labels)[0] if n.labels else "Unknown",
                    })
                    seen.add(n.element_id)
                if m.element_id not in seen:
                    nodes.append({
                        "id": str(m.element_id),
                        "label": dict(m).get("name", "Unknown"),
                        "type": list(m.labels)[0] if m.labels else "Unknown",
                    })
                    seen.add(m.element_id)
                edges.append({
                    "source": str(n.element_id),
                    "target": str(m.element_id),
                    "label": r.type,
                })

            if not nodes:
                return _mock_graph()
            return {"nodes": nodes, "edges": edges}
    except Exception as exc:
        logger.exception("Failed to query Neo4j: %s", exc)
        return _mock_graph()


def _mock_graph() -> dict:
    return {
        "nodes": [
            {"id": "1", "label": "Document 1", "type": "Document"},
            {"id": "2", "label": "Pump P-204", "type": "Asset"},
            {"id": "3", "label": "High Vibration", "type": "FailureCode"},
        ],
        "edges": [
            {"source": "1", "target": "2", "label": "REFERENCES"},
            {"source": "2", "target": "3", "label": "EXPERIENCED"},
        ],
    }

def get_analytics_data() -> dict:
    """Query Neo4j for aggregated document analytics."""
    if driver is None:
        return _mock_analytics()
    
    try:
        with driver.session() as session:
            result = session.run(
                """
                MATCH (d:Document)
                RETURN 
                    sum(d.downtime_hours) as total_downtime,
                    sum(d.cost) as total_cost,
                    d.root_cause_type as cause,
                    count(d) as count
                """
            )
            
            total_downtime = 0
            total_cost = 0
            failure_types = []
            
            for record in result:
                if "total_downtime" in record:
                    total_downtime = record["total_downtime"] or 0
                if "total_cost" in record:
                    total_cost = record["total_cost"] or 0
                
                cause = record["cause"]
                count = record["count"]
                if cause and cause != "Unknown":
                    # map to colors
                    color = "#3b82f6"
                    if cause == "Mechanical": color = "#3b82f6"
                    elif cause == "Electrical": color = "#10b981"
                    elif cause == "Software": color = "#a78bfa"
                    elif cause == "Human Error": color = "#f59e0b"
                    else: color = "#ef4444"
                    
                    failure_types.append({
                        "type": cause,
                        "count": count,
                        "color": color
                    })
            
            return {
                "total_downtime": total_downtime,
                "total_cost": total_cost,
                "failure_types": failure_types
            }
    except Exception as exc:
        logger.exception("Failed to query analytics: %s", exc)
        return _mock_analytics()

def _mock_analytics() -> dict:
    return {
        "total_downtime": 42.5,
        "total_cost": 15000,
        "failure_types": [
            {"type": "Mechanical", "count": 2, "color": "#3b82f6"},
            {"type": "Electrical", "count": 1, "color": "#10b981"}
        ]
    }
