import type { HintLevel, TutorAction } from "./systemPrompt";
import { solveMathProblem, type MathSolution } from "./mathSolver";
import {
  getSimilarQuestions,
  searchKnowledge,
  topicDisplayName,
  type KnowledgeEntry,
} from "./knowledgeSearch";
import type { Question, TopicId } from "../types";

export type EngineMode = "solver" | "knowledge" | "local" | "webllm";

export interface TutorRequest {
  prompt: string;
  hintLevel: HintLevel;
  action: TutorAction;
  hasImage?: boolean;
}

export interface TutorResponse {
  reply: string;
  mode: EngineMode;
  sourceLabel: string;
}

/**
 * Kiến trúc Provider mở rộng để tích hợp mô hình AI cục bộ (WebLLM / WebGPU) trong tương lai
 * mà không cần thay đổi giao diện hay API route hiện tại.
 */
export interface LocalAIProvider {
  id: EngineMode;
  name: string;
  isReady(): boolean;
  respond(req: TutorRequest): Promise<TutorResponse | null>;
}

function formatMathSolution(sol: MathSolution, hintLevel: HintLevel, action: TutorAction): string {
  const topicName = topicDisplayName(sol.topic);

  if (action === "alternative") {
    return (
      `### Cách giải khác — ${sol.title}\n\n` +
      `- **Chuyên đề:** ${topicName}\n` +
      `- **Hướng tiếp cận thay thế:** ${sol.alternativeHint ?? "Kiểm tra bằng cách biến đổi tương đương, vẽ phác bảng biến thiên hoặc thử giá trị đặc biệt để loại trừ phương án trắc nghiệm."}\n` +
      `- **Kết quả đối chiếu:** ${sol.finalAnswer}\n` +
      `- **Kiểm chứng:** ${sol.verification}`
    );
  }

  if (action === "verify") {
    return (
      `### Kiểm tra & kiểm chứng kết quả — ${sol.title}\n\n` +
      `1. **Đáp án chuẩn tính bằng bộ máy đại số:** ${sol.finalAnswer}\n` +
      `2. **Bước kiểm chứng:** ${sol.verification}\n` +
      `3. **Các điểm dễ sai cần rà soát:**\n` +
      `   - Kiểm tra tập xác định và dấu của từng hệ số khi chuyển vế.\n` +
      `   - Đối chiếu lại cận tích phân, đầu mút đoạn hoặc điều kiện nghiệm.`
    );
  }

  if (action === "explain-error") {
    return (
      `### Phân tích bài toán thành bài học — ${sol.title}\n\n` +
      `1. **Công thức cốt lõi cần nhớ:**\n` +
      sol.formulaSummary.map((f) => `   - $$${f}$$`).join("\n") +
      `\n2. **Các bước giải đúng:**\n` +
      sol.steps.map((s, i) => `   ${i + 1}. ${s}`).join("\n") +
      `\n3. **Đáp án chuẩn:** ${sol.finalAnswer}\n` +
      `4. **Tự kiểm chứng:** ${sol.verification}`
    );
  }

  if (hintLevel === 1) {
    return (
      `### Cấp độ 1 — Gợi ý kiến thức & công thức (${topicName})\n\n` +
      `- **Dạng bài nhận diện:** ${sol.title}\n` +
      `- **Công thức cần sử dụng:**\n` +
      sol.formulaSummary.map((f) => `  - $$${f}$$`).join("\n") +
      `\n\nHãy thử tự áp dụng công thức trên vào đề bài. Nếu cần gợi ý hướng đi, hãy chuyển sang **Cấp độ 2**!`
    );
  }

  if (hintLevel === 2) {
    return (
      `### Cấp độ 2 — Gợi ý hướng giải (${sol.title})\n\n` +
      sol.strategy.map((s, i) => `${i + 1}. ${s}`).join("\n") +
      `\n\n*Thử thực hiện bước đầu tiên rồi chọn **Cấp độ 3** nếu bạn muốn xem hướng dẫn chi tiết từng bước.*`
    );
  }

  if (hintLevel === 3) {
    const partialSteps = sol.steps.length > 1 ? sol.steps.slice(0, -1) : sol.steps;
    return (
      `### Cấp độ 3 — Hướng dẫn từng bước (${sol.title})\n\n` +
      partialSteps.map((s, i) => `${i + 1}. ${s}`).join("\n") +
      `\n\n**Bước cuối dành cho bạn:** Từ kết quả trung gian trên, hãy tự rút ra đáp số cuối cùng rồi chuyển sang **Cấp độ 4** để đối chiếu & kiểm chứng!`
    );
  }

  return (
    `### Cấp độ 4 — Lời giải hoàn chỉnh (${sol.title})\n\n` +
    `**1. Kiến thức & công thức sử dụng:**\n` +
    sol.formulaSummary.map((f) => `- $$${f}$$`).join("\n") +
    `\n\n**2. Lời giải chi tiết từng bước:**\n` +
    sol.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") +
    `\n\n**3. Đáp án cuối cùng:** ${sol.finalAnswer}\n\n` +
    `**4. Kiểm tra lại kết quả:** ${sol.verification}` +
    (sol.alternativeHint ? `\n\n**5. Mẹo giải nhanh / Cách khác:** ${sol.alternativeHint}` : "")
  );
}

