"use client";

import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  FileText,
  Server,
  ArrowUpRight,
  TrendingUp,
  Wrench,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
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

const healthTrend = [
  { name: "Mon", health: 92, predicted: 92 },
  { name: "Tue", health: 88, predicted: 90 },
  { name: "Wed", health: 95, predicted: 93 },
  { name: "Thu", health: 90, predicted: 91 },
  { name: "Fri", health: 85, predicted: 87 },
  { name: "Sat", health: 89, predicted: 88 },
  { name: "Sun", health: 94, predicted: 92 },
];

const documentSources = [
  { name: "P&IDs", value: 428, color: "#3b82f6" },
  { name: "SOPs", value: 312, color: "#10b981" },
  { name: "Inspection", value: 286, color: "#f59e0b" },
  { name: "Work Orders", value: 198, color: "#a78bfa" },
  { name: "Other", value: 24, color: "#64748b" },
];

const complianceByCategory = [
  { name: "Safety", score: 98, target: 95 },
  { name: "Environmental", score: 92, target: 90 },
  { name: "Quality (ISO)", score: 100, target: 95 },
  { name: "Operational", score: 88, target: 90 },
];

const insights = [
  {
    title: "Pump P-204 vibration signature drifting",
    detail: "Bearing degradation predicted within 48h. Bearing housing BR-992 in stock.",
    severity: "warning" as const,
    time: "12m ago",
    tag: "Predictive",
  },
  {
    title: "Compressor C-101 maintenance window",
    detail: "Scheduled outage in 5 days. Last 3 PM tasks have failed prematurely.",
    severity: "info" as const,
    time: "1h ago",
    tag: "Schedule",
  },
  {
    title: "Boiler B-300 emission trend above threshold",
    detail: "NOx up 8% week-over-week. Cross-references to 2 incident reports from 2023.",
    severity: "danger" as const,
    time: "3h ago",
    tag: "Compliance",
  },
  {
    title: "New SOP ingested: Confined Space Entry v3.2",
    detail: "2 entities extracted, 5 relationships added to the knowledge graph.",
    severity: "success" as const,
    time: "6h ago",
    tag: "Knowledge",
  },
];

const severityToVariant = {
  warning: "warning",
  info: "info",
  danger: "danger",
  success: "success",
} as const;

const fade = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.06, ease: "easeOut" as const },
  }),
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Overview"
        title="Good morning, Rajesh"
        description="Your plant is operating at 92% nominal health. 3 items need attention before shift change."
        action={
          <Link href="/dashboard/chat" className="btn-primary">
            <Cpu className="h-4 w-4" />
            Ask the AI
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Assets"
          value="1,248"
          icon={Server}
          trend="up"
          trendLabel="+12 this month"
          accent="blue"
          delay={0}
        />
        <StatCard
          label="Documents Indexed"
          value="45.2K"
          icon={FileText}
          trend="up"
          trendLabel="2.4M entities"
          accent="emerald"
          delay={0.05}
        />
        <StatCard
          label="Active Incidents"
          value="3"
          icon={AlertTriangle}
          trend="down"
          trendLabel="−2 since yesterday"
          accent="amber"
          delay={0.1}
        />
        <StatCard
          label="Compliance Score"
          value="98.2%"
          icon={ShieldCheck}
          trend="up"
          trendLabel="+0.4% vs Q2"
          accent="violet"
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={0}
          className="lg:col-span-4"
        >
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-accent-400" />
                  Fleet Health
                </CardTitle>
                <CardDescription>
                  Actual vs predicted average asset health over the last 7 days
                </CardDescription>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-ink-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-accent-400" /> Actual
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-violet-400" /> Predicted
                </span>
              </div>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={healthTrend} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="healthFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="predictedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#5a6271" fontSize={11} tickLine={false} />
                  <YAxis stroke="#5a6271" fontSize={11} tickLine={false} domain={[70, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(12,15,21,0.95)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      color: "#fff",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    stroke="#a78bfa"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="url(#predictedFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="health"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="url(#healthFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={1}
          className="lg:col-span-3"
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                Document Sources
              </CardTitle>
              <CardDescription>Distribution across the knowledge base</CardDescription>
            </CardHeader>
            <CardContent className="flex h-[280px] items-center gap-4">
              <ResponsiveContainer width="60%" height="100%">
                <PieChart>
                  <Pie
                    data={documentSources}
                    dataKey="value"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    stroke="rgba(0,0,0,0.4)"
                  >
                    {documentSources.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(12,15,21,0.95)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <ul className="flex-1 space-y-2 text-xs">
                {documentSources.map((d) => (
                  <li key={d.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-ink-300">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      {d.name}
                    </span>
                    <span className="tabular-nums text-ink-400">{d.value}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={2}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-amber-400" />
                  AI-Surfaced Insights
                </CardTitle>
                <CardDescription>
                  Issues the agent has correlated across documents, sensors and history
                </CardDescription>
              </div>
              <Link
                href="/dashboard/assets"
                className="text-xs font-medium text-accent-300 hover:text-accent-200"
              >
                View all
                <ArrowUpRight className="ml-0.5 inline h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.map((insight, i) => (
                <motion.div
                  key={insight.title}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
                  className="group flex items-start gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      insight.severity === "warning"
                        ? "bg-amber-500/10 text-amber-400"
                        : insight.severity === "danger"
                          ? "bg-rose-500/10 text-rose-400"
                          : insight.severity === "success"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-sky-500/10 text-sky-400"
                    }`}
                  >
                    {insight.severity === "success" ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : insight.severity === "danger" ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : insight.severity === "warning" ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <TrendingUp className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-white">{insight.title}</h3>
                      <StatusBadge variant={severityToVariant[insight.severity]} dot={false}>
                        {insight.tag}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-ink-400">{insight.detail}</p>
                    <div className="mt-1.5 text-[11px] text-ink-500">{insight.time}</div>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={3}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-violet-400" />
                Compliance vs Target
              </CardTitle>
              <CardDescription>Categories exceeding regulatory minimum</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={complianceByCategory}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="barBlue" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    stroke="#5a6271"
                    fontSize={11}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#7c8493"
                    fontSize={11}
                    tickLine={false}
                    width={90}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(12,15,21,0.95)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 12,
                      color: "#fff",
                    }}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar dataKey="score" fill="url(#barBlue)" radius={[0, 4, 4, 0]} />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke="#a78bfa"
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
