import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Industrial Brain AI — Your Factory's Collective Intelligence",
  description:
    "Unify engineering drawings, maintenance records, SOPs and incident reports into a single, queryable operational brain.",
  applicationName: "Industrial Brain AI",
  authors: [{ name: "Industrial Brain AI" }],
  keywords: [
    "industrial AI",
    "knowledge graph",
    "RAG",
    "maintenance intelligence",
    "P&ID",
  ],
};

export const viewport: Viewport = {
  themeColor: "#06080d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans min-h-screen bg-ink-950 text-ink-50 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
