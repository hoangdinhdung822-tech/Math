"use client";

import React from "react";
import type { TopicStat } from "@/lib/analysis";
import { TOPIC_META } from "@/lib/data/lessons";
import type { Lesson } from "@/lib/types";

export function TopicCompetencyChart({ stats }: { stats: TopicStat[] }) {
  return (
    <div className="space-y-3">
      {stats.map((s) => {
        const color = TOPIC_META[s.topic].color;
        return (
          <div key={s.topic} className="space-y-1">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-2">
                <span
                  className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white"
                  style={{ backgroundColor: color }}
                >
                  {TOPIC_META[s.topic].code}
                </span>
                {s.name}
              </span>
              <span className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">
                {s.hasData ? `${s.accuracy}% (${s.attempted} câu)` : "Chưa có dữ liệu"}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: s.hasData ? `${Math.max(4, s.accuracy)}%` : "0%",
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProgressLineChart({
  series,
}: {
  series: { label: string; score10: number; accuracy: number }[];
}) {
  if (series.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500 dark:border-white/15 dark:text-slate-400">
        Hoàn thành bài luyện tập hoặc thi thử để xem biểu đồ tiến bộ thực tế.
      </div>
    );
  }

  const w = 520;
  const h = 180;
  const pad = 28;
  const recent = series.slice(-12);
  const stepX = recent.length > 1 ? (w - pad * 2) / (recent.length - 1) : 0;

  const pts = recent.map((p, i) => ({
    x: recent.length > 1 ? pad + i * stepX : w / 2,
    y: h - pad - (Math.min(10, Math.max(0, p.score10)) / 10) * (h - pad * 2),
    ...p,
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-48 w-full min-w-[320px]">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2f6bff" />
            <stop offset="100%" stopColor="#7c4dff" />
          </linearGradient>
        </defs>
        {[0, 2.5, 5, 7.5, 10].map((v) => {
          const y = h - pad - (v / 10) * (h - pad * 2);
          return (
            <g key={v}>
              <line x1={pad} y1={y} x2={w - pad} y2={y} stroke="currentColor" className="text-slate-200 dark:text-white/10" strokeDasharray="4 4" />
              <text x={4} y={y + 4} fontSize="10" fill="currentColor" className="text-slate-400">
                {v}
              </text>
            </g>
          );
        })}
        {pts.length > 1 && <path d={pathD} fill="none" stroke="url(#lineGrad)" strokeWidth="3" strokeLinecap="round" />}
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#2f6bff" stroke="#fff" strokeWidth="2" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor" className="text-slate-700 dark:text-slate-200">
              {p.score10}
            </text>
            <text x={p.x} y={h - 6} textAnchor="middle" fontSize="9" fill="currentColor" className="text-slate-400">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function MindMapView({ mindmap }: { mindmap: Lesson["mindmap"] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-navy-950/60">
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-xl bg-gradient-to-r from-electric to-tech px-5 py-2.5 text-sm font-bold text-white shadow-md">
          {mindmap.root}
        </div>
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {mindmap.branches.map((b, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-electric/25 bg-white p-3 shadow-sm dark:bg-navy-900/90"
            >
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-electric-600 dark:text-electric-400">
                <span className="h-2 w-2 rounded-full bg-tech" />
                {b.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {b.children.map((c, j) => (
                  <span
                    key={j}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:bg-navy-800 dark:text-slate-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
