"use client";

import { motion } from "framer-motion";
import { Bell, Bot, KeyRound, Plug, Shield, User as UserIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuthStore } from "@/store/auth";

const sections = [
  {
    icon: UserIcon,
    title: "Profile",
    body: "Your name, email and role are pulled from the corporate identity provider. Contact your admin to change them.",
  },
  {
    icon: KeyRound,
    title: "API Keys",
    body: "Personal access tokens for the Industrial Brain API. Keys are scoped to your plant.",
  },
  {
    icon: Bot,
    title: "Agent Behaviour",
    body: "Adjust temperature, tool allow-list and citation strictness for the LangGraph agent.",
  },
  {
    icon: Bell,
    title: "Notifications",
    body: "Choose which AI-surfaced insights should ping you (predictive failures, compliance gaps, lessons learned).",
  },
  {
    icon: Plug,
    title: "Integrations",
    body: "Connect to your CMMS, historian (PI), ERP and document management system.",
  },
  {
    icon: Shield,
    title: "Security & Audit",
    body: "View a full audit log of every query your account has made against the knowledge base.",
  },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Manage your profile, integrations and how the AI agent behaves for you."
        action={
          <StatusBadge variant="success" dot>
            Connected to Plant 1
          </StatusBadge>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Signed in as</CardTitle>
          <CardDescription>Current session information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-violet-600 text-base font-semibold text-white shadow-glow-blue">
              {(user?.full_name || "Admin User")
                .split(" ")
                .map((s) => s[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <div className="text-base font-semibold text-white">
                {user?.full_name || "Admin User"}
              </div>
              <div className="text-sm text-ink-400">{user?.email || "admin@factory.com"}</div>
              <div className="mt-1.5 text-[11px] text-ink-500">
                Role · {user?.role || "Engineer"}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card className="h-full transition-colors hover:border-white/10">
              <CardHeader>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <s.icon className="h-4 w-4 text-accent-300" />
                </div>
                <CardTitle className="mt-3">{s.title}</CardTitle>
                <CardDescription>{s.body}</CardDescription>
              </CardHeader>
              <CardContent>
                <button className="btn-secondary w-full" disabled>
                  Configure
                </button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
