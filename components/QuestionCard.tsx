"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, Bot, CheckCircle2, Flag, XCircle } from "lucide-react";
import { LEVEL_LABEL, TYPE_LABEL, type Answer, type Question } from "@/lib/types";
import { correctAnswerText, gradeAnswer } from "@/lib/grading";
import { topicShortName } from "@/lib/data/lessons";
import { MathText } from "./MathText";

interface Props {
  index?: number;
  question: Question;
  answer: Answer | undefined;
  onChange?: (ans: Answer) => void;
  showResult?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  flagged?: boolean;
  onToggleFlag?: () => void;
}

export function QuestionCard({
  index,
  question,
  answer,
  onChange,
  showResult = false,
  isFavorite = false,
  onToggleFavorite,
  flagged = false,
  onToggleFlag,
}: Props) {
  const frac = showResult ? gradeAnswer(question, answer) : null;
  const isFullCorrect = frac === 1;
  const askAiUrl = `/gia-su?q=${encodeURIComponent(
    `Câu ${question.id}: ${question.text}`
  )}&mode=${showResult && !isFullCorrect ? "explain-error" : "solve"}`;

  const tfArr: (boolean | null)[] = Array.isArray(answer)
    ? answer
    : (question.statements ?? []).map(() => null);

  return (
    <div className="glass-card animate-fadeUp p-5 hover:border-electric/35">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {index !== undefined && (
            <span className="rounded-lg bg-electric/15 px-2.5 py-1 font-bold text-electric-600 dark:text-electric-400">
              Câu {index + 1}
            </span>
          )}
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
            {topicShortName[question.topic]}
          </span>
          <span className="rounded-lg bg-tech/15 px-2.5 py-1 font-medium text-tech-600 dark:text-tech-400">
            {LEVEL_LABEL[question.level]}
          </span>
          <span className="rounded-lg border border-slate-200 px-2 py-0.5 text-slate-500 dark:border-white/10 dark:text-slate-400">
            {TYPE_LABEL[question.type]}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              className={`rounded-lg p-1.5 transition ${
                flagged
                  ? "bg-amber-500/20 text-amber-500"
                  : "text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
              }`}
              title="Đánh dấu xem lại"
            >
              <Flag className="h-4 w-4" />
            </button>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`rounded-lg p-1.5 transition ${
                isFavorite
                  ? "bg-electric/20 text-electric"
                  : "text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
              }`}
              title="Lưu câu hỏi yêu thích"
            >
              <Bookmark className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} />
            </button>
          )}
        </div>
      </div>

      <div className="mb-4 text-sm sm:text-base text-slate-800 dark:text-slate-100">
        <MathText text={question.text} />
      </div>

      {/* TRẮC NGHIỆM 4 LỰA CHỌN */}
      {question.type === "mcq" && question.options && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {question.options.map((opt, i) => {
            const chosen = answer === i;
            const isCorrectOpt = question.answer === i;
            let cls =
              "border-slate-200 bg-white hover:border-electric/60 dark:border-white/10 dark:bg-navy-950/60";
            if (showResult) {
              if (isCorrectOpt) cls = "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
              else if (chosen && !isCorrectOpt) cls = "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300";
            } else if (chosen) {
              cls = "border-electric bg-electric/15 ring-2 ring-electric/30";
            }
            return (
              <button
                key={i}
                type="button"
                disabled={showResult || !onChange}
                onClick={() => onChange?.(i)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${cls}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-bold text-slate-700 dark:bg-navy-800 dark:text-slate-200">
                  {String.fromCharCode(65 + i)}
                </span>
                <div className="min-w-0 flex-1">
                  <MathText text={opt} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ĐÚNG / SAI */}
      {question.type === "tf" && question.statements && (
        <div className="space-y-2.5">
          {question.statements.map((st, i) => {
            const val = tfArr[i];
            const right = showResult && val === st.truth;
            return (
              <div
                key={i}
                className={`flex flex-col justify-between gap-2 rounded-xl border p-3 sm:flex-row sm:items-center ${
                  showResult
                    ? right
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-rose-500/40 bg-rose-500/10"
                    : "border-slate-200 bg-white dark:border-white/10 dark:bg-navy-950/60"
                }`}
              >
                <div className="flex items-start gap-2 text-sm">
                  <span className="font-bold text-electric">{String.fromCharCode(97 + i)})</span>
                  <MathText text={st.text} />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {([true, false] as const).map((b) => (
                    <button
                      key={String(b)}
                      type="button"
                      disabled={showResult || !onChange}
                      onClick={() => {
                        const next = [...tfArr];
                        next[i] = b;
                        onChange?.(next);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        val === b
                          ? b
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300"
                      }`}
                    >
                      {b ? "Đúng" : "Sai"}
                    </button>
                  ))}
                  {showResult && (
                    <span className="text-xs font-semibold text-slate-500">
                      (Đáp án: {st.truth ? "Đ" : "S"})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TRẢ LỜI NGẮN */}
      {question.type === "short" && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            disabled={showResult || !onChange}
            value={typeof answer === "string" ? answer : ""}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder="Nhập kết quả số (vd: 128 hoặc 0,375 hoặc 5/14)"
            className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric focus:ring-2 focus:ring-electric/30 dark:border-white/15 dark:bg-navy-950"
          />
          {showResult && (
            <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              Đáp án chuẩn: {correctAnswerText(question)}
            </span>
          )}
        </div>
      )}

      {/* KẾT QUẢ & LỜI GIẢI */}
      {showResult && (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-navy-950/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              {isFullCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">Chính xác!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-500" />
                  <span className="text-rose-600 dark:text-rose-400">
                    {frac && frac > 0 ? `Đúng một phần (${Math.round(frac * 100)}%)` : "Chưa chính xác"} — Đáp án:{" "}
                    {correctAnswerText(question)}
                  </span>
                </>
              )}
            </div>
            <Link
              href={askAiUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-tech/15 px-3 py-1.5 text-xs font-semibold text-tech-600 hover:bg-tech/25 dark:text-tech-400"
            >
              <Bot className="h-3.5 w-3.5" />
              {isFullCorrect ? "Hỏi AI cách giải khác" : "Biến câu sai thành bài học với AI"}
            </Link>
          </div>

          <div className="text-sm text-slate-700 dark:text-slate-200">
            <span className="font-semibold text-electric-600 dark:text-electric-400">Lời giải chi tiết:</span>
            <MathText text={question.solution} className="mt-1" />
          </div>

          {question.commonError && (
            <div className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
              <span className="font-semibold">Lỗi sai thường gặp: </span>
              <MathText text={question.commonError} className="inline" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
