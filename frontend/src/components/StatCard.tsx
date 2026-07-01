"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  accent = "blue",
  delay = 0,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down";
  trendLabel?: string;
  accent?: "blue" | "emerald" | "amber" | "rose" | "violet" | "sky";
  delay?: number;
}) {
  const accentMap: Record<string, string> = {
    blue: "from-accent-500/20 to-accent-500/0 text-accent-300",
    emerald: "from-emerald-500/20 to-emerald-500/0 text-emerald-300",
    amber: "from-amber-500/20 to-amber-500/0 text-amber-300",
    rose: "from-rose-500/20 to-rose-500/0 text-rose-300",
    violet: "from-violet-500/20 to-violet-500/0 text-violet-300",
    sky: "from-sky-500/20 to-sky-500/0 text-sky-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
      className="group glass relative overflow-hidden p-5 transition-colors hover:border-white/10"
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity group-hover:opacity-100",
          accentMap[accent],
        )}
      />
      <div className="relative flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-ink-400">
          {label}
        </span>
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg border border-white/5 bg-white/5",
            accentMap[accent].split(" ").pop(),
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="relative mt-3 text-2xl font-semibold tabular-nums text-white sm:text-3xl">
        {value}
      </div>
      {(trend || trendLabel) && (
        <div className="relative mt-2 flex items-center gap-1.5 text-xs">
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium",
                trend === "up" ? "text-emerald-400" : "text-rose-400",
              )}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trendLabel}
            </span>
          )}
          {!trend && trendLabel && (
            <span className="text-ink-500">{trendLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}
