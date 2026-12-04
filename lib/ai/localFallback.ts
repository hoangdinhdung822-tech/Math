import { LESSONS } from "../data/lessons";
import { FORMULAS } from "../data/formulas";
import { QUESTIONS } from "../data/questions";
import type { HintLevel, TutorAction } from "./systemPrompt";

const TOPIC_KEYWORDS: { topic: string; keys: string[] }[] = [
  { topic: "ks-ham", keys: ["đạo hàm", "đồng biến", "nghịch biến", "cực trị", "cực đại", "cực tiểu", "tiệm cận", "gtln", "gtnn", "lớn nhất", "nhỏ nhất", "đồ thị", "khảo sát", "bậc ba"] },
  { topic: "oxyz-vecto", keys: ["vectơ", "tọa độ", "tích vô hướng", "trung điểm", "trọng tâm", "độ dài", "góc giữa"] },
  { topic: "so-dac-trung", keys: ["ghép nhóm", "tứ phân vị", "phương sai", "độ lệch chuẩn", "khoảng biến thiên", "trung bình", "mẫu số liệu"] },
  { topic: "nguyen-ham-tp", keys: ["nguyên hàm", "tích phân", "diện tích", "thể tích", "tròn xoay", "từng phần", "quãng đường", "int"] },
  { topic: "oxyz-pt", keys: ["mặt phẳng", "đường thẳng", "mặt cầu", "pháp tuyến", "chỉ phương", "khoảng cách", "tiếp xúc", "giao điểm"] },
  { topic: "xs-dk", keys: ["xác suất", "điều kiện", "bayes", "toàn phần", "biến cố", "độc lập", "không hoàn lại"] },
];

export function buildLocalTutorReply(prompt: string, hintLevel: HintLevel, action: TutorAction, hasImage: boolean): string {
  const lower = prompt.toLowerCase();

  // Tìm xem có khớp câu hỏi nào trong ngân hàng câu hỏi không
  const matchedQ = QUESTIONS.find(
    (q) =>
      lower.includes(q.id.toLowerCase()) ||
      (prompt.length > 15 && q.text.toLowerCase().includes(lower.slice(0, Math.min(28, lower.length))))
  );

  // Nhận diện chuyên đề gần nhất
  let bestTopic = "ks-ham";
  let bestScore = 0;
  for (const item of TOPIC_KEYWORDS) {
    const score = item.keys.reduce((s, k) => s + (lower.includes(k) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      bestTopic = item.topic;
    }
  }

  const lesson = LESSONS.find((l) => l.topic === (matchedQ?.topic ?? bestTopic)) ?? LESSONS[0];
  const formulas = FORMULAS.filter((f) => f.topic === lesson.topic).slice(0, 3);

  const notice = hasImage
    ? `> **Lưu ý chế độ ngoại tuyến (chưa cấu hình \`GEMINI_API_KEY\`):** Tính năng nhận diện ảnh đề bài cần kết nối Gemini API phía server. Hãy thêm \`GEMINI_API_KEY\` vào file \`.env.local\` để kích hoạt AI đầy đủ.\n\n`
    : `> **Chế độ trợ lý cục bộ (chưa cấu hình \`GEMINI_API_KEY\`):** Phản hồi dưới đây được tổng hợp từ thư viện kiến thức Toán 12 đã kiểm định. Thêm \`GEMINI_API_KEY\` vào \`.env.local\` để bật giải toán tự do và phân tích ảnh bằng Gemini AI.\n\n`;

  if (action === "similar") {
    const samples = QUESTIONS.filter((q) => q.topic === lesson.topic).slice(0, 2);
    return (
      notice +
      `### Bài tập tương tự — Chuyên đề ${lesson.title}\n\n` +
      samples
        .map((q, idx) => `**Bài ${idx + 1} (${q.level}):** ${q.text}\n- *Gợi ý lời giải:* ${q.solution}`)
        .join("\n\n")
    );
  }

  if (matchedQ) {
    if (hintLevel === 1) {
      return (
        notice +
        `### Cấp độ 1 — Gợi ý kiến thức (${lesson.title})\n` +
        `- **Dạng toán:** ${matchedQ.kind}\n` +
        `- **Công thức liên quan:**\n` +
        formulas.map((f) => `  - **${f.name}:** $$${f.latex}$$`).join("\n") +
        `\n\nHãy thử xác định dữ kiện đề cho rồi nâng lên **Cấp độ 2** nếu cần gợi ý hướng giải nhé!`
      );
    }
    if (hintLevel === 2) {
      const t = lesson.types[0];
      return (
        notice +
        `### Cấp độ 2 — Hướng giải (${matchedQ.kind})\n` +
        t.method.map((m, i) => `${i + 1}. ${m}`).join("\n") +
        (matchedQ.commonError ? `\n\n**Lưu ý tránh sai:** ${matchedQ.commonError}` : "")
      );
    }
    if (hintLevel === 3) {
      return (
        notice +
        `### Cấp độ 3 — Hướng dẫn từng bước\n` +
        `1. Xác định rõ yêu cầu bài toán thuộc dạng **${matchedQ.kind}**.\n` +
        `2. Áp dụng công thức trọng tâm của chuyên đề **${lesson.title}**.\n` +
        `3. Thực hiện phép tính cẩn thận và đối chiếu điều kiện xác định.\n` +
        (matchedQ.commonError ? `4. Kiểm tra bẫy thường gặp: ${matchedQ.commonError}\n` : "") +
        `\nChuyển sang **Cấp độ 4** để xem lời giải hoàn chỉnh và kiểm chứng kết quả.`
      );
    }
    return (
      notice +
      `### Cấp độ 4 — Lời giải hoàn chỉnh (${matchedQ.id})\n` +
      `- **Chuyên đề:** ${lesson.title} — *${matchedQ.kind}*\n` +
      `- **Lời giải:** ${matchedQ.solution}\n` +
      (matchedQ.commonError ? `- **Lỗi sai thường gặp:** ${matchedQ.commonError}\n` : "") +
      `- **Kiểm tra lại kết quả:** Đáp án đã được kiểm định trong ngân hàng chuẩn MATHVERSE AI.`
    );
  }

  return (
    notice +
    `### Phân tích theo chuyên đề: ${lesson.title}\n` +
    `**Cấp độ gợi ý đang chọn:** Cấp độ ${hintLevel}\n\n` +
    `**Kiến thức & công thức trọng tâm:**\n` +
    formulas.map((f) => `- **${f.name}:** $${f.latex}$ *(Điều kiện: ${f.condition})*`).join("\n") +
    `\n\n**Phương pháp chung:**\n` +
    lesson.types[0].method.map((m, i) => `${i + 1}. ${m}`).join("\n") +
    `\n\n**Lỗi sai cần tránh:**\n` +
    lesson.mistakes.slice(0, 2).map((m) => `- ${m}`).join("\n")
  );
}
