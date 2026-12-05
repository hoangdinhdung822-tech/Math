import { runOfflineTutor } from "../lib/ai/tutorEngine";

let failed = 0;

async function testCase(
  name: string,
  prompt: string,
  hintLevel: 1 | 2 | 3 | 4,
  action: "solve" | "similar" | "alternative" | "verify" | "explain-error",
  check: (res: { reply: string; mode: string }) => boolean
) {
  const res = await runOfflineTutor({ prompt, hintLevel, action });
  if (!check(res)) {
    console.error(`FAIL [${name}] (mode=${res.mode}):\n${res.reply}\n`);
    failed++;
  } else {
    console.log(`PASS [${name}] -> mode=${res.mode}`);
  }
}

async function main() {
  await testCase(
    "Đạo hàm",
    "Tính đạo hàm của hàm số $y = x^3 - 3x^2 + 2$",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("3x^{2}") && r.reply.includes("6x")
  );

  await testCase(
    "Nguyên hàm",
    "Tìm nguyên hàm của $f(x) = x^2 + 2x$",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("+ C")
  );

  await testCase(
    "Tích phân xác định",
    "Tính tích phân $\\int_0^1 (2x+1)dx$ và giải thích ý nghĩa.",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("$I = 2$")
  );

  await testCase(
    "GTLN - GTNN trên đoạn",
    "Tìm giá trị lớn nhất của hàm số $y = x^3 - 3x + 1$ trên đoạn $[0;2]$.",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("= 3") && r.reply.includes("= -1")
  );

  await testCase(
    "Cực trị & đơn điệu",
    "Tìm cực trị và khoảng đồng biến của hàm số $y = x^3 - 3x^2 + 2$",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("x = 0") && r.reply.includes("x = 2")
  );

  await testCase(
    "Giải phương trình",
    "Giải phương trình $x^2 - 5x + 6 = 0$",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("2") && r.reply.includes("3")
  );

  await testCase(
    "PT mặt phẳng Oxyz",
    "Viết phương trình mặt phẳng đi qua $A(1;2;3)$ và có VTPT $\\vec n = (1;-2;1)$.",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("x-2y+z = 0")
  );

  await testCase(
    "Vectơ & góc Oxyz",
    "Tính tích vô hướng và góc giữa $\\vec a=(1;1;0)$ và $\\vec b=(0;1;1)$",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("60^\\circ")
  );

  await testCase(
    "Xác suất toàn phần & Bayes",
    "Một nhà máy có máy A làm 60% sản phẩm (lỗi 2%), máy B làm 40% (lỗi 5%). Tính xác suất sản phẩm lỗi do máy A làm.",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("0{,}032") && r.reply.includes("0{,}375")
  );

  await testCase(
    "Tìm kiếm ngân hàng kiến thức (Tiệm cận xiên)",
    "Cách tìm tiệm cận xiên của đồ thị hàm số là gì?",
    4,
    "solve",
    (r) => r.mode === "knowledge" && r.reply.toLowerCase().includes("tiệm cận xiên")
  );

  await testCase(
    "Cấp độ 1 không lộ đáp số",
    "Tìm giá trị lớn nhất của hàm số $y = x^3 - 3x + 1$ trên đoạn $[0;2]$.",
    1,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("Cấp độ 1") && !r.reply.includes("Đáp án cuối cùng")
  );

  await testCase(
    "Tối ưu doanh thu phòng trọ (thực tế)",
    "Một cửa hàng bán lẻ có 100 phòng trọ hoặc căn hộ mini cho thuê. Nếu giá thuê mỗi phòng là 2 triệu đồng/tháng thì tất cả đều có người thuê. Cứ mỗi lần tăng giá thêm 100 nghìn đồng/tháng thì có thêm 2 phòng bị trống. Hỏi cần đặt giá thuê bao nhiêu mỗi tháng để tổng doanh thu lớn nhất?",
    4,
    "solve",
    (r) => r.mode === "solver" && r.reply.includes("3{,}5") && r.reply.includes("245")
  );

  await testCase(
    "Từ chối trung thực câu ngoài phạm vi",
    "Hãy viết một bài thơ ngắn về mùa thu Hà Nội",
    4,
    "solve",
    (r) => r.mode === "local" && r.reply.includes("Chưa thể giải tự động")
  );

  if (failed > 0) {
    console.error(`\nCó ${failed} test thất bại.`);
    process.exit(1);
  }
  console.log("\nALL 12 OFFLINE AI & MATH SOLVER TESTS PASSED!");
}

main();