function formatQuestionMatch(q: Question, hintLevel: HintLevel, action: TutorAction): string {
  const topicName = topicDisplayName(q.topic);

  if (action === "verify") {
    return (
      `### Kiểm tra lại kết quả (${q.id} — ${q.kind})\n\n` +
      `- **Lời giải kiểm định:** ${q.solution}\n` +
      (q.commonError ? `- **Bẫy thường gặp cần rà soát:** ${q.commonError}\n` : "") +
      `- **Trạng thái:** Đáp án đã được kiểm định toán học trong ngân hàng Toán 12 MathVerse.`
    );
  }

  if (action === "explain-error") {
    return (
      `### Phân tích lỗi sai — ${q.kind} (${topicName})\n\n` +
      (q.commonError ? `1. **Lỗi sai phổ biến:** ${q.commonError}\n` : "") +
      `2. **Lời giải chuẩn từng bước:** ${q.solution}\n` +
      `3. **Ghi nhớ:** Luôn kiểm tra lại điều kiện xác định và đơn vị/dấu trước khi chốt đáp án.`
    );
  }

  if (hintLevel === 1) {
    return (
      `### Cấp độ 1 — Gợi ý kiến thức (${topicName})\n\n` +
      `- **Dạng bài:** ${q.kind} *(Mức độ: ${q.level})*\n` +
      `- Hãy xem lại công thức trọng tâm của dạng **${q.kind}** trong *Kho công thức* và xác định rõ các dữ kiện đề bài cho.\n` +
      (q.commonError ? `- **Cảnh báo nhỏ:** ${q.commonError}` : "")
    );
  }

  if (hintLevel === 2) {
    return (
      `### Cấp độ 2 — Hướng giải (${q.kind})\n\n` +
      `1. Tóm tắt các dữ kiện đề cho và xác định ẩn/đại lượng cần tìm.\n` +
      `2. Áp dụng đúng công thức của chuyên đề **${topicName}**.\n` +
      (q.commonError ? `3. **Lưu ý tránh bẫy:** ${q.commonError}\n` : "") +
      `\nChọn **Cấp độ 3** hoặc **Cấp độ 4** nếu bạn muốn xem lời giải chi tiết.`
    );
  }

  if (hintLevel === 3) {
    return (
      `### Cấp độ 3 — Hướng dẫn từng bước (${q.id})\n\n` +
      `- **Phân tích:** Bài toán thuộc dạng **${q.kind}** (${topicName}).\n` +
      `- **Gợi ý chi tiết:** Hãy viết biểu thức trung gian theo công thức chuẩn rồi rút gọn cẩn thận.\n` +
      (q.commonError ? `- **Kiểm tra bẫy:** ${q.commonError}\n` : "") +
      `\nChuyển sang **Cấp độ 4** để xem trọn vẹn lời giải đã kiểm định.`
    );
  }

  return (
    `### Cấp độ 4 — Lời giải hoàn chỉnh (${q.id} — ${q.kind})\n\n` +
    `- **Chuyên đề:** ${topicName} *(Mức độ: ${q.level})*\n` +
    `- **Lời giải:** ${q.solution}\n` +
    (q.commonError ? `- **Lỗi sai thường gặp:** ${q.commonError}\n` : "") +
    `- **Kiểm chứng:** Đã kiểm định chính xác trong ngân hàng Toán 12.`
  );
}

