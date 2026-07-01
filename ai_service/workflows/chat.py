import logging
import os
from typing import List, Dict, Any, TypedDict, Annotated, Sequence, AsyncIterator
import operator

from langchain_core.messages import (
    BaseMessage,
    HumanMessage,
    AIMessage,
    SystemMessage,
    ToolMessage,
)
from langgraph.graph import StateGraph, END
from langchain_groq import ChatGroq
from langchain_core.tools import tool

from workflows.retrieval import search_documents
from workflows.agents import (
    perform_root_cause_analysis,
    check_compliance_gap,
    analyze_lessons_learned,
)

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

SYSTEM_PROMPT = (
    "You are the Industrial Brain AI, an expert assistant for industrial engineers, "
    "maintenance teams, and compliance officers. You have access to a Knowledge Graph "
    "(Neo4j) and a Vector Database of SOPs, maintenance logs, and incident reports. "
    "Always call your tools first to ground your answer in the actual document corpus. "
    "Cite your sources and be precise. If a tool returns no data, say so clearly rather "
    "than fabricating information."
)


class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]


# ---- Tools ----------------------------------------------------------------

@tool
def get_rca(asset_id: str) -> str:
    """Perform Root Cause Analysis on an equipment failure for the given asset id (e.g. P-204)."""
    return perform_root_cause_analysis(asset_id)


@tool
def check_compliance(regulation_name: str, process_name: str) -> str:
    """Check compliance gaps between a regulation (e.g. ISO 9001, OSHA 1910.147) and a process / SOP name."""
    return check_compliance_gap(regulation_name, process_name)


@tool
def get_lessons_learned(issue_description: str) -> str:
    """Retrieve historical lessons learned about a specific issue or failure mode."""
    return analyze_lessons_learned(issue_description)


@tool
def search_knowledge_base(query: str) -> str:
    """Search the general industrial knowledge base for engineering procedures, SOPs or work orders."""
    docs = search_documents(query, top_k=3)
    return "\n\n".join(d.get("content", "") for d in docs if d.get("content"))


TOOLS = [search_knowledge_base]
TOOL_BY_NAME = {t.name: t for t in TOOLS}

if GROQ_API_KEY:
    # The streaming variant streams tokens; tool bindings work the same way.
    llm = ChatGroq(
        model=GROQ_MODEL,
        groq_api_key=GROQ_API_KEY,
        temperature=0,
        max_tokens=256,
    ).bind_tools(TOOLS)
else:
    llm = None


# ---- Graph nodes ----------------------------------------------------------

def call_model(state: AgentState):
    if not llm:
        return {
            "messages": [
                AIMessage(
                    content=(
                        "GROQ_API_KEY is not configured. The agent cannot run real "
                        "tool-augmented inference. Set GROQ_API_KEY in the ai_service "
                        "environment to enable it."
                    )
                )
            ]
        }

    messages = state["messages"]
    if not any(isinstance(m, SystemMessage) for m in messages):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + list(messages)
    
    # Truncate messages to prevent overflowing the 6000 TPM limit
    if len(messages) > 10:
        # Keep system prompt and last 9 messages
        messages = [messages[0]] + messages[-9:]

    try:
        response = llm.invoke(messages)
    except Exception as exc:
        logger.exception("LLM invocation failed")
        return {"messages": [AIMessage(content=f"LLM call failed: {exc}")]}

    return {"messages": [response]}


def call_tools(state: AgentState):
    messages = state["messages"]
    last_message = messages[-1]
    tool_messages: List[ToolMessage] = []

    tool_calls = getattr(last_message, "tool_calls", None) or []
    for tool_call in tool_calls:
        name = tool_call.get("name")
        args = tool_call.get("args", {}) or {}
        tool_id = tool_call.get("id")

        tool = TOOL_BY_NAME.get(name)
        if tool is None:
            content = f"Tool '{name}' is not registered."
        else:
            try:
                content = str(tool.invoke(args))
            except Exception as exc:
                logger.exception("Tool %s failed with args=%s", name, args)
                content = f"Tool '{name}' failed: {exc}"

        tool_messages.append(
            ToolMessage(content=content, name=name or "unknown", tool_call_id=tool_id or "")
        )

    return {"messages": tool_messages}


def should_continue(state: AgentState) -> str:
    last_message = state["messages"][-1]
    tool_calls = getattr(last_message, "tool_calls", None) or []
    return "continue" if tool_calls else "end"


# ---- Graph assembly -------------------------------------------------------

workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("tools", call_tools)
workflow.set_entry_point("agent")
workflow.add_conditional_edges("agent", should_continue, {"continue": "tools", "end": END})
workflow.add_edge("tools", "agent")
app_graph = workflow.compile()


# ---- Helpers --------------------------------------------------------------

def _to_lc_messages(messages: List[Dict[str, str]]) -> List[BaseMessage]:
    out: List[BaseMessage] = []
    for m in messages:
        role = m.get("role")
        content = (m.get("content") or "").strip()
        if not content:
            continue
        if role == "user":
            out.append(HumanMessage(content=content))
        elif role == "assistant":
            out.append(AIMessage(content=content))
    return out


def _collect_citations(final_state: Dict[str, Any]) -> List[Dict[str, Any]]:
    citations: List[Dict[str, Any]] = []
    for msg in final_state.get("messages", []):
        if isinstance(msg, ToolMessage):
            content = (msg.content or "").strip()
            if not content:
                continue
            citations.append({
                "title": msg.name,
                "content": content[:280],
            })
    return citations


