"use client";

import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Cpu,
  ShieldCheck,
  Wrench,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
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

const predictiveData = [
  { day: "Day 1", vibration: 2.1, temp: 45 },
  { day: "Day 2", vibration: 2.2, temp: 46 },
  { day: "Day 3", vibration: 2.5, temp: 48 },
  { day: "Day 4", vibration: 3.1, temp: 52 },
  { day: "Day 5", vibration: 4.8, temp: 58 },
  { day: "Day 6", vibration: 6.2, temp: 65 },
  { day: "Day 7", vibration: 8.5, temp: 75 },
];

const assetRoster = [
  { id: "P-204", name: "Centrifugal Pump P-204", health: 38, status: "critical" as const, eta: "48h" },
  { id: "C-101", name: "Compressor C-101", health: 72, status: "warning" as const, eta: "5d" },
  { id: "B-300", name: "Boiler B-300", health: 81, status: "watch" as const, eta: "12d" },
  { id: "V-512", name: "Heat Exchanger V-512", health: 92, status: "healthy" as const, eta: "—" },
];

const statusVariant = {
  critical: "danger",
  warning: "warning",
  watch: "info",
  healthy: "success",
} as const;

export default function MaintenanceIntelligencePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Maintenance Intelligence"
        title="Predictive Maintenance & RCA"
        description="Fuse work-order history, equipment sensor data, OEM manuals and inspection findings into a single recommendation stream."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="High-Risk Assets"
          value="4"
          icon={AlertTriangle}
          trend="up"
          trendLabel="+1 this week"
          accent="rose"
        />
        <StatCard
          label="Upcoming Maintenance"
          value="12"
          icon={Wrench}
          trend="down"
          trendLabel="−3 vs last week"
          accent="blue"
          delay={0.05}
        />
        <StatCard
          label="Fleet Reliability"
          value="94.2%"
          icon={ShieldCheck}
          trend="up"
          trendLabel="+1.2% this quarter"
          accent="emerald"
          delay={0.1}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-rose-400" />
                Failure Prediction — Pump P-204
              </CardTitle>
              <CardDescription>
                Vibration signature is climbing 4× faster than baseline. Predicted failure in ~48h.
              </CardDescription>
            </div>
            <StatusBadge variant="danger" dot>
              Critical
            </StatusBadge>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={predictiveData} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="vibFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis stroke="#5a6271" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(12,15,21,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                />
                <ReferenceLine y={6} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Critical threshold", fill: "#f59e0b", fontSize: 10, position: "right" }} />
                <Area
                  type="monotone"
                  dataKey="vibration"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  fill="url(#vibFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-accent-400" />
              AI Recommendation
            </CardTitle>
            <CardDescription>Cross-referenced with 4 OEM manuals and 2 prior incidents</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4"
            >
              <div className="flex items-center gap-2 text-rose-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Probable cause · 92% confidence
                </span>
              </div>
              <p className="mt-1.5 text-sm text-ink-100">
                Bearing degradation due to inadequate lubrication. Matches the failure profile
                of <span className="text-white">Incident #4092 (Mar 2024)</span>.
              </p>
            </motion.div>
            <div className="rounded-xl border border-accent-500/20 bg-accent-500/5 p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-accent-300">
                Recommended action
              </div>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-100">
                {[
                  "Schedule downtime for Pump P-204 within 24h",
                  "Replace bearing housing (SKU: BR-992)",
                  "Add monthly lubrication check to CMMS",
                ].map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-300" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="chip">OEM Manual · P-200 series</span>
              <span className="chip">Incident #4092</span>
              <span className="chip">WO #88421</span>
            </div>
            <Link href="/dashboard/chat?q=Why%20is%20Pump%20P-204%20vibrating?" className="btn-secondary w-full">
              Open RCA in AI Chat
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Fleet Health Roster</CardTitle>
          <CardDescription>Every monitored asset, ranked by predicted time-to-failure</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-xl border border-white/5">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.02] text-left text-xs uppercase tracking-wider text-ink-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Asset</th>
                  <th className="px-4 py-3 font-medium">Health</th>
                  <th className="px-4 py-3 font-medium">Time to Failure</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {assetRoster.map((a, i) => (
                  <motion.tr
                    key={a.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="transition-colors hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs text-ink-400">{a.id}</div>
                      <div className="font-medium text-white">{a.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/5">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${a.health}%` }}
                            transition={{ duration: 0.6, delay: i * 0.05 }}
                            className={
                              a.health < 50
                                ? "h-full bg-rose-500"
                                : a.health < 80
                                  ? "h-full bg-amber-500"
                                  : "h-full bg-emerald-500"
                            }
                          />
                        </div>
                        <span className="text-xs tabular-nums text-ink-400">{a.health}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-300">{a.eta}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={statusVariant[a.status]}>{a.status}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/dashboard/chat?q=Tell%20me%20about%20${encodeURIComponent(a.id)}`}
                        className="text-xs font-medium text-accent-300 hover:text-accent-200"
                      >
                        Investigate →
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