function formatKnowledgeEntry(entry: KnowledgeEntry, hintLevel: HintLevel, action: TutorAction): string {
  const topicName = topicDisplayName(entry.chapter);

  if (action === "alternative" && entry.alternativeMethod) {
    return (
      `### Cách giải khác — ${entry.title}\n\n` +
      `- **Phương pháp thay thế / giải nhanh:** ${entry.alternativeMethod}\n` +
      `- **Ví dụ áp dụng:** ${entry.example.problem}\n` +
      `- **Đáp số:** ${entry.example.answer}`
    );
  }

  if (hintLevel === 1) {
    return (
      `### Cấp độ 1 — Kiến thức & công thức: ${entry.title}\n\n` +
      `- **Chuyên đề:** ${topicName} — *${entry.problemType}*\n` +
      `- **Công thức trọng tâm:**\n` +
      entry.formulas.map((f) => `  - $$${f}$$`).join("\n") +
      `\n- **Lỗi sai cần tránh:** ${entry.commonError}`
    );
  }

  if (hintLevel === 2) {
    return (
      `### Cấp độ 2 — Phương pháp giải: ${entry.title}\n\n` +
      entry.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") +
      `\n\n**Lưu ý tránh sai:** ${entry.commonError}`
    );
  }

  return (
    `### ${entry.title} (${topicName})\n\n` +
    `**1. Công thức trọng tâm:**\n` +
    entry.formulas.map((f) => `- $$${f}$$`).join("\n") +
    `\n\n**2. Hướng dẫn từng bước:**\n` +
    entry.steps.map((s, i) => `${i + 1}. ${s}`).join("\n") +
    `\n\n**3. Ví dụ minh họa:**\n` +
    `- *Đề bài:* ${entry.example.problem}\n` +
    `- *Lời giải:* ${entry.example.solution}\n` +
    `- *Đáp số:* ${entry.example.answer}\n\n` +
    `**4. Lỗi sai thường gặp:** ${entry.commonError}` +
    (entry.alternativeMethod ? `\n\n**5. Mẹo giải nhanh:** ${entry.alternativeMethod}` : "")
  );
}

function formatSimilarResponse(topic: TopicId, excludeId?: string): string {
  const samples = getSimilarQuestions(topic, excludeId, 2);
  const name = topicDisplayName(topic);
  return (
    `### Bài tập tương tự — Chuyên đề ${name}\n\n` +
    samples
      .map(
        (q, i) =>
          `**Bài ${i + 1} (${q.id} • Mức độ ${q.level} — ${q.kind}):**\n${q.text}\n- *Hướng dẫn / Lời giải:* ${q.solution}`
      )
      .join("\n\n")
  );
}

/**
 * Bộ điều phối Trợ lý học tập ngoại tuyến (không dùng bất kỳ API AI trả phí nào):
 * 1. Nếu có ảnh mà không có văn bản -> thông báo rõ cách nhập đề bài.
 * 2. Thử bộ máy giải Toán ký hiệu (Math.js + Nerdamer) cho bài toán tính toán cụ thể.
 * 3. Tìm kiếm trong ngân hàng 111+ câu hỏi & cơ sở tri thức Toán 12 (JSON).
 * 4. Nếu không khớp rõ ràng -> thông báo trung thực thay vì bịa đáp án sai.
 */