# ---- Public entry points --------------------------------------------------

def generate_chat_response(messages: List[Dict[str, str]]) -> Dict[str, Any]:
    """Run the LangGraph conversation. Returns a JSON-shaped dict for the backend to forward."""
    lc_messages = _to_lc_messages(messages)
    if not lc_messages:
        return {"response": "Please ask a question.", "citations": [], "confidence_score": 0.0}

    try:
        final_state = app_graph.invoke({"messages": lc_messages})
        final_message = final_state["messages"][-1].content
        citations = _collect_citations(final_state)
    except Exception as exc:
        logger.exception("Graph execution failed")
        return {
            "response": "I encountered an internal error while processing your request.",
            "citations": [],
            "confidence_score": 0.0,
            "error": str(exc),
        }

    return {
        "response": final_message,
        "citations": citations,
        "confidence_score": 0.95 if llm is not None else 0.0,
    }


# ---- Streaming variant ----------------------------------------------------

async def stream_chat_response(messages: List[Dict[str, str]]) -> AsyncIterator[Dict[str, Any]]:
    """Async generator that yields SSE-ready events for the streaming endpoint.

    Strategy: drive the graph step by step. Emit a `phase` event each time the
    agent invokes a tool (or starts synthesizing), a `citation` for each tool
    result, and finally a `done` with the final answer. Token-level streaming
    is a TODO if you swap in a model that supports it - for Llama 3 70B via
    Groq in this stack, the agent turn is short enough that step-level events
    feel near-instant.
    """
    lc_messages = _to_lc_messages(messages)
    if not lc_messages:
        yield {"event": "done", "data": {"response": "Please ask a question.", "citations": [], "confidence_score": 0.0}}
        return

    if not llm:
        yield {
            "event": "done",
            "data": {
                "response": (
                    "GROQ_API_KEY is not configured. The agent cannot run real "
                    "tool-augmented inference."
                ),
                "citations": [],
                "confidence_score": 0.0,
            },
        }
        return

    # Tell the UI what the agent is about to do.
    yield {"event": "phase", "data": {"name": "thinking", "label": "Planning next action"}}

    state: Dict[str, Any] = {"messages": []}
    state["messages"] = list(_seed_with_system(lc_messages))
    citations: List[Dict[str, Any]] = []
    final_text: str = ""
    max_steps = 6  # safety cap

    try:
        for step in range(max_steps):
            # 1. Run the agent node
            state = _merge_state(state, call_model(state))
            last = state["messages"][-1]

            # 2. If the agent called tools, run them and loop
            tool_calls = getattr(last, "tool_calls", None) or []
            if tool_calls:
                for tc in tool_calls:
                    name = tc.get("name") or "tool"
                    args = tc.get("args") or {}
                    yield {
                        "event": "phase",
                        "data": {
                            "name": "tool",
                            "tool": name,
                            "args": args,
                            "label": _phase_label(name, args),
                        },
                    }

                state = _merge_state(state, call_tools(state))

                # Emit a citation per tool result so the UI can show "Sources used"
                for msg in state["messages"][-len(tool_calls):]:
                    if isinstance(msg, ToolMessage):
                        citations.append({
                            "title": msg.name,
                            "content": (msg.content or "")[:280],
                        })
                        yield {
                            "event": "citation",
                            "data": {"title": msg.name, "content": (msg.content or "")[:280]},
                        }

                # Loop - the agent gets the tool results and decides what to do next.
                yield {"event": "phase", "data": {"name": "thinking", "label": "Synthesizing answer"}}
                continue

            # 3. No tool calls -> the agent gave us a final answer
            final_text = last.content if hasattr(last, "content") else str(last)
            break
        else:
            final_text = "The agent reached its step limit. Please rephrase your question."
    except Exception as exc:
        logger.exception("Streaming graph failed")
        yield {"event": "error", "data": {"message": str(exc)}}
        return

    yield {
        "event": "done",
        "data": {
            "response": final_text,
            "citations": citations,
            "confidence_score": 0.95,
        },
    }


def _seed_with_system(messages: List[BaseMessage]) -> List[BaseMessage]:
    if any(isinstance(m, SystemMessage) for m in messages):
        return list(messages)
    return [SystemMessage(content=SYSTEM_PROMPT)] + list(messages)


def _merge_state(state: Dict[str, Any], delta: Dict[str, Any]) -> Dict[str, Any]:
    """The graph nodes return {'messages': [...]} - merge into the running state."""
    new_messages = list(state.get("messages", [])) + list(delta.get("messages", []))
    return {**state, "messages": new_messages}


def _phase_label(tool_name: str, args: Dict[str, Any]) -> str:
    if tool_name == "get_rca":
        asset = args.get("asset_id", "?")
        return f"Running root cause analysis on {asset}"
    if tool_name == "check_compliance":
        return f"Checking {args.get('regulation_name', '?')} compliance"
    if tool_name == "get_lessons_learned":
        return f"Reviewing lessons learned for {args.get('issue_description', '?')[:60]}"
    if tool_name == "search_knowledge_base":
        return f"Searching the knowledge base for '{str(args.get('query', ''))[:60]}'"
    return f"Calling {tool_name}"
