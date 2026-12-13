"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, BarChart3, Bot, CheckCircle2, Clock, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import { computeAnalytics } from "@/lib/analysis";
import { ProgressLineChart, TopicCompetencyChart } from "@/components/Charts";
import { MathText } from "@/components/MathText";
import { CountUp, Reveal } from "@/components/Motion";

export default function AnalyticsPage() {
  const { data } = useStore();
  const analytics = useMemo(() => computeAnalytics(data.attempts), [data.attempts]);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<"local" | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAiDeepAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalQuestions: analytics.totalQuestions,
          accuracyPct: analytics.accuracyPct,
          avgTimeSec: analytics.avgTimePerQuestionSec,
          topicStats: analytics.topicStats.map((t) => ({
            name: t.name,
            attempted: t.attempted,
            accuracy: t.accuracy,
            avgTimeSec: t.avgTimeSec,
          })),
          frequentErrors: analytics.frequentErrors.map((e) => ({
            kind: e.kind,
            misses: e.misses,
            errorRate: e.errorRate,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) setError(json.error || "Không thể tạo phân tích.");
      else {
        setAiReport(json.analysis);
        setAiMode(json.mode);
      }
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeUp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <BarChart3 className="h-6 w-6 text-electric" />
            AI Phân tích năng lực & Lộ trình cá nhân hóa
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Mọi nhận định đều được tính toán 100% từ dữ liệu bài làm thực tế của bạn — không dự đoán thiếu căn cứ.
          </p>
        </div>
        <button
          type="button"
          onClick={runAiDeepAnalysis}
          disabled={loading || analytics.totalQuestions === 0}
          className="btn-primary"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
          Tạo nhận xét chuyên sâu từ AI
        </button>
      </div>

      {/* SUMMARY BANNER */}
      <div className="glass-card border-electric/30 bg-gradient-to-r from-electric/10 via-transparent to-tech/10 p-5">
        <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase text-electric">
          <Sparkles className="h-4 w-4" />
          Đánh giá tổng quan từ dữ liệu thực tế
        </div>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">{analytics.narrative}</p>
        {analytics.totalQuestions === 0 && (
          <div className="mt-3 flex gap-2">
            <Link href="/luyen-tap" className="btn-primary text-xs">
              Luyện tập ngay
            </Link>
            <Link href="/thi-thu" className="btn-secondary text-xs">
              Làm đề thi thử
            </Link>
          </div>
        )}
      </div>

      {/* AI REPORT */}
      {error && <div className="rounded-xl bg-rose-500/15 p-3 text-xs text-rose-500">{error}</div>}
      {aiReport && (
        <div className="glass-card border-tech/40 p-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-bold text-tech-600 dark:text-tech-400">Báo cáo cố vấn học tập AI</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] dark:bg-navy-800">
              {aiMode === "local" ? "Phân tích cục bộ (Offline)" : "Phân tích cục bộ"}
            </span>
          </div>
          <MathText text={aiReport} className="text-sm" />
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0} className="card-interactive p-4">
          <div className="text-xs text-slate-500">Tổng số câu đã giải</div>
          <div className="mt-1 text-2xl font-extrabold">
            <CountUp value={analytics.totalQuestions} />
          </div>
        </Reveal>
        <Reveal delay={60} className="card-interactive p-4">
          <div className="text-xs text-slate-500">Tỉ lệ chính xác</div>
          <div className="mt-1 text-2xl font-extrabold text-electric">
            {analytics.accuracyPct !== null ? <CountUp value={analytics.accuracyPct} suffix="%" /> : "—"}
          </div>
        </Reveal>
        <Reveal delay={120} className="card-interactive p-4">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" /> Thời gian TB / câu
          </div>
          <div className="mt-1 text-2xl font-extrabold">
            {analytics.avgTimePerQuestionSec !== null ? <CountUp value={analytics.avgTimePerQuestionSec} suffix="s" /> : "—"}
          </div>
        </Reveal>
        <Reveal delay={180} className="card-interactive p-4">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <TrendingUp className="h-3.5 w-3.5" /> Điểm TB thang 10
          </div>
          <div className="mt-1 text-2xl font-extrabold text-tech">
            {analytics.avgScore10 !== null ? <CountUp value={analytics.avgScore10} decimals={1} /> : "—"}
          </div>
        </Reveal>
      </div>

      {/* CHARTS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold">Năng lực theo từng chuyên đề</h2>
          <TopicCompetencyChart stats={analytics.topicStats} />
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-4 text-base font-bold">Mức độ tiến bộ qua các bài kiểm tra</h2>
          <ProgressLineChart series={analytics.progressSeries} />
        </div>
      </div>

      {/* STRENGTHS, WEAKNESSES & FREQUENT ERRORS */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Chuyên đề nắm vững (≥ 75%)
          </h3>
          {analytics.strongTopics.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có chuyên đề đạt ngưỡng ≥ 75%.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {analytics.strongTopics.map((t) => (
                <li key={t.topic} className="flex justify-between rounded-lg bg-emerald-500/10 px-3 py-2">
                  <span className="font-semibold">{t.name}</span>
                  <span className="font-mono font-bold">{t.accuracy}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-card p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-4 w-4" />
            Chuyên đề cần củng cố (&lt; 65%)
          </h3>
          {analytics.weakTopics.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa ghi nhận chuyên đề yếu.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {analytics.weakTopics.map((t) => (
                <li key={t.topic} className="flex justify-between rounded-lg bg-rose-500/10 px-3 py-2">
                  <span className="font-semibold">{t.name}</span>
                  <span className="font-mono font-bold">{t.accuracy}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-card p-5">
          <h3 className="mb-3 text-sm font-bold text-amber-600 dark:text-amber-400">Dạng bài thường mắc lỗi</h3>
          {analytics.frequentErrors.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa ghi nhận dạng bài hay sai.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {analytics.frequentErrors.map((e) => (
                <li key={`${e.topic}-${e.kind}`} className="flex justify-between rounded-lg bg-amber-500/10 px-3 py-2">
                  <span className="truncate pr-2 font-medium">{e.kind}</span>
                  <span className="shrink-0 font-mono">Sai {e.misses}/{e.attempts}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* PERSONALIZED ROADMAP */}
      <div className="glass-card p-6">
        <h2 className="mb-4 text-base font-bold">Lộ trình ôn tập cá nhân hóa đề xuất</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {analytics.roadmap.map((r, i) => (
            <div key={i} className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    r.priority === "high"
                      ? "bg-rose-500/15 text-rose-500"
                      : r.priority === "medium"
                      ? "bg-amber-500/15 text-amber-500"
                      : "bg-emerald-500/15 text-emerald-500"
                  }`}
                >
                  {r.priority === "high" ? "Ưu tiên cao" : r.priority === "medium" ? "Khởi động" : "Nâng cao"}
                </span>
                <h3 className="mt-2 text-sm font-bold">{r.title}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{r.action}</p>
                <p className="mt-1 text-[11px] text-slate-400">{r.reason}</p>
              </div>
              <Link href={`/thu-vien?topic=${r.topic}`} className="mt-3 text-xs font-semibold text-electric hover:underline">
                Đi tới chuyên đề →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
