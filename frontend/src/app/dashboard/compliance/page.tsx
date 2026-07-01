"use client";

import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";

const complianceData = [
  { name: "Safety", score: 98, target: 95 },
  { name: "Environmental", score: 92, target: 90 },
  { name: "Quality (ISO)", score: 100, target: 95 },
  { name: "Operational", score: 88, target: 92 },
];

const trend = [
  { month: "Jan", score: 91 },
  { month: "Feb", score: 92 },
  { month: "Mar", score: 90 },
  { month: "Apr", score: 93 },
  { month: "May", score: 95 },
  { month: "Jun", score: 94.5 },
];

const findings = [
  {
    id: "1",
    title: "SOP violation detected in Maintenance Log #4402",
    detail:
      "Compressor C-101 entry is missing the required Lockout/Tagout signature mandated by OSHA 1910.147.",
    severity: "warning" as const,
    action: "Assign for review",
    regulation: "OSHA 1910.147",
  },
  {
    id: "2",
    title: "Missing audit evidence for Q2 emissions",
    detail:
      "The Q2 Environmental Emission Report is not in the document library. Required for the upcoming EPA audit in 11 days.",
    severity: "danger" as const,
    action: "Request document",
    regulation: "EPA Title V",
  },
  {
    id: "3",
    title: "All June safety inspections verified",
    detail:
      "142 daily safety inspection reports were cross-referenced with asset logs. Zero deviations detected.",
    severity: "success" as const,
    action: "View evidence",
    regulation: "ISO 9001",
  },
];

const severityVariant = { warning: "warning", danger: "danger", success: "success" } as const;
const severityIcon = {
  warning: AlertCircle,
  danger: ShieldAlert,
  success: CheckCircle2,
};
const severityRing = {
  warning: "border-amber-500/20 bg-amber-500/5 text-amber-200",
  danger: "border-rose-500/20 bg-rose-500/5 text-rose-200",
  success: "border-emerald-500/20 bg-emerald-500/5 text-emerald-200",
};

const activeRegulations = [
  { name: "ISO 9001:2015", scope: "Quality Management", score: 100, doc: 84 },
  { name: "OSHA 1910.119", scope: "Process Safety Management", score: 96, doc: 38 },
  { name: "EPA Title V", scope: "Air Permits", score: 92, doc: 17 },
  { name: "OISD-118", scope: "Petroleum Storage", score: 88, doc: 12 },
];

export default function CompliancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance & Audit"
        title="Regulatory intelligence"
        description="Map every active regulation against your procedures, equipment states and inspection records. Auto-generate evidence packages for upcoming audits."
        action={
          <Link href="/dashboard/chat?q=Generate%20audit%20evidence%20package" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            Auto-generate evidence
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Overall Score"
          value="94.5%"
          icon={ShieldCheck}
          trend="up"
          trendLabel="+0.5% this month"
          accent="emerald"
        />
        <StatCard
          label="Findings Open"
          value="12"
          icon={AlertCircle}
          trend="down"
          trendLabel="−3 this week"
          accent="amber"
          delay={0.05}
        />
        <StatCard
          label="Active Regulations"
          value="4"
          icon={FileText}
          trendLabel="ISO 9001, OSHA, EPA, OISD"
          accent="blue"
          delay={0.1}
        />
        <StatCard
          label="Next Audit"
          value="11d"
          icon={ShieldAlert}
          trend="up"
          trendLabel="Q3 Safety Audit"
          accent="rose"
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Compliance by Category</CardTitle>
            <CardDescription>Score vs. regulatory target</CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={complianceData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="barGreen" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                  <linearGradient id="barBlue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#60a5fa" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#7c8493" fontSize={11} tickLine={false} width={110} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(12,15,21,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Legend wrapperStyle={{ fontSize: 11, color: "#a9b0bc" }} />
                <Bar dataKey="score" fill="url(#barGreen)" radius={[0, 4, 4, 0]} name="Your score" />
                <Bar dataKey="target" fill="url(#barBlue)" radius={[0, 4, 4, 0]} name="Target" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>6-Month Trend</CardTitle>
            <CardDescription>Overall compliance score</CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis stroke="#5a6271" fontSize={11} tickLine={false} domain={[85, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(12,15,21,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="url(#trendStroke)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#0c0f15" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Active Regulations</CardTitle>
            <CardDescription>Click a regulation to inspect its controls</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {activeRegulations.map((r, i) => (
                <motion.div
                  key={r.name}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group cursor-pointer rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-semibold text-white">{r.name}</div>
                      <div className="mt-0.5 text-xs text-ink-400">{r.scope}</div>
                    </div>
                    <StatusBadge
                      variant={r.score >= 95 ? "success" : r.score >= 90 ? "info" : "warning"}
                    >
                      {r.score}%
                    </StatusBadge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-ink-500">
                    <span>{r.doc} documents mapped</span>
                    <ChevronRight className="h-3 w-3 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-300" />
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>AI Findings</CardTitle>
            <CardDescription>Auto-detected gaps and opportunities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {findings.map((f, i) => {
              const Icon = severityIcon[f.severity];
              return (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className={`rounded-xl border p-3.5 ${severityRing[f.severity]}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{f.title}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed opacity-80">{f.detail}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <StatusBadge variant={severityVariant[f.severity]} dot={false}>
                          {f.regulation}
                        </StatusBadge>
                        <button className="text-xs font-semibold text-white/80 hover:text-white">
                          {f.action} →
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
