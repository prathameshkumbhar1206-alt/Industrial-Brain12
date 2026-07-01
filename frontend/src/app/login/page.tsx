"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Cpu, Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to login");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail("admin@factory.com");
    setPassword("admin123");
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-4 py-10 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-30"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-20%] -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-accent-500/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-10%] bottom-[-10%] -z-10 h-[420px] w-[420px] rounded-full bg-violet-500/20 blur-3xl"
      />

      <Link
        href="/"
        className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-xs text-ink-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-full max-w-md"
      >
        <div className="glass-strong relative overflow-hidden p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-accent-500/30 blur-3xl"
          />
          <div className="relative flex flex-col items-center text-center">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-violet-600 shadow-glow-blue">
              <Cpu className="h-5 w-5 text-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 animate-pulse rounded-full border-2 border-ink-950 bg-emerald-400" />
            </div>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">
              Welcome to <span className="text-gradient">Industrial Brain</span>
            </h1>
            <p className="mt-1.5 text-sm text-ink-400">
              Sign in to access your factory&apos;s collective intelligence.
            </p>
          </div>

          {error && (
            <div className="mt-6 flex items-start gap-2 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-xs text-rose-200">
              <span className="mt-0.5">⚠</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-ink-300">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-base pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-medium text-ink-300">
                  Password
                </label>
                <button
                  type="button"
                  className="text-[11px] text-ink-500 transition-colors hover:text-accent-300"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-base pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-2 w-full py-3"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3 text-[11px] text-ink-500">
            <span className="h-px flex-1 bg-white/5" />
            or
            <span className="h-px flex-1 bg-white/5" />
          </div>

          <button
            type="button"
            onClick={fillDemo}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-2.5 text-xs text-ink-300 transition-colors hover:border-accent-500/40 hover:bg-white/[0.03] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-300" />
            Use demo credentials
          </button>
        </div>

        <p className="mt-6 text-center text-[11px] text-ink-500">
          By signing in you agree to the demo terms. This is a non-production deployment.
        </p>
      </motion.div>
    </main>
  );
}
