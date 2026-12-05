"use client";

export interface OcrProgress {
  progress: number; // 0..100
  status: string;
}

export interface OcrResult {
  text: string;
  confidence: number;
}

function translateStatus(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("loading tesseract")) return "Đang khởi tạo bộ nhận diện OCR...";
  if (s.includes("loading language")) return "Đang tải gói ngôn ngữ Tiếng Việt & Toán...";
  if (s.includes("initializing")) return "Đang chuẩn bị bộ đọc ảnh...";
  if (s.includes("recognizing")) return "Đang đọc chữ và biểu thức từ ảnh...";
  return "Đang xử lý hình ảnh...";
}

function cleanRecognizedMathText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[—–−]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[×·]/g, "*")
    .replace(/[÷]/g, "/")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/**
 * Đọc chữ và đề bài Toán từ hình ảnh hoàn toàn trên trình duyệt bằng Tesseract.js (không cần API Key).
 * Tải động (dynamic import) để không ảnh hưởng tốc độ tải trang ban đầu.
 */
export async function recognizeTextFromImage(
  imageDataUrl: string,
  onProgress?: (info: OcrProgress) => void
): Promise<OcrResult> {
  const { createWorker } = await import("tesseract.js");

  const worker = await createWorker(["vie", "eng"], undefined, {
    logger: (msg) => {
      if (!onProgress) return;
      const pct = Math.max(0, Math.min(100, Math.round((msg.progress ?? 0) * 100)));
      onProgress({
        progress: pct,
        status: translateStatus(msg.status ?? ""),
      });
    },
  });

  try {
    const res = await worker.recognize(imageDataUrl);
    const cleaned = cleanRecognizedMathText(res.data.text ?? "");
    return {
      text: cleaned,
      confidence: Math.round(res.data.confidence ?? 0),
    };
  } finally {
    await worker.terminate();
  }
}