export async function runOfflineTutor(
  req: TutorRequest,
  optionalProvider?: LocalAIProvider
): Promise<TutorResponse> {
  const prompt = req.prompt.trim();

  if (!prompt && req.hasImage) {
    return {
      mode: "local",
      sourceLabel: "Trợ lý ngoại tuyến",
      reply:
        `### Chế độ ngoại tuyến không dùng API trả phí\n\n` +
        `Hệ thống hiện hoạt động **100% cục bộ không cần API Key**, nên chưa tự động đọc chữ trực tiếp từ ảnh tải lên.\n\n` +
        `**Cách giải ngay lập tức:** Hãy gõ lại đề bài (hoặc công thức) vào ô nhập bên dưới — ví dụ:\n` +
        `- *"Tìm giá trị lớn nhất của hàm số $y = x^3 - 3x + 1$ trên đoạn $[0;2]$"*\n` +
        `- *"Tính tích phân $\\int_0^1 (2x+1)dx$"*\n` +
        `- *"Viết phương trình mặt phẳng qua $A(1;2;3)$ có VTPT $\\vec n=(1;-2;1)$"*`,
    };
  }

  // 1. Thử bộ máy giải Toán (Math.js + Nerdamer) trước cho các bài toán tính toán cụ thể
  const mathSol = solveMathProblem(prompt);
  const kbSearch = searchKnowledge(prompt);

  if (req.action === "similar") {
    const topic: TopicId = mathSol?.topic ?? kbSearch.detectedTopic ?? "ks-ham";
    return {
      mode: "knowledge",
      sourceLabel: "Ngân hàng kiến thức Toán 12",
      reply: formatSimilarResponse(topic, kbSearch.matchedQuestion?.question.id),
    };
  }

  // Nếu tìm thấy lời giải tính toán chính xác bằng bộ máy đại số
  if (mathSol) {
    return {
      mode: "solver",
      sourceLabel: "Bộ máy giải Toán (Math.js + Nerdamer)",
      reply: formatMathSolution(mathSol, req.hintLevel, req.action),
    };
  }

  // 2. Nếu khớp chính xác câu hỏi trong ngân hàng 111+ câu hỏi đã kiểm định
  if (kbSearch.matchedQuestion) {
    return {
      mode: "knowledge",
      sourceLabel: "Ngân hàng câu hỏi Toán 12",
      reply: formatQuestionMatch(kbSearch.matchedQuestion.question, req.hintLevel, req.action),
    };
  }

  // 3. Nếu khớp chủ đề trong ngân hàng kiến thức JSON
  if (kbSearch.matchedKnowledge) {
    return {
      mode: "knowledge",
      sourceLabel: "Ngân hàng kiến thức Toán 12",
      reply: formatKnowledgeEntry(kbSearch.matchedKnowledge.entry, req.hintLevel, req.action),
    };
  }

  // 4. Điểm mở rộng cho WebLLM cục bộ trong tương lai (nếu được kích hoạt)
  if (optionalProvider && optionalProvider.isReady()) {
    const webllmRes = await optionalProvider.respond(req);
    if (webllmRes) return webllmRes;
  }

  // 5. Không xử lý được -> thông báo rõ ràng, tuyệt đối không bịa đáp án
  return {
    mode: "local",
    sourceLabel: "Trợ lý ngoại tuyến",
    reply:
      `### Chưa thể giải tự động câu hỏi này\n\n` +
      `Để đảm bảo **độ chính xác tuyệt đối và không bịa đáp án**, bộ máy giải Toán ngoại tuyến hiện chưa nhận diện đủ dữ kiện từ câu hỏi vừa nhập.\n\n` +
      `**Bạn có thể diễn đạt rõ hơn theo các dạng hệ thống hỗ trợ rất tốt:**\n` +
      `- **Giải tích:** *"Tính đạo hàm $y = x^3 - 3x^2 + 2$"*, *"Tìm GTLN, GTNN của $y = x^3 - 3x + 1$ trên $[0;2]$"*, *"Tìm nguyên hàm $f(x) = x^2 + 2x$"*, *"Tính tích phân $\\int_0^1 (2x+1)dx$"*\n` +
      `- **Phương trình:** *"Giải phương trình $x^2 - 5x + 6 = 0$"*\n` +
      `- **Hình học Oxyz:** *"Viết phương trình mặt phẳng qua $A(1;2;3)$ có VTPT $\\vec n = (1;-2;1)$"*, *"Tính tích vô hướng và góc giữa $\\vec a=(1;1;0)$ và $\\vec b=(0;1;1)$"*\n` +
      `- **Xác suất – Thống kê:** *"Cho $P(A)=0,5; P(B)=0,4; P(AB)=0,2$. Tính $P(A|B)$"*, hoặc hỏi lý thuyết/công thức bất kỳ chuyên đề Toán 12 nào (tiệm cận, cực trị, phương sai ghép nhóm, Bayes...).`,
  };
}
