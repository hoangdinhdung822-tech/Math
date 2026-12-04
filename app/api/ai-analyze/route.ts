import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import { callGemini } from "@/lib/ai/geminiClient";

const AnalyzeSchema = z.object({
  totalQuestions: z.number().int().min(0),
  accuracyPct: z.number().nullable(),
  avgTimeSec: z.number().nullable(),
  topicStats: z.array(
    z.object({
      name: z.string(),
      attempted: z.number(),
      accuracy: z.number(),
      avgTimeSec: z.number(),
    })
  ),
  frequentErrors: z.array(
    z.object({
      kind: z.string(),
      misses: z.number(),
      errorRate: z.number(),
    })
  ),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`analyze:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Vui lòng chờ một lát trước khi phân tích lại." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = AnalyzeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu thống kê không hợp lệ." }, { status: 400 });
  }

  const stats = parsed.data;
  if (stats.totalQuestions === 0) {
    return NextResponse.json({
      analysis: "Chưa có dữ liệu làm bài thực tế để phân tích. Hãy hoàn thành ít nhất 1 bài luyện tập hoặc thi thử trước.",
      mode: "local",
    });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    const weakest = [...stats.topicStats].filter((t) => t.attempted > 0).sort((a, b) => a.accuracy - b.accuracy)[0];
    const strongest = [...stats.topicStats].filter((t) => t.attempted > 0).sort((a, b) => b.accuracy - a.accuracy)[0];
    const localText =
      `> **Phân tích từ dữ liệu thực tế (chế độ cục bộ — thêm \`GEMINI_API_KEY\` để dùng phân tích chuyên sâu bằng Gemini AI):**\n\n` +
      `- **Tổng số câu đã làm:** ${stats.totalQuestions} câu | **Độ chính xác chung:** ${stats.accuracyPct ?? 0}% | **Thời gian TB:** ${stats.avgTimeSec ?? 0} giây/câu.\n` +
      (strongest ? `- **Điểm mạnh hiện tại:** ${strongest.name} (${strongest.accuracy}% trên ${strongest.attempted} câu).\n` : "") +
      (weakest ? `- **Chuyên đề cần ưu tiên:** ${weakest.name} (${weakest.accuracy}% trên ${weakest.attempted} câu).\n` : "") +
      (stats.frequentErrors.length > 0
        ? `- **Dạng bài hay nhầm:** ${stats.frequentErrors.slice(0, 3).map((e) => `${e.kind} (sai ${e.misses} lần)`).join(", ")}.\n`
        : "") +
      `\n**Lộ trình 7 ngày đề xuất:**\n` +
      `1. **Ngày 1–2:** Đọc lại tóm tắt lý thuyết & lỗi sai thường gặp của ${weakest?.name ?? "chuyên đề còn yếu"}.\n` +
      `2. **Ngày 3–4:** Luyện 10 câu Nhận biết & Thông hiểu, dùng AI Gia sư ở Cấp độ 1–2 cho câu chưa chắc.\n` +
      `3. **Ngày 5–6:** Tăng tốc với dạng Đúng/Sai và Trả lời ngắn.\n` +
      `4. **Ngày 7:** Làm 1 đề thi thử 90 phút để đo mức độ tiến bộ.`;
    return NextResponse.json({ analysis: localText, mode: "local" });
  }

  try {
    const prompt = `Bạn là cố vấn học tập Toán 12 THPT Việt Nam. Dựa CHỈ trên dữ liệu làm bài thực tế dưới đây (TUYỆT ĐỐI KHÔNG dự đoán điểm thi tốt nghiệp thiếu căn cứ, KHÔNG bịa thêm số liệu), hãy viết nhận xét ngắn gọn, sâu sắc và đề xuất lộ trình ôn tập 7 ngày cụ thể bằng tiếng Việt:

Dữ liệu thực tế:
${JSON.stringify(stats, null, 2)}`;

    const result = await callGemini({
      apiKey,
      model,
      parts: [{ text: prompt }],
      temperature: 0.3,
      maxOutputTokens: 1200,
    });

    if (!result.ok) {
      return NextResponse.json({ error: "Không thể gọi Gemini API lúc này." }, { status: 502 });
    }
    const analysis = result.text || "Không có nội dung phân tích.";
    return NextResponse.json({ analysis, mode: "gemini" });
  } catch {
    return NextResponse.json({ error: "Lỗi kết nối máy chủ AI." }, { status: 500 });
  }
}
