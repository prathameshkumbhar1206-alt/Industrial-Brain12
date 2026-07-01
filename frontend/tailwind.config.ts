import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        ink: {
          50: "#f7f8fa",
          100: "#eceef2",
          200: "#d4d8e0",
          300: "#a9b0bc",
          400: "#7c8493",
          500: "#5a6271",
          600: "#3d4350",
          700: "#272c36",
          800: "#161a22",
          900: "#0c0f15",
          950: "#06080d",
        },
        accent: {
          DEFAULT: "#3b82f6",
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        signal: {
          success: "#10b981",
          warning: "#f59e0b",
          danger: "#ef4444",
          info: "#06b6d4",
        },
        entity: {
          asset: "#3b82f6",
          document: "#10b981",
          failure: "#ef4444",
          regulation: "#a78bfa",
          personnel: "#f59e0b",
          workorder: "#06b6d4",
          incident: "#ec4899",
        },
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(59,130,246,0.15), transparent 60%)",
        "hero-glow":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(59,130,246,0.20), transparent 60%), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(167,139,250,0.12), transparent 60%)",
        "border-gradient":
          "linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.02))",
        "signature-blue":
          "linear-gradient(120deg, #ffffff 0%, #93c5fd 50%, #60a5fa 100%)",
        "signature-emerald":
          "linear-gradient(120deg, #ffffff 0%, #6ee7b7 50%, #10b981 100%)",
        "signature-violet":
          "linear-gradient(120deg, #ffffff 0%, #c4b5fd 50%, #a78bfa 100%)",
        "signature-rose":
          "linear-gradient(120deg, #ffffff 0%, #fda4af 50%, #fb7185 100%)",
        "signature-amber":
          "linear-gradient(120deg, #ffffff 0%, #fcd34d 50%, #f59e0b 100%)",
      },
      backgroundSize: {
        grid: "40px 40px",
      },
      boxShadow: {
        glass:
          "0 1px 0 0 rgba(255,255,255,0.05) inset, 0 8px 32px 0 rgba(0,0,0,0.45)",
        "glass-lg":
          "0 1px 0 0 rgba(255,255,255,0.06) inset, 0 16px 48px 0 rgba(0,0,0,0.55)",
        "glow-blue":
          "0 0 0 1px rgba(59,130,246,0.4), 0 0 24px 0 rgba(59,130,246,0.25)",
        "glow-emerald":
          "0 0 0 1px rgba(16,185,129,0.4), 0 0 24px 0 rgba(16,185,129,0.25)",
        "glow-violet":
          "0 0 0 1px rgba(167,139,250,0.4), 0 0 24px 0 rgba(167,139,250,0.25)",
        "glow-rose":
          "0 0 0 1px rgba(244,63,94,0.4), 0 0 24px 0 rgba(244,63,94,0.25)",
        "glow-soft":
          "0 0 0 1px rgba(255,255,255,0.04), 0 8px 32px 0 rgba(0,0,0,0.35)",
        "glow-strong":
          "0 0 0 1px rgba(255,255,255,0.08), 0 24px 64px 0 rgba(0,0,0,0.55)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        "slide-down": "slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 2.4s linear infinite",
        "shimmer-slow": "shimmer 4s linear infinite",
        "orbit-slow": "orbit 18s linear infinite",
        "gradient-x": "gradientX 8s ease infinite",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(140px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(140px) rotate(-360deg)" },
        },
        gradientX: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      fontSize: {
        "display-2xl": ["4.5rem", { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "700" }],
        "display-xl": ["3.5rem", { lineHeight: "1.05", letterSpacing: "-0.025em", fontWeight: "700" }],
        "display-lg": ["2.75rem", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" }],
        "display-md": ["2.25rem", { lineHeight: "1.15", letterSpacing: "-0.015em", fontWeight: "600" }],
      },
    },
  },
  plugins: [],
};

export default config;
