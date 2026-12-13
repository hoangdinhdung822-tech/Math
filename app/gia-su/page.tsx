"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanText,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { MathText } from "@/components/MathText";
import { TypingDots } from "@/components/Motion";
import type { HintLevel, TutorAction } from "@/lib/ai/systemPrompt";
import { recognizeTextFromImage } from "@/lib/ai/imageOcr";

const HINT_LEVELS: { level: HintLevel; title: string; desc: string }[] = [
  { level: 1, title: "Cấp độ 1", desc: "Gợi ý kiến thức & công thức" },
  { level: 2, title: "Cấp độ 2", desc: "Gợi ý hướng giải" },
  { level: 3, title: "Cấp độ 3", desc: "Hướng dẫn từng bước" },
  { level: 4, title: "Cấp độ 4", desc: "Lời giải hoàn chỉnh & kiểm chứng" },
];

const SAMPLE_PROMPTS = [
  "Tìm giá trị lớn nhất của hàm số $y = x^3 - 3x + 1$ trên đoạn $[0;2]$.",
  "Tính tích phân $\\int_0^1 (2x+1)dx$ và giải thích ý nghĩa.",
  "Viết phương trình mặt phẳng đi qua $A(1;2;3)$ và có VTPT $\\vec n = (1;-2;1)$.",
  "Một nhà máy có máy A làm 60% sản phẩm (lỗi 2%), máy B làm 40% (lỗi 5%). Tính xác suất sản phẩm lỗi do máy A làm.",
];

