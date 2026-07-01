"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

export function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose prose-invert max-w-none text-sm leading-relaxed",
        "prose-headings:font-semibold prose-headings:text-white prose-headings:tracking-tight",
        "prose-h1:text-lg prose-h2:text-base prose-h3:text-sm",
        "prose-p:my-2 prose-p:text-ink-100",
        "prose-strong:text-white prose-strong:font-semibold",
        "prose-em:text-ink-200",
        "prose-ul:my-2 prose-ul:list-disc prose-ul:pl-5 prose-ul:marker:text-ink-500",
        "prose-ol:my-2 prose-ol:list-decimal prose-ol:pl-5",
        "prose-li:my-0.5",
        "prose-code:rounded-md prose-code:border prose-code:border-white/10 prose-code:bg-white/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.8em] prose-code:text-accent-300",
        "prose-pre:my-3 prose-pre:overflow-x-auto prose-pre:rounded-xl prose-pre:border prose-pre:border-white/10 prose-pre:bg-black/40 prose-pre:p-3",
        "prose-pre:code:border-0 prose-pre:code:bg-transparent prose-pre:code:p-0",
        "prose-a:text-accent-300 prose-a:no-underline hover:prose-a:underline",
        "prose-blockquote:border-l-2 prose-blockquote:border-white/10 prose-blockquote:pl-3 prose-blockquote:text-ink-300",
        "prose-hr:border-white/10",
        "prose-table:my-3 prose-th:border prose-th:border-white/10 prose-th:px-2 prose-th:py-1 prose-td:border prose-td:border-white/10 prose-td:px-2 prose-td:py-1",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
