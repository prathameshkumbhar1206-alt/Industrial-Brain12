"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Cpu,
  Network,
  ShieldCheck,
  Sparkles,
  Wrench,
  Activity,
  Brain,
  Database,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Expert Knowledge Copilot",
    body: "A LangGraph agent that fuses a knowledge graph with vector search. Ask in plain English; get cited, grounded answers.",
  },
  {
    icon: Network,
    title: "Unified Knowledge Graph",
    body: "Every document — P&IDs, SOPs, work orders — becomes nodes and edges your team can actually navigate.",
  },
  {
    icon: Wrench,
    title: "Maintenance Intelligence",
    body: "Predictive failure windows, root-cause synthesis, and prescriptive actions, all from your own data.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance & Audit",
    body: "ISO, OSHA, EPA, OISD — automatically map controls, surface gaps, and generate evidence packages.",
  },
  {
    icon: Activity,
    title: "Lessons Learned Engine",
    body: "Connect the dots between incidents, near-misses and quality non-conformances no single person could spot alone.",
  },
  {
    icon: Database,
    title: "Universal Document Ingestion",
    body: "PDFs, scanned forms, spreadsheets, CAD, email archives — extracted, embedded and linked into a single brain.",
  },
];

const stats = [
  { label: "Search time saved", value: "35%" },
  { label: "Unplanned downtime ↓", value: "22%" },
  { label: "Knowledge captured", value: "100%" },
  { label: "Audit prep time", value: "−60%" },
];

export default function Home() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-ink-950 text-white">
      {/* Background flair */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-30 mask-fade-b"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[640px] w-[1100px] -translate-x-1/2 rounded-full bg-accent-500/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-[40%] -z-10 h-[420px] w-[420px] rounded-full bg-violet-500/20 blur-3xl"
      />

      {/* Top nav */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent-500 to-violet-600 shadow-glow-blue">
            <Cpu className="h-4 w-4 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-ink-950 bg-emerald-400" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight">
              Industrial<span className="text-accent-400">Brain</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-ink-500">
              AI Platform
            </span>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-ink-300 md:flex">
          <a href="#capabilities" className="hover:text-white">Capabilities</a>
          <a href="#impact" className="hover:text-white">Impact</a>
          <a href="#stack" className="hover:text-white">Stack</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-secondary">Sign in</Link>
          <Link href="/login" className="btn-primary hidden sm:inline-flex">
            Launch dashboard
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-6 pb-20 pt-10 text-center sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-ink-200 backdrop-blur"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent-300" />
          <span>Built for asset-intensive industry · 2026</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl"
        >
          Your factory&apos;s
          <br />
          <span className="text-gradient">collective intelligence</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-ink-300 sm:text-lg"
        >
          Industrial Brain AI unifies every drawing, work order, SOP and incident report
          into a queryable, continuously-updated operational brain — accessible from any
          device, by any role, at the point of need.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link href="/login" className="btn-primary px-6 py-3 text-sm">
            <Sparkles className="h-4 w-4" />
            Try the demo
            <ChevronRight className="h-3.5 w-3.5 opacity-70" />
          </Link>
          <Link href="#capabilities" className="btn-secondary px-6 py-3 text-sm">
            See capabilities
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-10 flex items-center gap-2 rounded-full border border-white/5 bg-black/30 px-3 py-1.5 text-[11px] text-ink-400 backdrop-blur"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          Demo credentials: <code className="text-ink-200">admin@factory.com / admin123</code>
        </motion.div>
      </section>

      {/* Stats */}
      <section id="impact" className="relative z-10 mx-auto max-w-6xl px-6 pb-20">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="glass p-5"
            >
              <div className="text-3xl font-semibold tabular-nums text-white">{s.value}</div>
              <div className="mt-1 text-xs text-ink-400">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 flex flex-col items-start gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
            Capabilities
          </span>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Everything an industrial brain should do.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:border-white/10 hover:bg-white/[0.04]"
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent-500/20 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/0">
                <f.icon className="h-5 w-5 text-accent-300" />
              </div>
              <h3 className="relative mt-4 text-base font-semibold text-white">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-ink-400">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stack callout */}
      <section
        id="stack"
        className="relative z-10 mx-auto max-w-6xl px-6 pb-28"
      >
        <div className="glass-strong relative overflow-hidden p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl"
          />
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                Under the hood
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                A modern agentic stack
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-300">
                Groq-powered Llama 3 70B for fast inference. LangGraph for orchestration.
                Neo4j for the knowledge graph, ChromaDB for vector recall, Postgres for
                transactional state. All behind a glass-morphic Next.js 14 interface.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "Next.js 14",
                  "FastAPI",
                  "LangGraph",
                  "LangChain",
                  "Groq · Llama 3 70B",
                  "Neo4j",
                  "ChromaDB",
                  "PostgreSQL",
                ].map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 backdrop-blur">
                <div className="mb-3 flex items-center gap-2 border-b border-white/5 pb-3">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[10px] font-mono text-ink-500">langgraph-state</span>
                </div>
                <pre className="overflow-x-auto text-[12px] leading-relaxed text-ink-300">
                  <code>
{`StateGraph(AgentState)
  ├─ agent    (Llama 3 70B · Groq)
  └─ tools    ┌─ get_rca
              ├─ check_compliance
              ├─ get_lessons_learned
              └─ search_knowledge_base

Supervisor loop: agent ⇄ tools → END`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 px-6 py-8 text-center text-xs text-ink-500">
        Industrial Brain AI · Built for the Industrial Knowledge Intelligence track
      </footer>
    </main>
  );
}
