"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flag,
  Flame,
  Maximize2,
  Play,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import {
  OFFICIAL_FORMAT,
  buildExam,
  gradeAnswer,
  isAnswered,
  weightOf,
  type BuildExamOptions,
  type ExamFormat,
} from "@/lib/grading";
import type { Answer, Question } from "@/lib/types";
import { useStore } from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { Reveal } from "@/components/Motion";
import { topicShortName } from "@/lib/data/lessons";
import { EXAM_PRESETS, findExamFormatById, type ExamCategory } from "@/lib/data/exams";

const DRAFT_KEY = "mathverse_exam_draft_v1";

interface DraftState {
  title: string;
  formatId?: string;
  questionIds: string[];
  answers: Record<string, Answer>;
  flagged: string[];
  remainingSec: number;
  exitViolations?: number;
}

const CATEGORY_TABS: { id: ExamCategory | "all"; label: string }[] = [
  { id: "all", label: "Tất cả bộ đề" },
  { id: "standard", label: "Đề chuẩn THPT 90p" },
  { id: "advanced", label: "Chuyên sâu & 9+" },
  { id: "sprint", label: "Tốc độ & Nền tảng" },
];

export default function ExamPage() {
  const { allQuestions, data, recordAttempt, toggleFavorite } = useStore();
  const [category, setCategory] = useState<ExamCategory | "all">("all");
  const [activeTitle, setActiveTitle] = useState<string | null>(null);
  const [activeFormat, setActiveFormat] = useState<ExamFormat>(OFFICIAL_FORMAT);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(OFFICIAL_FORMAT.durationMin * 60);
  const [submitted, setSubmitted] = useState(false);
  const [missingNote, setMissingNote] = useState<string[]>([]);
  const [hasDraft, setHasDraft] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exitViolations, setExitViolations] = useState(0);
  const wasInFullscreenRef = useRef(false);

  const enterFullscreen = async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Trình duyệt có thể chặn nếu không có thao tác người dùng trực tiếp
    }
  };

  const exitFullscreenSafe = () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (fs) {
        wasInFullscreenRef.current = true;
      } else if (wasInFullscreenRef.current && activeTitle && !submitted) {
        wasInFullscreenRef.current = false;
        setExitViolations((v) => v + 1);
      }
    };
    setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [activeTitle, submitted]);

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
      formatId: activeFormat.id,
      questionIds: questions.map((q) => q.id),
      answers,
      flagged,
      remainingSec,
      exitViolations,
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  }, [activeTitle, activeFormat, questions, answers, flagged, remainingSec, exitViolations, submitted]);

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

  const startExam = (
    title: string,
    seed?: number,
    format: ExamFormat = OFFICIAL_FORMAT,
    options?: BuildExamOptions
  ) => {
    const built = buildExam(allQuestions, format, seed, options);
    setActiveTitle(title);
    setActiveFormat(format);
    setQuestions(built.questions);
    setMissingNote(built.missing);
    setAnswers({});
    setFlagged([]);
    setCurrentIdx(0);
    setRemainingSec(format.durationMin * 60);
    setSubmitted(false);
    setExitViolations(0);
    wasInFullscreenRef.current = Boolean(document.fullscreenElement);
    void enterFullscreen();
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
      setActiveFormat(findExamFormatById(d.formatId));
      setQuestions(qs);
      setAnswers(d.answers);
      setFlagged(d.flagged);
      setRemainingSec(d.remainingSec);
      setExitViolations(d.exitViolations ?? 0);
      setSubmitted(false);
      wasInFullscreenRef.current = Boolean(document.fullscreenElement);
      void enterFullscreen();
    } catch {
      // ignore
    }
  };

  const submitExam = () => {
    if (submitted || questions.length === 0) return;
    setSubmitted(true);
    wasInFullscreenRef.current = false;
    exitFullscreenSafe();
    try {
      localStorage.removeItem(DRAFT_KEY);
      setHasDraft(false);
    } catch {
      // ignore
    }
    const spent = Math.max(1, activeFormat.durationMin * 60 - remainingSec);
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
          weight: weightOf(q.type, activeFormat),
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
      const w = weightOf(q.type, activeFormat);
      earned += f * w;
      maxW += w;
      const name = topicShortName[q.topic];
      const cur = byTopic.get(name) ?? { total: 0, frac: 0 };
      cur.total += 1;
      cur.frac += f;
      byTopic.set(name, cur);
    }
    const score10 = maxW > 0 ? Math.round((earned / maxW) * 100) / 10 : 0;
    return {
      earned: Math.round(earned * 100) / 100,
      maxW: Math.round(maxW * 100) / 100,
      score10,
      byTopic: [...byTopic.entries()],
    };
  }, [submitted, questions, answers, activeFormat]);

  const examHistory = useMemo(
    () => data.attempts.filter((a) => a.mode === "exam"),
    [data.attempts]
  );

  // Best score per exam title
  const bestScoreByTitle = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of examHistory) {
      const earned = a.items.reduce((s, i) => s + i.fraction * i.weight, 0);
      const maxW = a.items.reduce((s, i) => s + i.weight, 0);
      const score10 = maxW > 0 ? Math.round((earned / maxW) * 100) / 10 : 0;
      const prev = map.get(a.title);
      if (prev === undefined || score10 > prev) map.set(a.title, score10);
    }
    return map;
  }, [examHistory]);

  const visiblePresets = useMemo(
    () => (category === "all" ? EXAM_PRESETS : EXAM_PRESETS.filter((p) => p.category === category)),
    [category]
  );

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
            Kho {EXAM_PRESETS.length} bộ đề thi thử đa dạng — từ đề chuẩn Bộ GD&ĐT 90 phút, đề Sở GD, đề mục tiêu 9+ đến đề chuyên sâu Oxyz và tốc độ 45 phút.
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

        {/* CATEGORY FILTER + RANDOM GENERATOR */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              const count =
                tab.id === "all"
                  ? EXAM_PRESETS.length
                  : EXAM_PRESETS.filter((p) => p.category === tab.id).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-gradient-to-r from-electric to-tech text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-electric/40 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              startExam(`Đề ngẫu nhiên #${Math.floor(Math.random() * 900 + 100)}`, undefined, OFFICIAL_FORMAT)
            }
            className="btn-secondary border-emerald-500/40 text-xs font-bold text-emerald-700 dark:text-emerald-300"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Sinh đề ngẫu nhiên 22 câu
          </button>
        </div>

        {/* EXAM PRESETS GRID */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visiblePresets.map((preset, idx) => {
            const best = bestScoreByTitle.get(preset.title);
            const totalQ = preset.format.parts.reduce((s, p) => s + p.count, 0);
            return (
              <Reveal
                key={preset.id}
                delay={idx * 45}
                className="card-interactive relative flex flex-col justify-between overflow-hidden p-5"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: preset.badgeColor }}
                />

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: preset.badgeColor }}
                    >
                      {preset.category === "advanced" ? (
                        <Flame className="h-3 w-3" />
                      ) : preset.category === "sprint" ? (
                        <Zap className="h-3 w-3" />
                      ) : (
                        <Target className="h-3 w-3" />
                      )}
                      {preset.badge}
                    </span>

                    {best !== undefined ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <Award className="h-3 w-3" />
                        Cao nhất: {best}/10
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-slate-400">
                        {preset.difficultyLabel}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-extrabold leading-snug text-slate-900 dark:text-white">
                    {preset.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {preset.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {preset.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300"
                      >
                        {h}
                      </span>
                    ))}
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                      {preset.format.parts.map((p) => `${p.count}${p.type === "mcq" ? "TN" : p.type === "tf" ? "ĐS" : "TLN"}`).join(" • ")}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startExam(preset.title, preset.seed, preset.format, preset.options)}
                  className="btn-primary mt-4 w-full"
                  title={`Bắt đầu làm ${totalQ} câu trong ${preset.format.durationMin} phút`}
                >
                  <Play className="h-4 w-4" />
                  Bắt đầu thi ({preset.format.durationMin} phút)
                </button>
              </Reveal>
            );
          })}

          {/* RANDOM EXAM CARD */}
          <div className="glass-card relative flex flex-col justify-between overflow-hidden border-emerald-500/30 p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500" />
            <div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-3 w-3" />
                Ngẫu nhiên
              </span>
              <h2 className="mt-3 text-base font-extrabold">Tạo đề ngẫu nhiên từ ngân hàng</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Hệ thống tự động trộn đều {allQuestions.length}+ câu hỏi từ cả {Object.keys(topicShortName).length} chuyên đề (Toán 10, 11 và 12) theo đúng cấu trúc 22 câu – 90 phút.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                  22 câu • 90 phút
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                  Trộn mới mỗi lần
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                startExam(`Đề ngẫu nhiên #${Math.floor(Math.random() * 900 + 100)}`, undefined, OFFICIAL_FORMAT)
              }
              className="btn-secondary mt-4 w-full border-emerald-500/40 font-bold text-emerald-700 dark:text-emerald-300"
            >
              <Shuffle className="h-4 w-4" />
              Sinh đề ngẫu nhiên
            </button>
          </div>
        </div>

        {/* EXAM HISTORY */}
        <div className="glass-card p-6">
          <h2 className="mb-3 text-base font-bold">Lịch sử thi thử gần đây</h2>
          {examHistory.length === 0 ? (
            <p className="text-sm text-slate-500">
              Chưa có lượt thi thử nào. Chọn một bộ đề ở trên để bắt đầu thử sức!
            </p>
          ) : (
            <div className="space-y-2">
              {examHistory.slice(0, 8).map((a) => {
                const earned = a.items.reduce((s, i) => s + i.fraction * i.weight, 0);
                const maxW = a.items.reduce((s, i) => s + i.weight, 0);
                const score10 = maxW > 0 ? Math.round((earned / maxW) * 100) / 10 : 0;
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
                      <span className="font-extrabold text-electric">{score10}/10 điểm</span>
                      <span className="text-slate-500">{fmt(a.durationSec)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fadeUp">
      {/* FULLSCREEN ENFORCEMENT OVERLAY */}
      {!submitted && !isFullscreen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="glass-card w-full max-w-md space-y-4 border-amber-500/40 bg-white p-6 text-center shadow-2xl dark:bg-navy-900">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              {exitViolations > 0 ? <ShieldAlert className="h-7 w-7" /> : <Maximize2 className="h-7 w-7" />}
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {exitViolations > 0
                  ? "Cảnh báo: Bạn đã thoát toàn màn hình!"
                  : "Yêu cầu bật chế độ Toàn màn hình"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Để mô phỏng phòng thi nghiêm túc, bạn cần giữ chế độ <strong>Toàn màn hình</strong> trong suốt thời gian làm bài. Mọi lần thoát màn hình (ESC / F11 / thu nhỏ) đều được ghi nhận vào báo cáo.
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold ${
                exitViolations > 0
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300"
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
              Số lần vi phạm thoát màn hình: <span className="font-mono text-sm">{exitViolations}</span> lần
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => void enterFullscreen()}
                className="btn-primary w-full py-3"
              >
                <Maximize2 className="h-4 w-4" />
                Bật toàn màn hình để tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={submitExam}
                className="btn-secondary w-full text-xs text-slate-500"
              >
                Kết thúc & Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXAM TOP BAR */}
      <div className="glass-card sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <div className="text-sm font-bold">{activeTitle}</div>
          <div className="text-xs text-slate-500">
            Đã làm {questions.filter((q) => isAnswered(q, answers[q.id])).length}/{questions.length} câu • Tự động lưu tiến trình
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
              exitViolations > 0
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
            }`}
            title="Số lần thoát chế độ toàn màn hình khi đang làm bài"
          >
            {exitViolations > 0 ? <ShieldAlert className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
            Vi phạm thoát màn hình: <span className="font-mono">{exitViolations}</span>
          </div>
          {!submitted && !isFullscreen && (
            <button
              type="button"
              onClick={() => void enterFullscreen()}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Toàn màn hình
            </button>
          )}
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
              <div
                className={`mt-2 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  exitViolations > 0
                    ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {exitViolations > 0 ? <ShieldAlert className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                Báo cáo giám sát: {exitViolations} lần vi phạm thoát màn hình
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
