"use client";

import React, { useMemo } from "react";
import katex from "katex";
import { Sparkles } from "lucide-react";

interface FormulaArtProps {
  formula: string;
  compact?: boolean;
}

function normalizeFormula(input: string) {
  return input
    .replace(/\\\\/g, "\\")
    .replace(/\s+\\implies\s+/g, " \\Rightarrow ")
    .trim();
}

export default function FormulaArt({ formula, compact = false }: FormulaArtProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(normalizeFormula(formula), {
        throwOnError: false,
        displayMode: true,
        strict: false,
        trust: false,
        output: "html",
      });
    } catch {
      return "";
    }
  }, [formula]);

  return (
    <div
      className={`formula-art-card relative overflow-hidden rounded-2xl border border-indigo-500/40 bg-slate-950/90 px-4 py-5 sm:px-7 sm:py-7 shadow-2xl ${
        compact ? "min-h-[90px]" : "min-h-[120px]"
      } flex items-center justify-center`}
    >
      <div className="absolute -left-10 -top-10 h-28 w-28 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="absolute -right-10 -bottom-10 h-28 w-28 rounded-full bg-violet-500/20 blur-3xl" />
      <div className="absolute right-3 top-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300/70">
        <Sparkles className="h-3 w-3" />
        Formula
      </div>
      {html ? (
        <div className="relative z-10 w-full overflow-x-auto text-center" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="relative z-10 whitespace-pre-wrap break-words text-center font-mono text-lg font-black text-indigo-200">
          {formula}
        </pre>
      )}
    </div>
  );
}
