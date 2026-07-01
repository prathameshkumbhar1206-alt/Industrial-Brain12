"use client";

import { motion } from "framer-motion";
import { Loader2, Search, Wrench, ShieldCheck, Brain, Database } from "lucide-react";
import { cn } from "@/lib/utils";

const PHASES = [
  { icon: Brain, label: "Analyzing query intent" },
  { icon: Database, label: "Querying knowledge graph" },
  { icon: Search, label: "Searching document corpus" },
  { icon: Wrench, label: "Running root cause analysis" },
  { icon: ShieldCheck, label: "Checking compliance" },
];

export function ThinkingIndicator({
  message = "Analyzing industrial knowledge base…",
  className,
}: {
  message?: string;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "glass-strong inline-flex items-center gap-3 rounded-2xl rounded-bl-md px-4 py-3",
        className,
      )}
    >
      <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-accent-500/15">
        <div className="absolute inset-0 animate-ping rounded-full bg-accent-500/30" />
        <Loader2 className="relative h-4 w-4 animate-spin text-accent-300" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-medium text-white">{message}</span>
        <div className="mt-1.5 flex items-center gap-1">
          {PHASES.slice(0, 4).map(({ icon: Icon }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0.2 }}
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                delay: i * 0.18,
                ease: "easeInOut",
              }}
              className="flex h-5 w-5 items-center justify-center rounded-md bg-white/5 text-ink-400"
            >
              <Icon className="h-3 w-3" />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
