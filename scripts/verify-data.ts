import { QUESTIONS } from "../lib/data/questions.ts";
import { LESSONS, TOPIC_ORDER } from "../lib/data/lessons.ts";
import { FORMULAS } from "../lib/data/formulas.ts";
import { OFFICIAL_FORMAT, buildExam, gradeAnswer, parseNumber } from "../lib/grading.ts";

let errors = 0;
const assert = (cond: boolean, msg: string) => {
  if (!cond) {
    console.error("FAIL:", msg);
    errors++;
  }
};

// 1. Kiểm tra đủ 10 chuyên đề (Toán 10, 11, 12)
assert(LESSONS.length === 10, `Phải có đúng 10 chuyên đề, hiện có ${LESSONS.length}`);
for (const t of TOPIC_ORDER) {
  assert(LESSONS.some((l) => l.topic === t), `Thiếu bài học cho ${t}`);
  assert(QUESTIONS.filter((q) => q.topic === t).length >= 5, `Chuyên đề ${t} có quá ít câu hỏi`);
  assert(FORMULAS.filter((f) => f.topic === t).length >= 4, `Chuyên đề ${t} có quá ít công thức`);
}

// 2. Kiểm tra tính toàn vẹn của từng câu hỏi & hệ thống chấm điểm
const ids = new Set<string>();
for (const q of QUESTIONS) {
  assert(!ids.has(q.id), `Trùng ID câu hỏi: ${q.id}`);
  ids.add(q.id);
  if (q.type === "mcq") {
    assert(Array.isArray(q.options) && q.options.length === 4, `${q.id}: phải có 4 lựa chọn`);
    assert(q.answer !== undefined && q.answer >= 0 && q.answer < 4, `${q.id}: đáp án không hợp lệ`);
    assert(gradeAnswer(q, q.answer) === 1, `${q.id}: chấm đúng phải ra 1`);
    assert(gradeAnswer(q, ((q.answer ?? 0) + 1) % 4) === 0, `${q.id}: chấm sai phải ra 0`);
  }
  if (q.type === "tf") {
    assert(Array.isArray(q.statements) && q.statements.length === 4, `${q.id}: phải có 4 mệnh đề Đ/S`);
    const allRight = q.statements!.map((s) => s.truth);
    const allWrong = q.statements!.map((s) => !s.truth);
    assert(gradeAnswer(q, allRight) === 1, `${q.id}: đúng cả 4 ý phải ra 1`);
    assert(gradeAnswer(q, allWrong) === 0, `${q.id}: sai cả 4 ý phải ra 0`);
  }
  if (q.type === "short") {
    assert(typeof q.shortAnswer === "number" && !Number.isNaN(q.shortAnswer), `${q.id}: thiếu shortAnswer`);
    assert(gradeAnswer(q, String(q.shortAnswer).replace(".", ",")) === 1, `${q.id}: chấm trả lời ngắn với dấu phẩy phải đúng`);
  }
}

// 3. Kiểm tra parseNumber (dấu phẩy, phân số)
assert(parseNumber("0,375") === 0.375, "parseNumber dấu phẩy");
assert(Math.abs((parseNumber("5/14") ?? 0) - 5 / 14) < 1e-9, "parseNumber phân số");

// 4. Kiểm tra sinh đề thi thử chuẩn 2025 (22 câu)
const exam = buildExam(QUESTIONS, OFFICIAL_FORMAT, 101);
assert(exam.questions.length === 22, `Đề thi chuẩn phải đủ 22 câu, hiện có ${exam.questions.length}`);
assert(exam.missing.length === 0, `Không được thiếu câu khi sinh đề: ${exam.missing.join(", ")}`);

if (errors > 0) {
  console.error(`\nCó ${errors} lỗi kiểm định.`);
  process.exit(1);
}
console.log(
  `PASS: Kiểm định thành công ${LESSONS.length} chuyên đề, ${FORMULAS.length} công thức, ${QUESTIONS.length} câu hỏi và cấu trúc đề thi ${exam.questions.length} câu.`
);
