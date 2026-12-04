"use client";

import React from "react";
import katex from "katex";

function renderKatex(tex: string, displayMode: boolean) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

function renderInline(text: string): React.ReactNode[] {
  // Tách theo $...$ và **...** và *...* và `...`
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*|`[^`]+?`)/g);
  return tokens.map((tok, i) => {
    if (!tok) return null;
    if (tok.startsWith("$$") && tok.endsWith("$$")) {
      return (
        <span
          key={i}
          className="my-2 block"
          dangerouslySetInnerHTML={{ __html: renderKatex(tok.slice(2, -2), true) }}
        />
      );
    }
    if (tok.startsWith("$") && tok.endsWith("$")) {
      return (
        <span
          key={i}
          dangerouslySetInnerHTML={{ __html: renderKatex(tok.slice(1, -1), false) }}
        />
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-electric-600 dark:bg-navy-800 dark:text-electric-400"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export function MathFormula({ latex, block = false }: { latex: string; block?: boolean }) {
  return (
    <span
      className={block ? "block my-1 overflow-x-auto" : "inline"}
      dangerouslySetInnerHTML={{ __html: renderKatex(latex, block) }}
    />
  );
}

export function MathText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="pt-2 text-base font-bold text-electric-600 dark:text-electric-400">
              {renderInline(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={idx} className="pt-2 text-lg font-bold text-slate-900 dark:text-white">
              {renderInline(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith("> ")) {
          return (
            <div
              key={idx}
              className="rounded-xl border-l-4 border-tech bg-tech/10 px-3 py-2 text-xs text-slate-700 dark:text-slate-200"
            >
              {renderInline(trimmed.slice(2))}
            </div>
          );
        }
        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          return (
            <div key={idx} className="flex gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
              <div>{renderInline(trimmed.slice(2))}</div>
            </div>
          );
        }
        return <p key={idx}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
