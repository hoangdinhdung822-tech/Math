import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rateLimit";

export const dynamic = "force-dynamic";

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
  const rl = checkRateLimit(`analyze:${ip}`, 20, 60_000);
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
      analysis:
        "Chưa có dữ liệu làm bài thực tế để phân tích. Hãy hoàn thành ít nhất 1 bài luyện tập hoặc thi thử trước.",
      mode: "local",
    });
  }

  const attemptedTopics = stats.topicStats.filter((t) => t.attempted > 0);
  const weakest = [...attemptedTopics].sort((a, b) => a.accuracy - b.accuracy)[0];
  const strongest = [...attemptedTopics].sort((a, b) => b.accuracy - a.accuracy)[0];
  const slowest = [...attemptedTopics].sort((a, b) => b.avgTimeSec - a.avgTimeSec)[0];

  const accuracy = stats.accuracyPct ?? 0;
  const levelComment =
    accuracy >= 85
      ? "Nền tảng rất vững — bạn đã sẵn sàng đẩy mạnh các câu Vận dụng và Vận dụng cao (mục tiêu 9+)."
      : accuracy >= 65
        ? "Mức độ khá tốt — chỉ cần vá lại các dạng bài hay nhầm và tăng tốc xử lý trắc nghiệm/Đúng–Sai."
        : "Cần củng cố lại kiến thức nền tảng và công thức cốt lõi trước khi tăng tốc làm đề tổng hợp.";

  const speedComment =
    stats.avgTimeSec !== null
      ? stats.avgTimeSec <= 90
        ? `Tốc độ làm bài tốt (${stats.avgTimeSec}s/câu), đảm bảo dư thời gian rà soát trong đề 90 phút.`
        : `Tốc độ trung bình hiện tại (${stats.avgTimeSec}s/câu) hơi chậm ở một số câu — nên luyện thêm đề Tốc độ 45 phút.`
      : "";

  const analysis =
    `### Báo cáo phân tích năng lực (100% từ dữ liệu thực tế)\n\n` +
    `- **Tổng quan:** Đã giải **${stats.totalQuestions} câu** | Độ chính xác chung: **${accuracy}%**` +
    (stats.avgTimeSec !== null ? ` | Thời gian TB: **${stats.avgTimeSec} giây/câu**.` : ".") +
    `\n- **Đánh giá trình độ:** ${levelComment}\n` +
    (speedComment ? `- **Đánh giá tốc độ:** ${speedComment}\n` : "") +
    (strongest ? `- **Điểm mạnh nổi bật:** **${strongest.name}** (${strongest.accuracy}% trên ${strongest.attempted} câu).\n` : "") +
    (weakest && weakest.name !== strongest?.name
      ? `- **Chuyên đề cần ưu tiên cải thiện:** **${weakest.name}** (${weakest.accuracy}% trên ${weakest.attempted} câu).\n`
      : "") +
    (slowest && slowest.avgTimeSec > 90
      ? `- **Chuyên đề tốn thời gian nhất:** **${slowest.name}** (${slowest.avgTimeSec}s/câu).\n`
      : "") +
    (stats.frequentErrors.length > 0
      ? `- **Dạng bài thường mắc lỗi:** ${stats.frequentErrors
          .slice(0, 3)
          .map((e) => `**${e.kind}** (sai ${e.misses} lần — ${e.errorRate}%)`)
          .join(", ")}.\n`
      : "") +
    `\n### Lộ trình ôn tập 7 ngày đề xuất\n` +
    `1. **Ngày 1–2 (Củng cố nền tảng):** Đọc lại tóm tắt lý thuyết, công thức & lỗi thường gặp của chuyên đề **${weakest?.name ?? "cần ôn"}** trong *Thư viện Toán 12*.\n` +
    `2. **Ngày 3–4 (Luyện đúng trọng tâm):** Làm 10–15 câu mức Nhận biết & Thông hiểu trong *Luyện tập thông minh*; dùng *AI Math Tutor* ở Cấp độ 1–2 khi gặp câu vướng.\n` +
    `3. **Ngày 5–6 (Rèn dạng Đúng/Sai & Trả lời ngắn):** Thử sức bộ đề *Chống sai ngu 8+* hoặc *Chuyên sâu* trong *Phòng thi thử*.\n` +
    `4. **Ngày 7 (Kiểm tra tổng lực):** Hoàn thành 1 đề chuẩn 22 câu – 90 phút để đo mức tiến bộ thực tế.`;

  return NextResponse.json({ analysis, mode: "local" });
}
