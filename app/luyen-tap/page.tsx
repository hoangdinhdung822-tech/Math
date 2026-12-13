"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Filter,
  GraduationCap,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { LEVEL_LABEL, TYPE_LABEL, type Answer, type Level, type QType, type Question, type TopicId } from "@/lib/types";
import { LESSONS, TOPIC_META, TOPIC_ORDER, topicShortName } from "@/lib/data/lessons";
import { gradeAnswer, isAnswered, isRealWorldQuestion, shuffle, weightOf } from "@/lib/grading";
import { useStore } from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { Reveal } from "@/components/Motion";

const TYPE_SHORT: Record<QType, string> = {
  mcq: "TN",
  tf: "Đ/S",
  short: "TLN",
};

export default function PracticePage() {
  const { allQuestions, data, recordAttempt, toggleFavorite } = useStore();
  const [activeTopic, setActiveTopic] = useState<TopicId | "all">("all");
  const [gradeFilter, setGradeFilter] = useState<10 | 11 | 12 | "all">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [qtype, setQtype] = useState<QType | "all">("all");
  const [onlyRealWorld, setOnlyRealWorld] = useState(false);
  const [count, setCount] = useState(5);

  const [session, setSession] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [submitted, setSubmitted] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const filterQuestions = (targetTopic: TopicId | "all") =>
    allQuestions.filter((q) => {
      if (targetTopic !== "all" && q.topic !== targetTopic) return false;
      if (level !== "all" && q.level !== level) return false;
      if (qtype !== "all" && q.type !== qtype) return false;
      if (onlyRealWorld && !isRealWorldQuestion(q)) return false;
      return true;
    });

  const allMatchingPool = useMemo(
    () =>
      allQuestions.filter((q) => {
        if (level !== "all" && q.level !== level) return false;
        if (qtype !== "all" && q.type !== qtype) return false;
        if (onlyRealWorld && !isRealWorldQuestion(q)) return false;
        return true;
      }),
    [allQuestions, level, qtype, onlyRealWorld]
  );

  // Per-topic question counts & user practice progress
  const topicCards = useMemo(() => {
    const progressByTopic: Record<string, { answered: number; correct: number }> = {};
    for (const attempt of data.attempts) {
      for (const item of attempt.items) {
        if (item.skipped) continue;
        if (!progressByTopic[item.topic]) {
          progressByTopic[item.topic] = { answered: 0, correct: 0 };
        }
        progressByTopic[item.topic].answered += 1;
        if (item.fraction === 1) progressByTopic[item.topic].correct += 1;
      }
    }

    return TOPIC_ORDER.map((topicId) => {
      const lesson = LESSONS.find((l) => l.topic === topicId);
      const meta = TOPIC_META[topicId];
      const totalInTopic = allQuestions.filter((q) => q.topic === topicId);
      const matching = allMatchingPool.filter((q) => q.topic === topicId);

      const byType: Record<QType, number> = { mcq: 0, tf: 0, short: 0 };
      for (const q of matching) {
        byType[q.type] += 1;
      }

      const prog = progressByTopic[topicId] ?? { answered: 0, correct: 0 };
      const accuracy = prog.answered > 0 ? Math.round((prog.correct / prog.answered) * 100) : null;

      return {
        topicId,
        code: meta.code,
        color: meta.color,
        grade: meta.grade,
        shortName: topicShortName[topicId],
        description: lesson?.short ?? "",
        totalCount: totalInTopic.length,
        matchingCount: matching.length,
        byType,
        answered: prog.answered,
        accuracy,
      };
    });
  }, [allQuestions, allMatchingPool, data.attempts]);

  const visibleTopicCards = useMemo(
    () =>
      gradeFilter === "all"
        ? topicCards
        : topicCards.filter((c) => c.grade === gradeFilter),
    [topicCards, gradeFilter]
  );

  useEffect(() => {
    if (!session || submitted) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [session, submitted]);

  const startSession = (targetTopic: TopicId | "all") => {
    const pool = filterQuestions(targetTopic);
    const picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    if (!picked.length) return;
    setActiveTopic(targetTopic);
    setSession(picked);
    setAnswers({});
    setSubmitted(false);
    setElapsed(0);
  };

  const handleSubmit = () => {
    if (!session || submitted) return;
    setSubmitted(true);
    const perQ = Math.max(1, Math.round(elapsed / session.length));
    recordAttempt({
      id: `prac_${Date.now()}`,
      ts: Date.now(),
      mode: "practice",
      title: `Luyện tập (${activeTopic === "all" ? "Tổng hợp" : topicShortName[activeTopic]})`,
      durationSec: elapsed,
      items: session.map((q) => ({
        qid: q.id,
        topic: q.topic,
        level: q.level,
        kind: q.kind,
        type: q.type,
        fraction: gradeAnswer(q, answers[q.id]),
        weight: weightOf(q.type),
        timeSec: perQ,
        answer: answers[q.id] ?? null,
        skipped: !isAnswered(q, answers[q.id]),
      })),
    });
  };

  const stats = useMemo(() => {
    if (!session || !submitted) return null;
    let full = 0;
    let partial = 0;
    let wrong = 0;
    let skipped = 0;
    for (const q of session) {
      if (!isAnswered(q, answers[q.id])) skipped++;
      else {
        const f = gradeAnswer(q, answers[q.id]);
        if (f === 1) full++;
        else if (f > 0) partial++;
        else wrong++;
      }
    }
    return { full, partial, wrong, skipped };
  }, [session, submitted, answers]);

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-6 animate-fadeUp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <GraduationCap className="h-6 w-6 text-electric" />
            Luyện tập thông minh
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Chọn từng chuyên đề ôn tập (Lớp 10, 11 và 12) hoặc luyện tổng hợp theo mức độ tư duy và dạng câu hỏi.
          </p>
        </div>
        {session && (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm"
              style={{
                backgroundColor: activeTopic === "all" ? "#2f6bff" : TOPIC_META[activeTopic].color,
              }}
            >
              {activeTopic === "all"
                ? "Tổng hợp tất cả chuyên đề"
                : `Chuyên đề ${TOPIC_META[activeTopic].code}: ${topicShortName[activeTopic]}`}
            </span>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-200/80 px-3 py-2 font-mono text-sm font-bold dark:bg-navy-800">
              <Clock className="h-4 w-4 text-electric" />
              {fmtTime(elapsed)}
            </div>
            <button type="button" onClick={() => setSession(null)} className="btn-secondary text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Chọn chuyên đề khác
            </button>
          </div>
        )}
      </div>

      {!session ? (
        <>
          {/* GLOBAL FILTER BAR */}
          <div className="glass-card space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                <Filter className="h-4 w-4 text-electric" />
                Tùy chỉnh bài luyện
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnlyRealWorld((v) => !v)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    onlyRealWorld
                      ? "bg-teal-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-teal-500/50 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
                  }`}
                >
                  {onlyRealWorld ? "✓ Chỉ câu Thực tế hóa" : "Lọc câu Thực tế hóa"}
                </button>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tổng cộng <strong className="text-electric">{allMatchingPool.length}</strong> / {allQuestions.length} câu hỏi phù hợp
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">Mức độ</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as Level | "all")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                >
                  <option value="all">Tất cả mức độ</option>
                  {(Object.keys(LEVEL_LABEL) as Level[]).map((lv) => (
                    <option key={lv} value={lv}>
                      {LEVEL_LABEL[lv]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">Dạng câu hỏi</label>
                <select
                  value={qtype}
                  onChange={(e) => setQtype(e.target.value as QType | "all")}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                >
                  <option value="all">Tất cả dạng</option>
                  {(Object.keys(TYPE_LABEL) as QType[]).map((qt) => (
                    <option key={qt} value={qt}>
                      {TYPE_LABEL[qt]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">Số câu muốn luyện</label>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                >
                  {[3, 5, 10, 15, 20].map((n) => (
                    <option key={n} value={n}>
                      {n} câu
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end sm:col-span-3 lg:col-span-1">
                <button
                  type="button"
                  onClick={() => startSession("all")}
                  disabled={allMatchingPool.length === 0}
                  className="btn-primary w-full py-2.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Luyện tổng hợp ({allMatchingPool.length})
                </button>
              </div>
            </div>
          </div>

          {/* TOPIC CARDS GRID */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-800 dark:text-white">
                <Layers className="h-4 w-4 text-electric" />
                Luyện tập theo từng chuyên đề (Lớp 10 – 11 – 12)
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", 12, 11, 10] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGradeFilter(g)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      gradeFilter === g
                        ? "bg-electric text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:border-electric/40 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
                    }`}
                  >
                    {g === "all" ? `Tất cả (${topicCards.length})` : `Toán ${g}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleTopicCards.map((card, idx) => {
                const disabled = card.matchingCount === 0;
                return (
                  <Reveal
                    key={card.topicId}
                    delay={idx * 55}
                    className={`card-interactive group relative flex flex-col justify-between overflow-hidden p-5 ${
                      disabled ? "opacity-60" : ""
                    }`}
                  >
                    {/* Top color accent bar */}
                    <div
                      className="absolute inset-x-0 top-0 h-1"
                      style={{ backgroundColor: card.color }}
                    />

                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white shadow-sm"
                            style={{ backgroundColor: card.color }}
                          >
                            {card.code}
                          </span>
                          <div>
                            <div
                              className="text-[11px] font-bold uppercase tracking-wider"
                              style={{ color: card.color }}
                            >
                              Lớp {card.grade} • Chuyên đề {card.code}
                            </div>
                            <h3 className="text-sm font-extrabold leading-snug text-slate-900 dark:text-white">
                              {card.shortName}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                            disabled
                              ? "bg-slate-100 text-slate-400 dark:bg-navy-800"
                              : "bg-electric/10 text-electric"
                          }`}
                        >
                          {card.matchingCount} câu
                        </span>
                      </div>

                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {card.description}
                      </p>

                      {/* Question type breakdown pills */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(["mcq", "tf", "short"] as QType[]).map((qt) => (
                          <span
                            key={qt}
                            className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300"
                          >
                            {TYPE_SHORT[qt]}: <strong>{card.byType[qt]}</strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3.5 dark:border-white/10">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {card.accuracy !== null ? (
                          <span>
                            Đã làm <strong className="text-slate-700 dark:text-slate-200">{card.answered}</strong> câu •{" "}
                            <strong
                              className={
                                card.accuracy >= 80
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : card.accuracy >= 50
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-rose-600 dark:text-rose-400"
                              }
                            >
                              {card.accuracy}% đúng
                            </strong>
                          </span>
                        ) : (
                          <span>Chưa luyện chuyên đề này</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => startSession(card.topicId)}
                        disabled={disabled}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40"
                        style={{ backgroundColor: card.color }}
                      >
                        <Play className="h-3.5 w-3.5" />
                        Luyện ngay
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* HISTORY */}
          <div className="glass-card p-6">
            <h2 className="mb-3 text-base font-bold">Lịch sử luyện tập gần đây</h2>
            {data.attempts.filter((a) => a.mode === "practice").length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có lịch sử luyện tập. Hãy chọn một chuyên đề ở trên để bắt đầu!</p>
            ) : (
              <div className="space-y-2">
                {data.attempts
                  .filter((a) => a.mode === "practice")
                  .slice(0, 8)
                  .map((a) => {
                    const right = a.items.filter((i) => i.fraction === 1).length;
                    return (
                      <div
                        key={a.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-100/80 px-4 py-3 text-xs dark:bg-navy-800/70"
                      >
                        <div>
                          <div className="font-bold text-slate-800 dark:text-white">{a.title}</div>
                          <div className="text-slate-500">{new Date(a.ts).toLocaleString("vi-VN")}</div>
                        </div>
                        <div className="flex items-center gap-3 font-mono">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {right}/{a.items.length} đúng
                          </span>
                          <span className="text-slate-500">{fmtTime(a.durationSec)}</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-5">
          {stats && (
            <div className="glass-card grid grid-cols-2 gap-3 border-electric/40 bg-electric/5 p-5 sm:grid-cols-4">
              <div>
                <div className="text-xs text-slate-500">Đúng hoàn toàn</div>
                <div className="text-2xl font-extrabold text-emerald-500">{stats.full}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Đúng một phần</div>
                <div className="text-2xl font-extrabold text-amber-500">{stats.partial}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Làm sai</div>
                <div className="text-2xl font-extrabold text-rose-500">{stats.wrong}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Chưa làm</div>
                <div className="text-2xl font-extrabold text-slate-400">{stats.skipped}</div>
              </div>
            </div>
          )}

          {session.map((q, idx) => (
            <QuestionCard
              key={q.id}
              index={idx}
              question={q}
              answer={answers[q.id]}
              onChange={(ans) => setAnswers((p) => ({ ...p, [q.id]: ans }))}
              showResult={submitted}
              isFavorite={data.favorites.includes(q.id)}
              onToggleFavorite={() => toggleFavorite(q.id)}
            />
          ))}

          {!submitted ? (
            <div className="flex justify-end">
              <button type="button" onClick={handleSubmit} className="btn-primary px-8 py-3 text-base">
                <CheckCircle2 className="h-5 w-5" />
                Nộp bài & Chấm điểm
              </button>
            </div>
          ) : (
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setSession(null)} className="btn-secondary">
                Chọn chuyên đề khác
              </button>
              <button type="button" onClick={() => startSession(activeTopic)} className="btn-primary">
                Luyện lượt mới
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
