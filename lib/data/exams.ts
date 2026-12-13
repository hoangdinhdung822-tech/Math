import { OFFICIAL_FORMAT, type BuildExamOptions, type ExamFormat } from "../grading";

export type ExamCategory = "standard" | "advanced" | "sprint";

export interface ExamPreset {
  id: string;
  code: string;
  category: ExamCategory;
  badge: string;
  badgeColor: string;
  title: string;
  description: string;
  difficultyLabel: string;
  highlights: string[];
  seed: number;
  format: ExamFormat;
  options?: BuildExamOptions;
}

const FORMAT_60_MIN: ExamFormat = {
  id: "chuyen-sau-60",
  name: "Đề chuyên sâu (18 câu – 60 phút)",
  note: "Phần I: 10 câu TN (0,25đ/câu). Phần II: 3 câu Đúng/Sai (1đ/câu). Phần III: 5 câu Trả lời ngắn (0,5đ/câu). Quy đổi thang 10.",
  durationMin: 60,
  parts: [
    { type: "mcq", label: "Phần I – Trắc nghiệm nhiều lựa chọn", count: 10, weight: 0.25, rule: "0,25 điểm/câu" },
    { type: "tf", label: "Phần II – Đúng/Sai", count: 3, weight: 1, rule: "Tối đa 1 điểm/câu" },
    { type: "short", label: "Phần III – Trả lời ngắn", count: 5, weight: 0.5, rule: "0,5 điểm/câu" },
  ],
};

const FORMAT_50_MIN: ExamFormat = {
  id: "chuyen-sau-50",
  name: "Đề chuyên sâu (16 câu – 50 phút)",
  note: "Phần I: 10 câu TN. Phần II: 2 câu Đúng/Sai. Phần III: 4 câu Trả lời ngắn. Quy đổi thang 10.",
  durationMin: 50,
  parts: [
    { type: "mcq", label: "Phần I – Trắc nghiệm nhiều lựa chọn", count: 10, weight: 0.25, rule: "0,25 điểm/câu" },
    { type: "tf", label: "Phần II – Đúng/Sai", count: 2, weight: 1, rule: "Tối đa 1 điểm/câu" },
    { type: "short", label: "Phần III – Trả lời ngắn", count: 4, weight: 0.5, rule: "0,5 điểm/câu" },
  ],
};

const FORMAT_45_MIN: ExamFormat = {
  id: "toc-do-45",
  name: "Đề thực chiến tốc độ (14 câu – 45 phút)",
  note: "Phần I: 8 câu TN. Phần II: 2 câu Đúng/Sai. Phần III: 4 câu Trả lời ngắn. Rèn tốc độ xử lý nhanh.",
  durationMin: 45,
  parts: [
    { type: "mcq", label: "Phần I – Trắc nghiệm nhiều lựa chọn", count: 8, weight: 0.25, rule: "0,25 điểm/câu" },
    { type: "tf", label: "Phần II – Đúng/Sai", count: 2, weight: 1, rule: "Tối đa 1 điểm/câu" },
    { type: "short", label: "Phần III – Trả lời ngắn", count: 4, weight: 0.5, rule: "0,5 điểm/câu" },
  ],
};

