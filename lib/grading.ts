import type { Answer, Level, Question, TopicId } from "./types";

export interface BuildExamOptions {
  topics?: TopicId[];
  preferLevels?: Level[];
  preferRealWorld?: boolean;
}

const REAL_WORLD_REGEX =
  /thực tế|tối ưu|doanh thu|lợi nhuận|chi phí|vận tốc|quãng đường|chuyển động|gia tốc|radar|flycam|wi-fi|máy bay|bể|hộp|cổng|biển quảng cáo|nhà máy|dây chuyền|bệnh|xét nghiệm|phòng khám|nông sản|thời tiết|kẹt xe|vận động viên|nhân viên|bóng đèn|căn phòng|đường ống|vi khuẩn|thuốc|lãi kép|rạp hát|kim tự tháp|chậu cây|mái nhà|mảnh đất|tòa tháp|độ pH|mã khóa|quy hoạch/i;

export function isRealWorldQuestion(q: Question): boolean {
  return REAL_WORLD_REGEX.test(q.kind) || REAL_WORLD_REGEX.test(q.text);
}

export interface ExamFormat {
  id: string;
  name: string;
  note: string;
  durationMin: number;
  parts: { type: "mcq" | "tf" | "short"; label: string; count: number; weight: number; rule: string }[];
}

// Cấu trúc đề thi tốt nghiệp THPT môn Toán áp dụng từ kỳ thi năm 2025 (Chương trình GDPT 2018):
// 22 câu, 90 phút, thang 10 điểm. Cấu hình ở đây để có thể cập nhật khi Bộ GD&ĐT công bố thay đổi.
export const OFFICIAL_FORMAT: ExamFormat = {
  id: "thpt-2025",
  name: "Cấu trúc đề thi tốt nghiệp THPT từ 2025 (22 câu – 90 phút)",
  note: "Phần I: 12 câu trắc nghiệm nhiều lựa chọn (0,25đ/câu). Phần II: 4 câu Đúng/Sai (mỗi câu 4 ý; đúng 1/2/3/4 ý được 0,1/0,25/0,5/1,0đ). Phần III: 6 câu trả lời ngắn (0,5đ/câu). Hãy đối chiếu với hướng dẫn mới nhất của Bộ GD&ĐT trước kỳ thi.",
  durationMin: 90,
  parts: [
    { type: "mcq", label: "Phần I – Trắc nghiệm nhiều lựa chọn", count: 12, weight: 0.25, rule: "0,25 điểm/câu" },
    { type: "tf", label: "Phần II – Đúng/Sai", count: 4, weight: 1, rule: "Tối đa 1 điểm/câu theo số ý đúng" },
    { type: "short", label: "Phần III – Trả lời ngắn", count: 6, weight: 0.5, rule: "0,5 điểm/câu" },
  ],
};

export const TF_SCORE = [0, 0.1, 0.25, 0.5, 1];

export function weightOf(type: Question["type"], fmt: ExamFormat = OFFICIAL_FORMAT): number {
  return fmt.parts.find((p) => p.type === type)?.weight ?? 1;
}

/** Chuyển chuỗi nhập thành số: hỗ trợ dấu phẩy thập phân, phân số a/b, dấu trừ Unicode. */
export function parseNumber(input: string): number | null {
  const s = input.trim().replace(/\s+/g, "").replace(/−/g, "-").replace(/,/g, ".");
  if (!s) return null;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) {
    const d = parseFloat(frac[2]);
    return d === 0 ? null : parseFloat(frac[1]) / d;
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return parseFloat(s);
}

/** Trả về phần trăm điểm đạt được của một câu: 0..1 */
export function gradeAnswer(q: Question, ans: Answer | undefined): number {
  if (ans === undefined || ans === null) return 0;
  if (q.type === "mcq") return typeof ans === "number" && ans === q.answer ? 1 : 0;
  if (q.type === "tf") {
    if (!Array.isArray(ans) || !q.statements) return 0;
    const correct = q.statements.reduce((c, st, i) => c + (ans[i] === st.truth ? 1 : 0), 0);
    return TF_SCORE[correct];
  }
  if (typeof ans !== "string") return 0;
  const n = parseNumber(ans);
  if (n === null || q.shortAnswer === undefined) return 0;
  return Math.abs(n - q.shortAnswer) <= 1e-6 + Math.abs(q.shortAnswer) * 1e-4 ? 1 : 0;
}

