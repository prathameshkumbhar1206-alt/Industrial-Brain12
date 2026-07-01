"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Clock,
  DollarSign,
  MessageSquare,
  TimerReset,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";

const downtimeData = [
  { month: "Jan", downtime: 45, cost: 22000 },
  { month: "Feb", downtime: 38, cost: 18000 },
  { month: "Mar", downtime: 52, cost: 26000 },
  { month: "Apr", downtime: 30, cost: 15000 },
  { month: "May", downtime: 25, cost: 12000 },
  { month: "Jun", downtime: 15, cost: 7500 },
];

const failureTypes = [
  { type: "Mechanical", count: 45, color: "#3b82f6" },
  { type: "Electrical", count: 30, color: "#10b981" },
  { type: "Software", count: 15, color: "#a78bfa" },
  { type: "Human Error", count: 10, color: "#f59e0b" },
];

const toolUsage = [
  { tool: "RCA", calls: 412 },
  { tool: "Compliance", calls: 286 },
  { tool: "Lessons", calls: 198 },
  { tool: "Search", calls: 596 },
];

const queryVolume = [
  { day: "Mon", queries: 184 },
  { day: "Tue", queries: 232 },
  { day: "Wed", queries: 211 },
  { day: "Thu", queries: 264 },
  { day: "Fri", queries: 298 },
  { day: "Sat", queries: 142 },
  { day: "Sun", queries: 161 },
];

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";

export default function AnalyticsPage() {
  const [liveData, setLiveData] = useState({
    total_downtime: 0,
    total_cost: 0,
    failure_types: failureTypes
  });
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/v1/analytics`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        );
        if (response.ok) {
          const data = await response.json();
          setLiveData({
            total_downtime: data.total_downtime,
            total_cost: data.total_cost,
            failure_types: data.failure_types.length ? data.failure_types : failureTypes
          });
        }
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      }
    };
    fetchAnalytics();
  }, [token]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations Analytics"
        title="Impact & ROI"
        description="Live tracking of AI-extracted metrics from uploaded documents."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Downtime (from Docs)"
          value={`${liveData.total_downtime}h`}
          icon={TimerReset}
          trend="down"
          trendLabel="AI Extracted"
          accent="emerald"
        />
        <StatCard
          label="Total Cost (from Docs)"
          value={`$${liveData.total_cost.toLocaleString()}`}
          icon={DollarSign}
          trend="down"
          trendLabel="AI Extracted"
          accent="emerald"
          delay={0.05}
        />
        <StatCard
          label="Queries Resolved"
          value="1,492"
          icon={MessageSquare}
          trend="up"
          trendLabel="+18% week over week"
          accent="blue"
          delay={0.1}
        />
        <StatCard
          label="Engineering Hours Saved"
          value="248h"
          icon={Clock}
          trend="up"
          trendLabel="~$24K value"
          accent="violet"
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Downtime & Cost Trends</CardTitle>
            <CardDescription>Hours of unplanned downtime and associated cost</CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={downtimeData} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="dtFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#5a6271"
                  fontSize={11}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(12,15,21,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, color: "#a9b0bc" }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="downtime"
                  stroke="#a78bfa"
                  fillOpacity={1}
                  fill="url(#dtFill)"
                  name="Downtime (hours)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cost"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#0c0f15" }}
                  name="Cost ($)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Root Cause Distribution</CardTitle>
            <CardDescription>Last 90 days, all plants</CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={liveData.failure_types}
                  dataKey="count"
                  nameKey="type"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="rgba(0,0,0,0.4)"
                >
                  {liveData.failure_types.map((entry, i) => (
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
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11, color: "#a9b0bc" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Agent Tool Usage</CardTitle>
            <CardDescription>How often each LangGraph tool is being called</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={toolUsage} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="toolBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="tool" stroke="#5a6271" fontSize={11} tickLine={false} />
                <YAxis stroke="#5a6271" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(12,15,21,0.95)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    color: "#fff",
                  }}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Bar dataKey="calls" fill="url(#toolBar)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Query Volume</CardTitle>
            <CardDescription>Total AI chat queries, last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={queryVolume} margin={{ top: 6, right: 12, left: -10, bottom: 0 }}>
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
                <Line
                  type="monotone"
                  dataKey="queries"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#0c0f15" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