export const EXAM_PRESETS: ExamPreset[] = [
  {
    id: "de-2025-1",
    code: "2025-1",
    category: "standard",
    badge: "Đề năm 2025 #1",
    badgeColor: "#dc2626",
    title: "Đề mô phỏng Tốt nghiệp THPT 2025 — Đợt 1",
    description: "Mô phỏng chuẩn cấu trúc kỳ thi THPT 2025 với tỉ trọng cao các bài toán thực tế hóa và câu phân loại VD–VDC.",
    difficultyLabel: "Chuẩn THPT 2025",
    highlights: ["22 câu • 90 phút", "Thực tế hóa 2025"],
    seed: 20251,
    format: OFFICIAL_FORMAT,
    options: { preferLevels: ["TH", "VD", "VDC"], preferRealWorld: true },
  },
  {
    id: "de-2025-2",
    code: "2025-2",
    category: "standard",
    badge: "Đề năm 2025 #2",
    badgeColor: "#ea580c",
    title: "Đề mô phỏng Tốt nghiệp THPT 2025 — Đợt 2",
    description: "Bộ đề thứ hai mô phỏng kỳ thi năm 2025, đổi mới tổ hợp câu Đúng/Sai và Trả lời ngắn ứng dụng thực tiễn.",
    difficultyLabel: "Chuẩn THPT 2025",
    highlights: ["22 câu • 90 phút", "Tổ hợp 2025 mới"],
    seed: 20252,
    format: OFFICIAL_FORMAT,
    options: { preferLevels: ["VD", "VDC", "TH"], preferRealWorld: true },
  },
  {
    id: "de-thuc-te",
    code: "TT25",
    category: "advanced",
    badge: "Thực tế hóa",
    badgeColor: "#0d9488",
    title: "Đề Chuyên đề Thực tế hóa GDPT 2018",
    description: "Tuyển chọn các bài toán gắn với kinh tế, tối ưu chi phí–doanh thu, chuyển động, radar/Wi-Fi Oxyz và xác suất Bayes.",
    difficultyLabel: "Khó • Thực tế hóa",
    highlights: ["22 câu • 90 phút", "100% ưu tiên thực tế"],
    seed: 20258,
    format: OFFICIAL_FORMAT,
    options: { preferRealWorld: true, preferLevels: ["VD", "VDC"] },
  },
  {
    id: "de-chuyen-2025",
    code: "CT25",
    category: "advanced",
    badge: "Liên trường 2025",
    badgeColor: "#9333ea",
    title: "Đề Khảo sát Liên trường Chuyên 2025",
    description: "Đề phân hóa rất cao dành cho học sinh khá giỏi ôn luyện nhóm câu 8+ đến 10 điểm theo chuẩn mới.",
    difficultyLabel: "Phân hóa 9–10đ",
    highlights: ["22 câu • 90 phút", "Ưu tiên VDC & VD"],
    seed: 20259,
    format: OFFICIAL_FORMAT,
    options: { preferLevels: ["VDC", "VD"] },
  },
  {
    id: "de-101",
    code: "101",
    category: "standard",
    badge: "Đề chuẩn #01",
    badgeColor: "#2f6bff",
    title: "Đề thi thử THPT — Mã đề 101",
    description: "Bao phủ cân bằng cả 6 chuyên đề Toán 12 theo đúng cấu trúc 22 câu – 90 phút của Bộ GD&ĐT.",
    difficultyLabel: "Chuẩn minh họa",
    highlights: ["22 câu • 90 phút", "Đủ 6 chuyên đề"],
    seed: 101,
    format: OFFICIAL_FORMAT,
  },
  {
    id: "de-202",
    code: "202",
    category: "standard",
    badge: "Đề chuẩn #02",
    badgeColor: "#7c4dff",
    title: "Đề thi thử THPT — Mã đề 202",
    description: "Tổ hợp câu hỏi hoàn toàn khác, tăng cường rèn phản xạ dạng Đúng/Sai và Trả lời ngắn.",
    difficultyLabel: "Chuẩn minh họa",
    highlights: ["22 câu • 90 phút", "Tổ hợp mới"],
    seed: 202,
    format: OFFICIAL_FORMAT,
  },
  {
    id: "de-305",
    code: "305",
    category: "standard",
    badge: "Đề Sở GD",
    badgeColor: "#06b6d4",
    title: "Đề khảo sát Sở GD&ĐT — Mã đề 305",
    description: "Tập trung mức Thông hiểu & Vận dụng cùng các bài toán thực tế GDPT 2018 (tối ưu, radar, Bayes).",
    difficultyLabel: "Khá – Giỏi",
    highlights: ["22 câu • 90 phút", "Bám sát thực tế"],
    seed: 305,
    format: OFFICIAL_FORMAT,
    options: { preferLevels: ["TH", "VD"] },
  },
  {
    id: "de-409",
    code: "409",
    category: "standard",
    badge: "Nước rút",
    badgeColor: "#4f46e5",
    title: "Đề Tổng ôn Chạy nước rút — Mã đề 409",
    description: "Phân hóa rõ từ nền tảng đến nâng cao, phù hợp kiểm tra tổng lực trước kỳ thi chính thức.",
    difficultyLabel: "Phân hóa cao",
    highlights: ["22 câu • 90 phút", "Kiểm tra tổng lực"],
    seed: 409,
    format: OFFICIAL_FORMAT,
  },
  {
    id: "de-901",
    code: "901",
    category: "advanced",
    badge: "Mục tiêu 9+",
    badgeColor: "#ec4899",
    title: "Đề Chinh phục 9+ — Vận dụng & VDC",
    description: "Tuyển chọn ưu tiên tối đa các câu Vận dụng và Vận dụng cao thử thách tư duy sâu và biến đổi nhanh.",
    difficultyLabel: "Khó • Mục tiêu 9+",
    highlights: ["22 câu • 90 phút", "Ưu tiên VD & VDC"],
    seed: 901,
    format: OFFICIAL_FORMAT,
    options: { preferLevels: ["VDC", "VD"] },
  },
  {
    id: "de-601",
    code: "601",
    category: "advanced",
    badge: "Giải tích & XS-TK",
    badgeColor: "#f59e0b",
    title: "Đề Chuyên sâu Giải tích & Xác suất – Thống kê",
    description: "Tập trung 4 chuyên đề: Khảo sát hàm số, Nguyên hàm – Tích phân, Mẫu ghép nhóm và Xác suất có điều kiện.",
    difficultyLabel: "Chuyên sâu",
    highlights: ["18 câu • 60 phút", "4 chuyên đề trọng tâm"],
    seed: 601,
    format: FORMAT_60_MIN,
    options: { topics: ["ks-ham", "nguyen-ham-tp", "so-dac-trung", "xs-dk"] },
  },
  {
    id: "de-602",
    code: "602",
    category: "advanced",
    badge: "Chuyên sâu Oxyz",
    badgeColor: "#8b5cf6",
    title: "Đề Chuyên sâu Hình học Không gian Oxyz",
    description: "100% câu hỏi về Vectơ, hệ tọa độ, phương trình mặt phẳng, đường thẳng, mặt cầu và cực trị Oxyz.",
    difficultyLabel: "Chuyên sâu Oxyz",
    highlights: ["16 câu • 50 phút", "Toàn bộ Oxyz"],
    seed: 602,
    format: FORMAT_50_MIN,
    options: { topics: ["oxyz-vecto", "oxyz-pt"] },
  },
  {
    id: "de-505",
    code: "505",
    category: "sprint",
    badge: "Tốc độ 45p",
    badgeColor: "#f97316",
    title: "Đề Thực chiến Tốc độ — 45 phút",
    description: "Phiên bản rút gọn 14 câu phủ đủ 6 chuyên đề, lý tưởng để rèn áp lực thời gian giữa tuần.",
    difficultyLabel: "Tốc độ cao",
    highlights: ["14 câu • 45 phút", "Phủ đủ 6 chuyên đề"],
    seed: 505,
    format: FORMAT_45_MIN,
  },
  {
    id: "de-707",
    code: "707",
    category: "sprint",
    badge: "Chắc 8+",
    badgeColor: "#10b981",
    title: "Đề Chống sai ngu — Nền tảng chắc 8+",
    description: "Ưu tiên câu Nhận biết & Thông hiểu nhiều bẫy nhỏ giúp luyện độ chính xác tuyệt đối, không mất điểm oan.",
    difficultyLabel: "Nền tảng chắc",
    highlights: ["16 câu • 50 phút", "Ưu tiên NB & TH"],
    seed: 707,
    format: FORMAT_50_MIN,
    options: { preferLevels: ["NB", "TH"] },
  },
  {
    id: "de-10-11",
    code: "10-11",
    category: "sprint",
    badge: "Nền tảng 10 & 11",
    badgeColor: "#6366f1",
    title: "Đề Tổng ôn Kiến thức Lớp 10 & Lớp 11",
    description: "100% câu hỏi trọng tâm thi Tốt nghiệp thuộc chương trình Lớp 10 & 11: quy hoạch tuyến tính, xác suất cổ điển, cấp số, mũ–logarit, thể tích đa diện.",
    difficultyLabel: "Toán 10 & 11",
    highlights: ["16 câu • 50 phút", "Full Toán 10 & 11"],
    seed: 1011,
    format: FORMAT_50_MIN,
    options: { topics: ["toan10-bpt", "toan10-oxy", "toan11-luong-cap", "toan11-kg"] },
  },
];

export function findExamFormatById(id?: string): ExamFormat {
  if (!id || id === OFFICIAL_FORMAT.id) return OFFICIAL_FORMAT;
  const preset = EXAM_PRESETS.find((p) => p.format.id === id);
  return preset?.format ?? OFFICIAL_FORMAT;
}
