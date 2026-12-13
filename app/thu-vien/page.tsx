"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Search,
  Sparkles,
} from "lucide-react";
import { LESSONS, TOPIC_META } from "@/lib/data/lessons";
import type { Answer, TopicId } from "@/lib/types";
import { useStore } from "@/lib/store";
import { MathFormula, MathText } from "@/components/MathText";
import { MindMapView } from "@/components/Charts";
import { QuestionCard } from "@/components/QuestionCard";

function LibraryContent() {
  const searchParams = useSearchParams();
  const initialTopic = (searchParams.get("topic") as TopicId) || "ks-ham";
  const [selected, setSelected] = useState<TopicId>(
    LESSONS.some((l) => l.topic === initialTopic) ? initialTopic : "ks-ham"
  );
  const [gradeFilter, setGradeFilter] = useState<10 | 11 | 12 | "all">("all");
  const [query, setQuery] = useState("");
  const [practiceAns, setPracticeAns] = useState<Record<string, Answer>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const { data, allQuestions, toggleLessonDone, toggleFavorite } = useStore();

  const filteredLessons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LESSONS.filter((l) => {
      if (gradeFilter !== "all" && TOPIC_META[l.topic].grade !== gradeFilter) return false;
      if (!q) return true;
      return JSON.stringify(l).toLowerCase().includes(q);
    });
  }, [query, gradeFilter]);

  const lesson = LESSONS.find((l) => l.topic === selected) ?? LESSONS[0];
  const isDone = data.completedLessons.includes(lesson.topic);
  const selfPractice = useMemo(
    () => allQuestions.filter((q) => q.topic === lesson.topic).slice(0, 3),
    [allQuestions, lesson.topic]
  );

  return (
    <div className="space-y-6 animate-fadeUp">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Thư viện kiến thức Toán THPT (10 – 11 – 12)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Hệ thống hóa đầy đủ {LESSONS.length} chuyên đề trọng tâm ôn thi Tốt nghiệp theo Chương trình GDPT 2018.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chuyên đề, công thức, dạng bài..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-electric dark:border-white/10 dark:bg-navy-900"
          />
        </div>
      </div>

      {/* GRADE FILTER */}
      <div className="flex flex-wrap gap-2">
        {(["all", 12, 11, 10] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGradeFilter(g)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              gradeFilter === g
                ? "bg-gradient-to-r from-electric to-tech text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-electric/40 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
            }`}
          >
            {g === "all" ? `Tất cả (${LESSONS.length})` : `Toán ${g}`}
          </button>
        ))}
      </div>

      {/* TOPIC TABS */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredLessons.map((l) => {
          const active = l.topic === lesson.topic;
          const done = data.completedLessons.includes(l.topic);
          const meta = TOPIC_META[l.topic];
          return (
            <button
              key={l.topic}
              type="button"
              onClick={() => setSelected(l.topic)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-electric bg-electric/10 shadow-md ring-1 ring-electric/30"
                  : "border-slate-200 bg-white/80 hover:border-electric/40 dark:border-white/10 dark:bg-navy-900/60"
              }`}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-bold text-white"
                style={{ backgroundColor: meta.color }}
              >
                {meta.code}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold">{l.title}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-navy-800 dark:text-slate-300">
                      Lớp {meta.grade}
                    </span>
                    {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  </div>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{l.short}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* LESSON CONTENT */}
      <div className="space-y-6">
        <div className="glass-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-electric">
              Chuyên đề {TOPIC_META[lesson.topic].code}
            </span>
            <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">{lesson.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => toggleLessonDone(lesson.topic)}
            className={isDone ? "btn-secondary border-emerald-500/40 text-emerald-600 dark:text-emerald-400" : "btn-primary"}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isDone ? "Đã hoàn thành (+25 XP)" : "Đánh dấu đã học"}
          </button>
        </div>

        {/* 1. Tóm tắt lý thuyết & Khái niệm */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card p-6">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold">
              <BookOpen className="h-4 w-4 text-electric" />
              Tóm tắt lý thuyết trọng tâm
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
              {lesson.summary.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric" />
                  <MathText text={s} />
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card p-6">
            <h3 className="mb-3 text-base font-bold">Khái niệm & Định nghĩa</h3>
            <div className="space-y-3">
              {lesson.definitions.map((d, i) => (
                <div key={i} className="rounded-xl bg-slate-100/80 p-3 text-sm dark:bg-navy-800/70">
                  <div className="font-bold text-electric-600 dark:text-electric-400">{d.term}</div>
                  <MathText text={d.text} className="mt-1 text-xs sm:text-sm" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Công thức quan trọng */}
        <div className="glass-card p-6">
          <h3 className="mb-4 text-base font-bold">Công thức quan trọng</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {lesson.formulas.map((f, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-navy-950/60">
                <div className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <MathText text={f.name} />
                </div>
                <div className="text-sm text-slate-900 dark:text-white">
                  <MathFormula latex={f.latex} block />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Sơ đồ tư duy */}
        <div className="glass-card p-6">
          <h3 className="mb-4 text-base font-bold">Sơ đồ tư duy</h3>
          <MindMapView mindmap={lesson.mindmap} />
        </div>

        {/* 4. Các dạng bài & ví dụ minh họa */}
        <div className="glass-card p-6">
          <h3 className="mb-4 text-base font-bold">Các dạng bài thường gặp & Ví dụ minh họa</h3>
          <div className="space-y-4">
            {lesson.types.map((t, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
                <div className="font-bold text-electric-600 dark:text-electric-400">
                  Dạng {i + 1}: {t.name}
                </div>
                <div className="mt-2 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-navy-950/60">
                    <div className="mb-1 text-xs font-bold uppercase text-slate-500">Phương pháp giải</div>
                    <ol className="list-decimal space-y-1 pl-4 text-xs sm:text-sm">
                      {t.method.map((m, j) => (
                        <li key={j}>
                          <MathText text={m} />
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="rounded-xl bg-electric/5 p-3 text-sm dark:bg-electric/10">
                    <div className="mb-1 text-xs font-bold uppercase text-electric">Ví dụ minh họa</div>
                    <div className="font-medium">
                      <MathText text={t.exampleProblem} />
                    </div>
                    <div className="mt-2 border-t border-electric/20 pt-2 text-xs sm:text-sm">
                      {t.exampleSolution.map((s, j) => (
                        <MathText key={j} text={s} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Lỗi sai thường gặp & Mẹo giải nhanh */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card border-amber-500/30 p-6">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
              Những lỗi sai học sinh thường mắc phải
            </h3>
            <ul className="space-y-2 text-sm">
              {lesson.mistakes.map((m, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-500">•</span>
                  <MathText text={m} />
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card border-emerald-500/30 p-6">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-emerald-600 dark:text-emerald-400">
              <Lightbulb className="h-4 w-4" />
              Mẹo nhận biết & Giải nhanh
            </h3>
            <ul className="space-y-2 text-sm">
              {lesson.tips.map((t, i) => (
                <li key={i} className="flex gap-2">
                  <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <MathText text={t} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 6. Bài tập tự luyện ngay tại bài */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold">Bài tập tự luyện nhanh — {lesson.title}</h3>
          {selfPractice.map((q, idx) => (
            <div key={q.id} className="space-y-2">
              <QuestionCard
                index={idx}
                question={q}
                answer={practiceAns[q.id]}
                onChange={(ans) => setPracticeAns((p) => ({ ...p, [q.id]: ans }))}
                showResult={Boolean(checkedIds[q.id])}
                isFavorite={data.favorites.includes(q.id)}
                onToggleFavorite={() => toggleFavorite(q.id)}
              />
              {!checkedIds[q.id] && (
                <button
                  type="button"
                  onClick={() => setCheckedIds((p) => ({ ...p, [q.id]: true }))}
                  className="btn-secondary text-xs"
                >
                  Kiểm tra đáp án câu {idx + 1}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Đang tải thư viện kiến thức...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
