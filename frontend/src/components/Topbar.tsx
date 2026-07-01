"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Search, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { cn } from "@/lib/utils";

const QUICK_PROMPTS = [
  "Why did Pump P-204 fail last month?",
  "Check ISO 9001 compliance for Boiler B-300",
  "Show me lessons learned from recent near-misses",
  "Recommend predictive maintenance for Compressor C-101",
];

export function Topbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/dashboard/chat?q=${encodeURIComponent(query.trim())}`);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/5 bg-black/40 px-4 backdrop-blur-xl sm:gap-6 sm:px-6 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="group relative flex max-w-2xl flex-1 items-center"
      >
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-500 transition-colors group-focus-within:text-accent-300" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          placeholder="Ask anything about assets, SOPs, incidents…"
          className={cn(
            "h-10 w-full rounded-xl border border-white/5 bg-white/[0.03] pl-10 pr-24 text-sm text-white placeholder:text-ink-500",
            "transition-all focus:border-accent-500/40 focus:bg-white/[0.05] focus:outline-none focus:ring-2 focus:ring-accent-500/20",
          )}
        />
        <kbd className="pointer-events-none absolute right-3 hidden items-center gap-1 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-ink-400 sm:inline-flex">
          <Sparkles className="h-3 w-3" /> AI
        </kbd>
      </form>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-1.5 rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-ink-300 lg:flex">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          <span>Plant 1 — Gujarat</span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-white/5 bg-white/[0.03] p-2 text-ink-300 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-400" />
        </button>

        <div className="flex items-center gap-2.5 rounded-xl border border-white/5 bg-white/[0.03] py-1.5 pl-1.5 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-accent-500 to-violet-600 text-[11px] font-semibold text-white">
            {(user?.full_name || "Admin User")
              .split(" ")
              .map((s) => s[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-semibold text-white">
              {user?.full_name || "Admin User"}
            </span>
            <span className="text-[10px] text-ink-500">
              {user?.role || "Engineer"}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          aria-label="Logout"
          className="rounded-xl border border-white/5 bg-white/[0.03] p-2 text-ink-300 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

export { QUICK_PROMPTS };
