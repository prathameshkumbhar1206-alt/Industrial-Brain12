"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  Files,
  Network,
  Activity,
  ShieldCheck,
  BarChart3,
  Settings,
  Cpu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "AI Chat", href: "/dashboard/chat", icon: MessageSquare, badge: "Live" as const },
  { name: "Documents", href: "/dashboard/documents", icon: Files },
  { name: "Knowledge Graph", href: "/dashboard/graph", icon: Network },
  { name: "Assets", href: "/dashboard/assets", icon: Activity },
  { name: "Compliance", href: "/dashboard/compliance", icon: ShieldCheck },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-white/5 bg-black/40 backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/5 px-6">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent-500 to-violet-600 shadow-glow-blue">
          <Cpu className="h-4 w-4 text-white" />
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 animate-pulse rounded-full border-2 border-ink-950 bg-emerald-400" />
        </div>
        <Link href="/dashboard" className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight text-white">
            Industrial<span className="text-accent-400">Brain</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-ink-500">
            AI Platform
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          Workspace
        </div>
        <ul className="space-y-1">
          {navigation.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                    active
                      ? "bg-white/[0.06] text-white"
                      : "text-ink-400 hover:bg-white/[0.03] hover:text-white",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav"
                      className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-gradient-to-b from-accent-400 to-violet-500"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active ? "text-accent-300" : "text-ink-500 group-hover:text-ink-300",
                    )}
                  />
                  <span className="flex-1">{item.name}</span>
                  {"badge" in item && item.badge && (
                    <StatusBadge variant="success" dot>
                      {item.badge}
                    </StatusBadge>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-white/5 p-3">
        <div className="mb-2 rounded-xl border border-white/5 bg-gradient-to-br from-accent-500/10 to-violet-500/10 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Agent Online
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
            LangGraph orchestrator with 4 specialized tools. Average response 2.4s.
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/dashboard/settings"
              ? "bg-white/[0.06] text-white"
              : "text-ink-400 hover:bg-white/[0.03] hover:text-white",
          )}
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
      </div>
    </aside>
  );
}