function TutorContent() {
  const searchParams = useSearchParams();
  const { data, pushAiMessage, clearAiHistory } = useStore();

  const [prompt, setPrompt] = useState("");
  const [hintLevel, setHintLevel] = useState<HintLevel>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [imageMime, setImageMime] = useState<string | undefined>();
  const [imagePreview, setImagePreview] = useState<string | undefined>();
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const runOcrOnImage = async (dataUrl: string) => {
    setOcrLoading(true);
    setOcrProgress(5);
    setOcrStatus("Đang khởi tạo bộ đọc ảnh ngoại tuyến...");
    setOcrConfidence(null);
    setError(null);
    try {
      const res = await recognizeTextFromImage(dataUrl, (info) => {
        setOcrProgress(info.progress);
        setOcrStatus(info.status);
      });
      setOcrConfidence(res.confidence);
      if (res.text) {
        setPrompt((prev) => (prev.trim() ? `${prev.trim()}\n${res.text}` : res.text));
      } else {
        setError("Không đọc được chữ rõ ràng từ ảnh. Hãy thử ảnh nét hơn hoặc gõ trực tiếp đề bài.");
      }
    } catch {
      setError("Không thể đọc ảnh lúc này. Bạn có thể nhập trực tiếp đề bài vào ô bên dưới.");
    } finally {
      setOcrLoading(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setPrompt(q);
  }, [searchParams]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP).");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Ảnh tối đa 4MB để đảm bảo tốc độ xử lý.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      const base64 = result.split(",")[1];
      setImagePreview(result);
      setImageBase64(base64);
      setImageMime(file.type);
      setError(null);
      void runOcrOnImage(result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const sendRequest = async (action: TutorAction = "solve", customPrompt?: string) => {
    const text = (customPrompt ?? prompt).trim();
    if (!text && !imageBase64) {
      setError("Vui lòng nhập đề bài hoặc tải ảnh đề bài lên.");
      return;
    }
    setError(null);
    setLoading(true);

    const actionLabels: Record<TutorAction, string> = {
      solve: `Cấp độ ${hintLevel}`,
      similar: "Tạo bài tập tương tự",
      alternative: "Cách giải khác",
      verify: "Kiểm tra lại kết quả",
      "explain-error": "Phân tích lỗi sai thành bài học",
    };

    pushAiMessage({
      role: "user",
      text: `[${actionLabels[action]}] ${text || "(Đề bài từ hình ảnh đính kèm)"}`,
      imagePreview,
      hintLevel,
    });

    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: text,
          hintLevel,
          action,
          imageBase64,
          imageMimeType: imageMime,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể nhận phản hồi từ AI.");
      } else {
        pushAiMessage({
          role: "assistant",
          text: json.reply,
          hintLevel,
          mode: json.mode,
        });
        if (!customPrompt) {
          setPrompt("");
          setImageBase64(undefined);
          setImageMime(undefined);
          setImagePreview(undefined);
        }
      }
    } catch {
      setError("Mất kết nối đến máy chủ. Vui lòng kiểm tra internet và thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const lastUserPrompt = [...data.aiHistory]
    .reverse()
    .find((m) => m.role === "user")
    ?.text.replace(/^(?:\[[^\]]+\]\s*)+/, "");

  return (
    <div className="space-y-5 animate-fadeUp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Bot className="h-6 w-6 text-electric" />
            AI Math Tutor — Gia sư Toán 12
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Hướng dẫn tư duy theo 4 cấp độ gợi ý thông minh, giải thích bản chất và tự kiểm chứng kết quả.
          </p>
        </div>
        {data.aiHistory.length > 0 && (
          <button type="button" onClick={clearAiHistory} className="btn-secondary text-xs">
            <Trash2 className="h-3.5 w-3.5" />
            Xóa hội thoại
          </button>
        )}
      </div>

      {/* 4-LEVEL SMART HINT BAR */}
      <div className="glass-card p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-electric">
          <Sparkles className="h-3.5 w-3.5" />
          Chế độ Gợi ý thông minh (Không làm bài thay)
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {HINT_LEVELS.map((h) => (
            <button
              key={h.level}
              type="button"
              onClick={() => setHintLevel(h.level)}
              className={`rounded-xl border p-3 text-left transition ${
                hintLevel === h.level
                  ? "border-electric bg-electric/15 ring-2 ring-electric/30"
                  : "border-slate-200 bg-white/70 hover:border-electric/40 dark:border-white/10 dark:bg-navy-950/60"
              }`}
            >
              <div className="text-xs font-extrabold text-electric-600 dark:text-electric-400">{h.title}</div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{h.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* CHAT HISTORY */}
      <div className="glass-card flex min-h-[380px] flex-col p-4 sm:p-6">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {data.aiHistory.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-tech text-white shadow-lg">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="text-base font-bold">Nhập câu hỏi Toán 12 hoặc tải ảnh đề bài</h2>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Chọn Cấp độ 1 hoặc 2 trước để tự rèn tư duy giải toán. Bạn cũng có thể bấm một câu mẫu bên dưới:
              </p>
              <div className="mx-auto mt-4 grid max-w-2xl gap-2 sm:grid-cols-2">
                {SAMPLE_PROMPTS.map((sp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPrompt(sp)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs hover:border-electric dark:border-white/10 dark:bg-navy-950/60"
                  >
                    <MathText text={sp} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            data.aiHistory.map((m) => (
              <div
                key={m.id}
                className={`animate-fadeUp flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl p-4 text-sm sm:max-w-[82%] ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-electric to-tech text-white"
                      : "border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-950/80"
                  }`}
                >
                  {m.role === "assistant" && (
                    <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-electric-600 dark:text-electric-400">
                      <Bot className="h-3.5 w-3.5" />
                      <span>MATHVERSE AI</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-navy-800 dark:text-slate-300">
                        {m.mode === "solver"
                          ? "Bộ máy giải Toán (Math.js + Nerdamer)"
                          : m.mode === "knowledge"
                            ? "Ngân hàng kiến thức Toán 12"
                            : m.mode === "webllm"
                              ? "AI cục bộ (WebLLM)"
                              : "Trợ lý Toán 12 ngoại tuyến"}
                      </span>
                    </div>
                  )}
                  {m.imagePreview && (
                    <img
                      src={m.imagePreview}
                      alt="Đề bài tải lên"
                      className="mb-2 max-h-48 rounded-xl border border-white/20 object-contain"
                    />
                  )}
                  <MathText text={m.text} />
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="animate-fadeUp pt-1">
              <TypingDots label="Trợ lý Toán 12 đang phân tích đề bài và kiểm chứng lời giải..." />
            </div>
          )}
        </div>

        {/* FOLLOW-UP ACTIONS */}
        {lastUserPrompt && !loading && (
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
            <button
              type="button"
              onClick={() => sendRequest("similar", lastUserPrompt)}
              className="btn-secondary !py-1.5 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Tạo bài tập tương tự
            </button>
            <button
              type="button"
              onClick={() => sendRequest("alternative", lastUserPrompt)}
              className="btn-secondary !py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Cách giải khác
            </button>
            <button
              type="button"
              onClick={() => sendRequest("verify", lastUserPrompt)}
              className="btn-secondary !py-1.5 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Kiểm tra lại kết quả
            </button>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mt-3 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* IMAGE PREVIEW + OFFLINE OCR STATUS */}
        {imagePreview && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-electric/30 bg-electric/5 p-3">
            <img src={imagePreview} alt="Xem trước" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1 space-y-1">
              {ocrLoading ? (
                <>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-electric">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{ocrStatus} ({ocrProgress}%)</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-electric to-tech transition-all duration-200"
                      style={{ width: `${ocrProgress}%` }}
                    />
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-700 dark:text-slate-200">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <ScanText className="h-3.5 w-3.5" />
                    Đã đọc chữ từ ảnh bằng OCR ngoại tuyến
                    {ocrConfidence !== null ? ` (độ tin cậy ${ocrConfidence}%)` : ""}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Kiểm tra lại công thức/số liệu trong ô nhập bên dưới (nếu cần) rồi bấm <strong>Gửi</strong> để giải.
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1">
              {!ocrLoading && (
                <button
                  type="button"
                  onClick={() => void runOcrOnImage(imagePreview)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold hover:border-electric dark:border-white/10 dark:bg-navy-900"
                  title="Đọc lại chữ từ ảnh"
                >
                  Đọc lại
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setImageBase64(undefined);
                  setImageMime(undefined);
                  setImagePreview(undefined);
                  setOcrConfidence(null);
                  setOcrProgress(0);
                }}
                className="rounded-lg p-1 hover:bg-slate-200 dark:hover:bg-navy-800"
                title="Xóa ảnh"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* INPUT FORM */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const mode = (searchParams.get("mode") as TutorAction) || "solve";
            sendRequest(mode);
          }}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary shrink-0"
            title="Tải ảnh đề bài"
          >
            <ImagePlus className="h-4 w-4" />
            <span className="sm:hidden">Tải ảnh đề bài</span>
          </button>
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Nhập bài toán Toán 12 của bạn (hỗ trợ LaTeX dạng $x^2+1$)..."
            className="flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-electric dark:border-white/10 dark:bg-navy-950"
          />
          <button type="submit" disabled={loading || ocrLoading} className="btn-primary shrink-0">
            <Send className="h-4 w-4" />
            Gửi (Cấp {hintLevel})
          </button>
        </form>
      </div>
    </div>
  );
}

export default function TutorPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Đang khởi tạo AI Math Tutor...</div>}>
      <TutorContent />
    </Suspense>
  );
}
