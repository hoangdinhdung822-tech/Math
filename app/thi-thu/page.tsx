"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardCheck, Clock, Flag, Play, Shuffle } from "lucide-react";
import { OFFICIAL_FORMAT, buildExam, gradeAnswer, isAnswered, weightOf } from "@/lib/grading";
import type { Answer, Question } from "@/lib/types";
import { useStore } from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { topicShortName } from "@/lib/data/lessons";

const DRAFT_KEY = "mathverse_exam_draft_v1";

interface DraftState {
  title: string;
  questionIds: string[];
  answers: Record<string, Answer>;
  flagged: string[];
  remainingSec: number;
}

export default function ExamPage() {
  const { allQuestions, data, recordAttempt, toggleFavorite } = useStore();
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(OFFICIAL_FORMAT.durationMin * 60);
  const [submitted, setSubmitted] = useState(false);
  const [missingNote, setMissingNote] = useState<string[]>([]);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setHasDraft(true);
    } catch {
      // ignore
    }
  }, []);

  // Tự động lưu tiến trình làm bài
  useEffect(() => {
    if (!activeTitle || submitted || questions.length === 0) return;
    const draft: DraftState = {
      title: activeTitle,
      questionIds: questions.map((q) => q.id),
      answers,
      flagged,
      remainingSec,
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [activeTitle, questions, answers, flagged, remainingSec, submitted]);

  // Đồng hồ đếm ngược
  useEffect(() => {
    if (!activeTitle || submitted) return;
    const t = setInterval(() => {
      setRemainingSec((s) => {
        if (s <= 1) {
          clearInterval(t);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeTitle, submitted]);

  // Hết giờ tự nộp
  useEffect(() => {
    if (activeTitle && !submitted && remainingSec === 0) {
      submitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec]);

  const startExam = (title: string, seed?: number) => {
    const built = buildExam(allQuestions, OFFICIAL_FORMAT, seed);
    setActiveTitle(title);
    setQuestions(built.questions);
    setMissingNote(built.missing);
    setAnswers({});
    setFlagged([]);
    setCurrentIdx(0);
    setRemainingSec(OFFICIAL_FORMAT.durationMin * 60);
    setSubmitted(false);
  };

  const resumeDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as DraftState;
      const qs = d.questionIds
        .map((id) => allQuestions.find((q) => q.id === id))
        .filter((q): q is Question => Boolean(q));
      if (!qs.length) return;
      setActiveTitle(d.title);
      setQuestions(qs);
      setAnswers(d.answers);
      setFlagged(d.flagged);
      setRemainingSec(d.remainingSec);
      setSubmitted(false);
    } catch {
      // ignore
    }
  };

  const submitExam = () => {
    if (submitted || questions.length === 0) return;
    setSubmitted(true);
    try {
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
    } catch {
      // ignore
    }
    const spent = OFFICIAL_FORMAT.durationMin * 60 - remainingSec;
    const perQ = Math.max(1, Math.round(spent / questions.length));
    recordAttempt(
      {
        id: `exam_${Date.now()}`,
        ts: Date.now(),
        mode: "exam",
        title: activeTitle ?? "Đề thi thử THPT",
        durationSec: spent,
        items: questions.map((q) => ({
          qid: q.id,
          topic: q.topic,
          level: q.level,
          kind: q.kind,
          type: q.type,
          fraction: gradeAnswer(q, answers[q.id]),
          weight: weightOf(q.type, OFFICIAL_FORMAT),
          timeSec: perQ,
          answer: answers[q.id] ?? null,
          skipped: !isAnswered(q, answers[q.id]),
        })),
      },
      50
    );
  };

  const result = useMemo(() => {
    if (!submitted) return null;
    let earned = 0;
    let maxW = 0;
    const byTopic = new Map<string, { total: number; frac: number }>();
    for (const q of questions) {
      const f = gradeAnswer(q, answers[q.id]);
      const w = weightOf(q.type, OFFICIAL_FORMAT);
      earned += f * w;
      maxW += w;
      const name = topicShortName[q.topic];
      const cur = byTopic.get(name) ?? { total: 0, frac: 0 };
      cur.total += 1;
      cur.frac += f;
      byTopic.set(name, cur);
    }
    const score10 = maxW > 0 ? Math.round((earned / maxW) * 100) / 10 : 0;
    return { earned: Math.round(earned * 100) / 100, maxW: Math.round(maxW * 100) / 100, score10, byTopic: [...byTopic.entries()] };
  }, [submitted, questions, answers]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  if (!activeTitle) {
    return (
      <div className="space-y-6 animate-fadeUp">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <ClipboardCheck className="h-6 w-6 text-electric" />
            Phòng thi thử tốt nghiệp THPT
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Mô phỏng áp lực thời gian 90 phút theo cấu trúc chính thức áp dụng từ kỳ thi năm 2025 (GDPT 2018).
          </p>
        </div>

        <div className="glass-card border-electric/30 p-5">
          <div className="font-bold text-electric-600 dark:text-electric-400">{OFFICIAL_FORMAT.name}</div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{OFFICIAL_FORMAT.note}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {OFFICIAL_FORMAT.parts.map((p) => (
              <div key={p.type} className="rounded-xl bg-slate-100/80 p-3 text-xs dark:bg-navy-800/70">
                <div className="font-bold">{p.label}</div>
                <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                  {p.count} câu • {p.rule}
                </div>
              </div>
            ))}
          </div>
        </div>

        {hasDraft && (
          <div className="glass-card flex flex-wrap items-center justify-between gap-3 border-amber-500/40 bg-amber-500/10 p-4">
            <div className="text-sm font-semibold text-amber-700 dark:text-amber-300">
              Bạn có một bài thi thử đang làm dở được tự động lưu.
            </div>
            <button type="button" onClick={resumeDraft} className="btn-primary text-xs">
              Tiếp tục làm bài
            </button>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <div className="glass-card flex flex-col justify-between p-5">
            <div>
              <span className="rounded-lg bg-electric/15 px-2.5 py-1 text-xs font-bold text-electric">Đề chuẩn #01</span>
              <h2 className="mt-2 text-lg font-bold">Đề thi thử THPT — Mã đề 101</h2>
              <p className="mt-1 text-xs text-slate-500">Bao phủ đủ 6 chuyên đề Toán 12 theo cấu trúc 22 câu – 90 phút.</p>
            </div>
            <button type="button" onClick={() => startExam("Đề thi thử THPT — Mã đề 101", 101)} className="btn-primary mt-4 w-full">
              <Play className="h-4 w-4" />
              Bắt đầu thi
            </button>
          </div>

          <div className="glass-card flex flex-col justify-between p-5">
            <div>
              <span className="rounded-lg bg-tech/15 px-2.5 py-1 text-xs font-bold text-tech">Đề chuẩn #02</span>
              <h2 className="mt-2 text-lg font-bold">Đề thi thử THPT — Mã đề 202</h2>
              <p className="mt-1 text-xs text-slate-500">Tổ hợp câu hỏi khác, rèn tốc độ xử lý dạng Đúng/Sai và Trả lời ngắn.</p>
            </div>
            <button type="button" onClick={() => startExam("Đề thi thử THPT — Mã đề 202", 202)} className="btn-primary mt-4 w-full">
              <Play className="h-4 w-4" />
              Bắt đầu thi
            </button>
          </div>

          <div className="glass-card flex flex-col justify-between border-emerald-500/30 p-5">
            <div>
              <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Ngẫu nhiên
              </span>
              <h2 className="mt-2 text-lg font-bold">Tạo đề ngẫu nhiên từ ngân hàng</h2>
              <p className="mt-1 text-xs text-slate-500">Hệ thống trộn đều các chuyên đề theo đúng tỉ lệ cấu trúc đề thi.</p>
            </div>
            <button type="button" onClick={() => startExam(`Đề ngẫu nhiên #${Math.floor(Math.random() * 900 + 100)}`)} className="btn-secondary mt-4 w-full">
              <Shuffle className="h-4 w-4" />
              Sinh đề ngẫu nhiên
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fadeUp">
      {/* EXAM TOP BAR */}
      <div className="glass-card sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="text-sm font-bold">{activeTitle}</div>
          <div className="text-xs text-slate-500">
            Đã làm {questions.filter((q) => isAnswered(q, answers[q.id])).length}/{questions.length} câu • Tự động lưu tiến trình
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-sm font-extrabold ${
              remainingSec < 300 ? "bg-rose-500/20 text-rose-500" : "bg-electric/15 text-electric-600 dark:text-electric-400"
            }`}
          >
            <Clock className="h-4 w-4" />
            {fmt(remainingSec)}
          </div>
          {!submitted ? (
            <button type="button" onClick={submitExam} className="btn-primary text-xs">
              <CheckCircle2 className="h-4 w-4" />
              Nộp bài
            </button>
          ) : (
            <button type="button" onClick={() => setActiveTitle(null)} className="btn-secondary text-xs">
              Về danh sách đề
            </button>
          )}
        </div>
      </div>

      {missingNote.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-500/15 px-4 py-2 text-xs text-amber-700 dark:text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Lưu ý ngân hàng hiện có: {missingNote.join("; ")}. (Giáo viên có thể bổ sung câu hỏi tại mục Tài khoản & Giáo viên.)
        </div>
      )}

      {/* POST-EXAM ANALYSIS */}
      {result && (
        <div className="glass-card space-y-4 border-electric/40 bg-electric/5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase text-electric">Kết quả thi thử</div>
              <div className="text-3xl font-extrabold">
                {result.score10} <span className="text-base font-normal text-slate-500">/ 10 điểm</span>
              </div>
              <div className="text-xs text-slate-500">
                Tổng điểm phần thi: {result.earned}/{result.maxW} • +50 XP hoàn thành đề thi
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {result.byTopic.map(([name, st]) => (
                <div key={name} className="rounded-xl bg-white/80 px-3 py-2 text-xs dark:bg-navy-900">
                  <div className="truncate font-semibold">{name}</div>
                  <div className="font-mono text-electric">
                    {Math.round((st.frac / st.total) * 100)}% ({st.total} câu)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        {/* QUESTION VIEW */}
        <div className="space-y-4 lg:col-span-3">
          {submitted ? (
            questions.map((q, idx) => (
              <QuestionCard
                key={q.id}
                index={idx}
                question={q}
                answer={answers[q.id]}
                showResult
                isFavorite={data.favorites.includes(q.id)}
                onToggleFavorite={() => toggleFavorite(q.id)}
              />
            ))
          ) : (
            <>
              {questions[currentIdx] && (
                <QuestionCard
                  index={currentIdx}
                  question={questions[currentIdx]}
                  answer={answers[questions[currentIdx].id]}
                  onChange={(ans) =>
                    setAnswers((p) => ({ ...p, [questions[currentIdx].id]: ans }))
                  }
                  flagged={flagged.includes(questions[currentIdx].id)}
                  onToggleFlag={() => {
                    const id = questions[currentIdx].id;
                    setFlagged((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
                  }}
                  isFavorite={data.favorites.includes(questions[currentIdx].id)}
                  onToggleFavorite={() => toggleFavorite(questions[currentIdx].id)}
                />
              )}
              <div className="flex justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="btn-secondary"
                >
                  ← Câu trước
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= questions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="btn-primary"
                >
                  Câu tiếp theo →
                </button>
              </div>
            </>
          )}
        </div>

        {/* NAVIGATOR GRID */}
        <div className="glass-card h-fit p-4">
          <div className="mb-3 text-sm font-bold">Bảng điều hướng câu hỏi</div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const done = isAnswered(q, answers[q.id]);
              const isFlag = flagged.includes(q.id);
              const active = !submitted && idx === currentIdx;
              const frac = submitted ? gradeAnswer(q, answers[q.id]) : null;
              let cls = "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-navy-950 dark:text-slate-300";
              if (submitted) {
                cls =
                  frac === 1
                    ? "border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300"
                    : "border-rose-500 bg-rose-500/20 text-rose-600 dark:text-rose-300";
              } else if (active) {
                cls = "border-electric bg-electric text-white";
              } else if (done) {
                cls = "border-electric/50 bg-electric/15 text-electric-600 dark:text-electric-400";
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => !submitted && setCurrentIdx(idx)}
                  className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-bold transition ${cls}`}
                >
                  {idx + 1}
                  {isFlag && <Flag className="absolute -right-1 -top-1 h-3 w-3 text-amber-500" fill="currentColor" />}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-1 text-[11px] text-slate-500">
            <div>• Xanh dương: Đã trả lời</div>
            <div>• Cờ vàng: Đánh dấu xem lại</div>
          </div>
        </div>
      </div>
    </div>
  );
}
