"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  Bot,
  FileText,
  Send,
  Sparkles,
  User,
  Wand2,
  AlertCircle,
  BookOpen,
  Wrench,
  ShieldCheck,
  History,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { Card } from "@/components/ui/Card";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { ThinkingIndicator } from "@/components/ThinkingIndicator";
import { QUICK_PROMPTS } from "@/components/Topbar";
import { cn } from "@/lib/utils";

type Role = "user" | "assistant";
type AgentPhase = "rca" | "compliance" | "lessons" | "search" | "synthesizing";

interface Citation {
  title?: string;
  content?: string;
}

interface Message {
  id: string;
  role: Role;
  content: string;
  citations?: Citation[];
  confidence?: number;
  phases?: AgentPhase[];
  error?: boolean;
  pending?: boolean;
}

const PHASE_LABELS: Record<AgentPhase, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  rca: { label: "Querying Knowledge Graph", icon: Wrench },
  compliance: { label: "Cross-checking compliance", icon: ShieldCheck },
  lessons: { label: "Reviewing lessons learned", icon: History },
  search: { label: "Searching documents", icon: BookOpen },
  synthesizing: { label: "Synthesizing answer", icon: Sparkles },
};

function inferPhases(prompt: string): AgentPhase[] {
  const p = prompt.toLowerCase();
  const phases: AgentPhase[] = [];
  if (/fail|root cause|rca|pump|compressor|boiler|vibration|fault|breakdown/.test(p)) {
    phases.push("rca", "search");
  }
  if (/compliance|iso|osha|epa|regulation|sop|audit|standard/.test(p)) {
    phases.push("compliance", "search");
  }
  if (/lesson|near.?miss|incident|history|previous/.test(p)) {
    phases.push("lessons", "search");
  }
  if (phases.length === 0) phases.push("search");
  phases.push("synthesizing");
  return phases;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I'm your **Industrial Brain AI**. I have access to:\n\n- 🧠 A **Knowledge Graph** of every asset, failure and regulation\n- 📚 A **Vector Database** of SOPs, manuals and incident reports\n- 🛠️ Specialized tools for **Root Cause Analysis**, **Compliance** and **Lessons Learned**\n\nAsk me anything about a piece of equipment, a procedure, or an incident — I'll cross-reference your full document corpus to give you a grounded answer.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activePhase, setActivePhase] = useState<AgentPhase | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { token } = useAuthStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Auto-resize textarea up to 6 rows
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [input]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMessage: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const pendingAssistantId = `a-${Date.now()}`;
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const phases = inferPhases(trimmed);
    let pIdx = 0;
    setActivePhase(phases[0]);

    // Tick through phases to give the user something alive to look at
    // while the real LangGraph round-trip happens in the background.
    const phaseTimer = setInterval(() => {
      pIdx += 1;
      if (pIdx < phases.length) {
        setActivePhase(phases[pIdx]);
      }
    }, 1100);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          }),
        },
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(
          errText
            ? `Request failed (${response.status}): ${errText}`
            : `Request failed with status ${response.status}`,
        );
      }

      const data = await response.json();
      const assistant: Message = {
        id: pendingAssistantId,
        role: "assistant",
        content: data.response || "(no response)",
        citations: Array.isArray(data.citations) ? data.citations : [],
        confidence: typeof data.confidence_score === "number" ? data.confidence_score : undefined,
      };
      setMessages((prev) => [...prev, assistant]);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setMessages((prev) => [
        ...prev,
        {
          id: pendingAssistantId,
          role: "assistant",
          content: `I couldn't reach the AI service. ${message}`,
          error: true,
        },
      ]);
    } finally {
      clearInterval(phaseTimer);
      setActivePhase(null);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col gap-4">
      <PageHeader
        eyebrow="Expert Knowledge Copilot"
        title="Chat with your factory"
        description="Powered by LangGraph. Every answer is grounded in your documents, knowledge graph and historical incidents."
        action={
          <StatusBadge variant="success" dot>
            4 tools available
          </StatusBadge>
        }
      />

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}

            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500/30 to-violet-500/30 ring-1 ring-white/10">
                    <Bot className="h-4 w-4 text-accent-200" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <ThinkingIndicator
                      message={
                        activePhase
                          ? PHASE_LABELS[activePhase].label
                          : "Thinking…"
                      }
                    />
                    {activePhase && (
                      <div className="flex flex-wrap gap-1.5 pl-1 text-[11px] text-ink-500">
                        Thinking: {PHASE_LABELS[activePhase].label}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-white/5 bg-black/30 px-4 py-4 backdrop-blur-xl sm:px-8">
          <div className="mx-auto max-w-3xl space-y-3">
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="group flex items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.03] px-3 py-1.5 text-xs text-ink-300 transition-all hover:border-accent-500/40 hover:bg-accent-500/10 hover:text-accent-200"
                  >
                    <Wand2 className="h-3 w-3 text-ink-500 group-hover:text-accent-300" />
                    {p}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="group relative flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 transition-all focus-within:border-accent-500/40 focus-within:bg-white/[0.06] focus-within:shadow-glow-blue"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about Pump P-204, ISO 9001 compliance, or last week's near-miss…"
                rows={1}
                className="flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-ink-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-ink-950 transition-all hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="text-center text-[11px] text-ink-500">
              The agent will call tools to ground answers in your documents. Press{" "}
              <kbd className="rounded border border-white/10 bg-white/5 px-1 text-[10px]">
                Enter
              </kbd>{" "}
              to send,{" "}
              <kbd className="rounded border border-white/10 bg-white/5 px-1 text-[10px]">
                Shift+Enter
              </kbd>{" "}
              for new line.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-end gap-3"
      >
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-accent-500 to-accent-600 px-4 py-3 text-sm text-white shadow-lg shadow-accent-900/30 sm:max-w-[70%]">
          {message.content}
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10">
          <User className="h-4 w-4 text-ink-300" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-3"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500/30 to-violet-500/30 ring-1 ring-white/10">
        <Bot className="h-4 w-4 text-accent-200" />
      </div>
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "rounded-2xl rounded-tl-md border bg-white/[0.03] px-4 py-3 backdrop-blur-sm",
            message.error
              ? "border-rose-500/30 bg-rose-500/5"
              : "border-white/5",
          )}
        >
          {message.error ? (
            <div className="flex items-start gap-2 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message.content}</span>
            </div>
          ) : (
            <Markdown>{message.content}</Markdown>
          )}
        </div>

        {(message.citations?.length || 0) > 0 && (
          <div className="mt-3 space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
              Sources ({message.citations!.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {message.citations!.map((c, i) => (
                <div
                  key={i}
                  className="group flex max-w-xs items-start gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5 text-[11px] text-ink-300 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
                  title={c.content}
                >
                  <FileText className="mt-0.5 h-3 w-3 shrink-0 text-accent-400" />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-ink-100">
                      {c.title || `Source ${i + 1}`}
                    </div>
                    {c.content && (
                      <div className="line-clamp-1 text-ink-500">{c.content}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {typeof message.confidence === "number" && (
          <div className="mt-2 text-[10px] text-ink-500">
            Confidence · {Math.round(message.confidence * 100)}%
          </div>
        )}
      </div>
    </motion.div>
  );
}
