"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Check, Copy, Search } from "lucide-react";
import { FORMULAS } from "@/lib/data/formulas";
import { TOPIC_META, TOPIC_ORDER, topicShortName } from "@/lib/data/lessons";
import type { TopicId } from "@/lib/types";
import { MathFormula, MathText } from "@/components/MathText";

export default function FormulasPage() {
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS.filter((f) => {
      if (topic !== "all" && f.topic !== topic) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.condition.toLowerCase().includes(q) ||
        f.usedIn.toLowerCase().includes(q) ||
        f.latex.toLowerCase().includes(q)
      );
    });
  }, [topic, query]);

  const copyLatex = (id: string, latex: string) => {
    navigator.clipboard?.writeText(latex);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6 animate-fadeUp">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Calculator className="h-6 w-6 text-electric" />
            Kho công thức Toán 12
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tra cứu nhanh {FORMULAS.length} công thức chuẩn xác kèm điều kiện áp dụng, ký hiệu và ví dụ minh họa.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tên công thức, dạng bài..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-electric dark:border-white/10 dark:bg-navy-900"
          />
        </div>
      </div>

      {/* TOPIC FILTER */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTopic("all")}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
            topic === "all"
              ? "bg-electric text-white"
              : "bg-white text-slate-600 border border-slate-200 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
          }`}
        >
          Tất cả ({FORMULAS.length})
        </button>
        {TOPIC_ORDER.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              topic === t
                ? "bg-electric text-white"
                : "bg-white text-slate-600 border border-slate-200 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
            }`}
          >
            {TOPIC_META[t].code}. {topicShortName[t]}
          </button>
        ))}
      </div>

      {/* FORMULA CARDS */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((f) => (
          <div key={f.id} className="glass-card flex flex-col justify-between p-5">
            <div>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-block rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: TOPIC_META[f.topic].color }}
                  >
                    {topicShortName[f.topic]}
                  </span>
                  <h2 className="mt-1 text-base font-bold">{f.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => copyLatex(f.id, f.latex)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-electric dark:border-white/10"
                  title="Sao chép mã LaTeX"
                >
                  {copiedId === f.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              <div className="my-3 rounded-xl bg-slate-100/90 p-3 text-center dark:bg-navy-950/80">
                <MathFormula latex={f.latex} block />
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Điều kiện áp dụng: </span>
                  <MathText text={f.condition} className="inline" />
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Ký hiệu: </span>
                  <MathText text={f.symbols} className="inline" />
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">Ví dụ: </span>
                  <MathText text={f.example} className="inline" />
                </div>
                <div>
                  <span className="font-semibold text-electric-600 dark:text-electric-400">Dạng bài thường dùng: </span>
                  {f.usedIn}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-8 text-center text-sm text-slate-500">
          Không tìm thấy công thức phù hợp với từ khóa &ldquo;{query}&rdquo;.
        </div>
      )}
    </div>
  );
}