export function isAnswered(q: Question, ans: Answer | undefined): boolean {
  if (ans === undefined || ans === null) return false;
  if (q.type === "mcq") return typeof ans === "number";
  if (q.type === "tf") return Array.isArray(ans) && ans.some((x) => x !== null);
  return typeof ans === "string" && ans.trim() !== "";
}

export function correctAnswerText(q: Question): string {
  if (q.type === "mcq") return `${String.fromCharCode(65 + (q.answer ?? 0))}`;
  if (q.type === "tf") return (q.statements ?? []).map((s, i) => `${String.fromCharCode(97 + i)}) ${s.truth ? "Đúng" : "Sai"}`).join("; ");
  return String(q.shortAnswer).replace(".", ",");
}

export function shuffle<T>(arr: T[], seed?: number): T[] {
  const a = [...arr];
  let s = seed ?? Math.floor(Math.random() * 2 ** 31);
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Tạo đề theo cấu trúc; hỗ trợ lọc theo chuyên đề và ưu tiên mức độ tư duy. */
export function buildExam(bank: Question[], fmt: ExamFormat, seed?: number, options?: BuildExamOptions) {
  const scopedBank = options?.topics?.length
    ? bank.filter((q) => options.topics!.includes(q.topic))
    : bank;

  const picked: Question[] = [];
  const missing: string[] = [];
  fmt.parts.forEach((p, idx) => {
    const byType = scopedBank.filter((q) => q.type === p.type);
    const partSeed = seed === undefined ? undefined : seed + idx * 97;

    const matchesPriority = (q: Question) => {
      const levelOk = !options?.preferLevels?.length || options.preferLevels.includes(q.level);
      const rwOk = !options?.preferRealWorld || isRealWorldQuestion(q);
      return levelOk && rwOk;
    };

    let orderedPool: Question[];
    if (options?.preferLevels?.length || options?.preferRealWorld) {
      const tier1 = shuffle(byType.filter(matchesPriority), partSeed);
      const tier2 = shuffle(
        byType.filter(
          (q) =>
            !matchesPriority(q) &&
            ((options?.preferRealWorld && isRealWorldQuestion(q)) ||
              (options?.preferLevels?.length && options.preferLevels.includes(q.level)))
        ),
        partSeed === undefined ? undefined : partSeed + 19
      );
      const tier3 = shuffle(
        byType.filter((q) => !tier1.includes(q) && !tier2.includes(q)),
        partSeed === undefined ? undefined : partSeed + 37
      );
      orderedPool = [...tier1, ...tier2, ...tier3];
    } else {
      orderedPool = shuffle(byType, partSeed);
    }

    // Ưu tiên phân bố chuyên đề đều nhau theo từng tầng ưu tiên
    const pickBalanced = (list: Question[], limit: number) => {
      const byTopic = new Map<string, Question[]>();
      list.forEach((q) => byTopic.set(q.topic, [...(byTopic.get(q.topic) ?? []), q]));
      const out: Question[] = [];
      while (out.length < limit && [...byTopic.values()].some((l) => l.length)) {
        for (const l of byTopic.values()) {
          const x = l.shift();
          if (x && out.length < limit) out.push(x);
        }
      }
      return out;
    };

    let out: Question[];
    if (options?.preferLevels?.length || options?.preferRealWorld) {
      const prioritySet = new Set(byType.filter(matchesPriority).map((q) => q.id));
      const prefPart = orderedPool.filter((q) => prioritySet.has(q.id));
      const restPart = orderedPool.filter((q) => !prioritySet.has(q.id));
      out = pickBalanced(prefPart, p.count);
      if (out.length < p.count) {
        out.push(...pickBalanced(restPart, p.count - out.length));
      }
    } else {
      out = pickBalanced(orderedPool, p.count);
    }

    if (out.length < p.count) missing.push(`${p.label}: thiếu ${p.count - out.length} câu`);
    picked.push(...out);
  });
  return { questions: picked, missing };
}
