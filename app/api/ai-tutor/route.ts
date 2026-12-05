import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import { runOfflineTutor } from "@/lib/ai/tutorEngine";

export const dynamic = "force-dynamic";

const RequestSchema = z.object({
  prompt: z.string().max(4000).default(""),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).default(2),
  action: z.enum(["solve", "similar", "alternative", "verify", "explain-error"]).default("solve"),
  imageBase64: z.string().max(7_000_000).optional(),
  imageMimeType: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`tutor:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Bạn gửi yêu cầu quá nhanh. Vui lòng thử lại sau ${rl.retryAfterSec} giây.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu đầu vào không hợp lệ.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { prompt, hintLevel, action, imageBase64 } = parsed.data;
  if (!prompt.trim() && !imageBase64) {
    return NextResponse.json({ error: "Vui lòng nhập câu hỏi hoặc đề bài Toán 12." }, { status: 400 });
  }

  try {
    const result = await runOfflineTutor({
      prompt,
      hintLevel,
      action,
      hasImage: Boolean(imageBase64),
    });

    return NextResponse.json({
      reply: result.reply,
      mode: result.mode,
      sourceLabel: result.sourceLabel,
    });
  } catch (err) {
    console.error("Offline Tutor error:", err);
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi xử lý bài toán cục bộ. Vui lòng thử diễn đạt lại đề bài." },
      { status: 500 }
    );
  }
}
