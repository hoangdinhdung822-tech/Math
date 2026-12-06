"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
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

const BRANCH_COLORS = [
  "#2f6bff",
  "#7c4dff",
  "#06b6d4",
  "#f59e0b",
  "#ec4899",
  "#10b981",
];

interface ConnectorPath {
  d: string;
  color: string;
  dashed?: boolean;
}

export function MindMapView({ mindmap }: { mindmap: Lesson["mindmap"] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const branchRefs = useRef<(HTMLDivElement | null)[]>([]);
  const childRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [paths, setPaths] = useState<ConnectorPath[]>([]);
  const [svgSize, setSvgSize] = useState({ w: 0, h: 0 });

  const measure = () => {
    const container = containerRef.current;
    const rootEl = rootRef.current;
    if (!container || !rootEl) return;

    const cRect = container.getBoundingClientRect();
    if (cRect.width === 0 || cRect.height === 0) return;

    const rRect = rootEl.getBoundingClientRect();
    const rx = rRect.right - cRect.left;
    const ry = rRect.top + rRect.height / 2 - cRect.top;

    const nextPaths: ConnectorPath[] = [];

    mindmap.branches.forEach((b, bIdx) => {
      const bEl = branchRefs.current[bIdx];
      if (!bEl) return;
      const color = BRANCH_COLORS[bIdx % BRANCH_COLORS.length];
      const bRect = bEl.getBoundingClientRect();
      const bxLeft = bRect.left - cRect.left;
      const bxRight = bRect.right - cRect.left;
      const by = bRect.top + bRect.height / 2 - cRect.top;

      // Đường cong Bézier từ nút gốc -> nhánh chính
      const mid1X = rx + (bxLeft - rx) * 0.52;
      nextPaths.push({
        d: `M ${rx} ${ry} C ${mid1X} ${ry}, ${mid1X} ${by}, ${bxLeft} ${by}`,
        color,
      });

      // Đường cong Bézier từ nhánh chính -> các nhánh con
      b.children.forEach((_, cIdx) => {
        const chEl = childRefs.current[`${bIdx}-${cIdx}`];
        if (!chEl) return;
        const chRect = chEl.getBoundingClientRect();
        const cxLeft = chRect.left - cRect.left;
        const cy = chRect.top + chRect.height / 2 - cRect.top;
        const mid2X = bxRight + (cxLeft - bxRight) * 0.5;
        nextPaths.push({
          d: `M ${bxRight} ${by} C ${mid2X} ${by}, ${mid2X} ${cy}, ${cxLeft} ${cy}`,
          color,
          dashed: true,
        });
      });
    });

    setSvgSize({ w: cRect.width, h: cRect.height });
    setPaths(nextPaths);
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mindmap]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 80);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mindmap]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6 dark:border-white/10 dark:bg-navy-950/60">
      {/* Desktop / Tablet: Sơ đồ cây ngang với đường nối SVG mượt */}
      <div ref={containerRef} className="relative hidden md:block">
        {svgSize.w > 0 && (
          <svg
            width={svgSize.w}
            height={svgSize.h}
            className="pointer-events-none absolute inset-0"
          >
            {paths.map((p, idx) => (
              <path
                key={idx}
                d={p.d}
                fill="none"
                stroke={p.color}
                strokeWidth={p.dashed ? 1.75 : 2.5}
                strokeOpacity={p.dashed ? 0.55 : 0.8}
                strokeDasharray={p.dashed ? "4 3" : undefined}
                strokeLinecap="round"
              />
            ))}
          </svg>
        )}

        <div className="relative z-10 flex items-center gap-8 lg:gap-12">
          {/* Nút gốc bên trái */}
          <div className="shrink-0">
            <div
              ref={rootRef}
              className="rounded-2xl bg-gradient-to-br from-electric to-tech px-5 py-3.5 text-center text-sm font-extrabold text-white shadow-lg shadow-electric/25"
            >
              {mindmap.root}
            </div>
          </div>

          {/* Các hàng nhánh chính -> nhánh con */}
          <div className="flex flex-1 flex-col gap-4">
            {mindmap.branches.map((b, bIdx) => {
              const color = BRANCH_COLORS[bIdx % BRANCH_COLORS.length];
              return (
                <div key={bIdx} className="flex items-center gap-6 lg:gap-10">
                  <div
                    ref={(el) => {
                      branchRefs.current[bIdx] = el;
                    }}
                    className="w-44 shrink-0 rounded-xl border-2 bg-white px-3.5 py-2.5 text-xs font-bold shadow-sm dark:bg-navy-900/95 lg:w-48 lg:text-sm"
                    style={{ borderColor: color, color }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span>{b.label}</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    {b.children.map((c, cIdx) => (
                      <div
                        key={cIdx}
                        ref={(el) => {
                          childRefs.current[`${bIdx}-${cIdx}`] = el;
                        }}
                        className="w-fit max-w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-navy-900 dark:text-slate-200"
                      >
                        {c}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile: Sơ đồ cây dọc với đường nối nhánh */}
      <div className="space-y-4 md:hidden">
        <div className="inline-block rounded-xl bg-gradient-to-r from-electric to-tech px-4 py-2 text-sm font-extrabold text-white shadow-md">
          {mindmap.root}
        </div>
        <div className="ml-3 space-y-4 border-l-2 border-electric/40 pl-4">
          {mindmap.branches.map((b, bIdx) => {
            const color = BRANCH_COLORS[bIdx % BRANCH_COLORS.length];
            return (
              <div key={bIdx} className="relative">
                <span
                  className="absolute -left-[18px] top-3.5 h-0.5 w-4"
                  style={{ backgroundColor: color }}
                />
                <div
                  className="inline-flex items-center gap-2 rounded-xl border bg-white px-3 py-2 text-xs font-bold shadow-sm dark:bg-navy-900"
                  style={{ borderColor: color, color }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  {b.label}
                </div>
                <div
                  className="ml-3 mt-2 space-y-1.5 border-l-2 pl-3"
                  style={{ borderColor: `${color}66` }}
                >
                  {b.children.map((c, cIdx) => (
                    <div key={cIdx} className="relative flex items-center">
                      <span
                        className="absolute -left-3 h-0.5 w-2.5"
                        style={{ backgroundColor: `${color}88` }}
                      />
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-white/10 dark:bg-navy-900 dark:text-slate-200">
                        {c}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
