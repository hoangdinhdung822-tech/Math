import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { buildUserInstruction, MATH_TUTOR_SYSTEM_PROMPT } from "@/lib/ai/systemPrompt";
import { checkRateLimit } from "@/lib/ai/rateLimit";
import { buildLocalTutorReply } from "@/lib/ai/localFallback";
import { callGemini } from "@/lib/ai/geminiClient";

const RequestSchema = z.object({
  prompt: z.string().max(4000).default(""),
  hintLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).default(2),
  action: z.enum(["solve", "similar", "alternative", "verify", "explain-error"]).default("solve"),
  imageBase64: z.string().max(7_000_000).optional(),
  imageMimeType: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`tutor:${ip}`, 20, 60_000);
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
    return NextResponse.json({ error: "Dữ liệu đầu vào không hợp lệ.", details: parsed.error.flatten() }, { status: 400 });
  }

  const { prompt, hintLevel, action, imageBase64, imageMimeType } = parsed.data;
  if (!prompt.trim() && !imageBase64) {
    return NextResponse.json({ error: "Vui lòng nhập câu hỏi hoặc tải ảnh đề bài." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    const reply = buildLocalTutorReply(prompt, hintLevel, action, Boolean(imageBase64));
    return NextResponse.json({ reply, mode: "local" });
  }

  try {
    const userText = buildUserInstruction(
      action,
      hintLevel,
      prompt.trim() || "Hãy đọc đề bài trong hình ảnh đính kèm và hỗ trợ theo đúng cấp độ gợi ý đã chọn."
    );

    const parts: Record<string, unknown>[] = [{ text: userText }];
    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }

    const result = await callGemini({
      apiKey,
      model,
      systemPrompt: MATH_TUTOR_SYSTEM_PROMPT,
      parts,
      temperature: 0.25,
      maxOutputTokens: 2048,
    });

    if (!result.ok) {
      const msg =
        result.status === 429
          ? "Máy chủ AI đang quá tải hoặc hết hạn mức miễn phí tạm thời. Vui lòng thử lại sau ít phút."
          : result.status === 401 || result.status === 403
            ? "GEMINI_API_KEY không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại trong file .env.local."
            : "Không thể kết nối máy chủ AI lúc này. Vui lòng kiểm tra GEMINI_API_KEY hoặc thử lại sau.";
      return NextResponse.json({ error: msg }, { status: 502 });
    }

    const reply =
      result.text || "AI chưa trả về nội dung. Vui lòng diễn đạt lại câu hỏi rõ ràng hơn.";

    return NextResponse.json({ reply, mode: "gemini" });
  } catch (err) {
    console.error("AI Tutor route exception:", err);
    return NextResponse.json({ error: "Đã xảy ra lỗi kết nối khi gọi AI Gia sư." }, { status: 500 });
  }
}
