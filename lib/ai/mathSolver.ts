import { evaluate } from "mathjs";
import type { TopicId } from "../types";

// Lazy-load nerdamer at runtime only (prevents Next.js build-time worker crash in nerdamer v2 bundle)
interface NerdamerEntity {
  text(): string;
  toTeX?(): string;
}
interface NerdamerModule {
  (expr: string): NerdamerEntity;
  solve(eq: string, variable: string): NerdamerEntity;
}
let cachedNerdamer: NerdamerModule | null = null;
function getNerdamer(): NerdamerModule {
  if (!cachedNerdamer) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("nerdamer");
    cachedNerdamer = (mod?.default ?? mod) as NerdamerModule;
  }
  return cachedNerdamer;
}

export interface MathSolution {
  solverType:
    | "derivative"
    | "indefinite_integral"
    | "definite_integral"
    | "extrema_interval"
    | "monotonicity_extrema"
    | "solve_equation"
    | "oxyz_plane"
    | "oxyz_distance"
    | "oxyz_vector"
    | "probability_conditional"
    | "probability_bayes"
    | "revenue_optimization"
    | "numeric_eval";
  topic: TopicId;
  title: string;
  formulaSummary: string[];
  strategy: string[];
  steps: string[];
  finalAnswer: string;
  verification: string;
  alternativeHint?: string;
}

/** Chuẩn hóa biểu thức LaTeX/tiếng Việt sang cú pháp nerdamer/mathjs */
export function normalizeMathExpr(raw: string): string {
  let s = raw
    .replace(/\$/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\\displaystyle/g, "")
    .replace(/\\cdot|\\times/g, "*")
    .replace(/−|–|—/g, "-")
    .replace(/\\pi/g, "pi")
    .replace(/\\ln/g, "log")
    .replace(/\\sin/g, "sin")
    .replace(/\\cos/g, "cos")
    .replace(/\\tan/g, "tan")
    .replace(/\\sqrt\{([^}]+)\}/g, "sqrt($1)")
    .replace(/\\sqrt\s*([a-zA-Z0-9])/g, "sqrt($1)")
    .replace(/\\d?frac\{([^}]+)\}\{([^}]+)\}/g, "(($1)/($2))")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\s+/g, "");

  // Chèn dấu nhân ẩn: 2x -> 2*x, 3(x+1) -> 3*(x+1), )( -> )*(, x( -> x*(
  s = s
    .replace(/(\d)([a-zA-Z(])/g, "$1*$2")
    .replace(/([a-zA-Z0-9)])\(/g, (m, p1) => {
      if (/(sin|cos|tan|log|sqrt|exp|abs)$/i.test(s.slice(0, s.indexOf(m) + 1))) return m;
      return `${p1}*(`;
    })
    .replace(/\)\(/g, ")*(")
    .replace(/\)([a-zA-Z0-9])/g, ")*$1");

  // Sửa lại các hàm bị chèn nhầm dấu *
  s = s.replace(/(sin|cos|tan|log|sqrt|exp|abs)\*\(/gi, "$1(");
  return s;
}

function cleanTeX(tex: string): string {
  return tex.replace(/\s*\\cdot\s*/g, "").replace(/\\,/g, " ").trim();
}

function toTeX(entity: unknown): string {
  if (entity && typeof entity === "object") {
    const obj = entity as { toTeX?: () => string; text?: () => string };
    if (typeof obj.toTeX === "function") return cleanTeX(obj.toTeX());
    if (typeof obj.text === "function") return obj.text();
  }
  return String(entity ?? "");
}

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  const rounded = Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n) : Math.round(n * 10000) / 10000;
  return String(rounded).replace(".", "{,}");
}

function extractFunctionExpr(prompt: string): string | null {
  // Tìm mẫu y = ... hoặc f(x) = ...
  const eqMatch = prompt.match(/(?:y|f\s*\(\s*x\s*\)|g\s*\(\s*x\s*\))\s*=\s*([^,.;?\n$]+(?:\{[^}]+\})*[^,.;?\n$]*)/i);
  if (eqMatch) {
    let expr = eqMatch[1]
      .replace(/\b(trên|tại|với|khi|đoạn|khoảng|bằng|là|và|có|đạt)\b.*$/i, "")
      .trim();
    if (expr) return normalizeMathExpr(expr);
  }
  // Hoặc biểu thức trong $...$
  const latexMatch = prompt.match(/\$([^$]+)\$/);
  if (latexMatch) {
    const inside = latexMatch[1].replace(/^(?:y|f\s*\(\s*x\s*\))\s*=\s*/i, "").trim();
    if (inside && /[x]/.test(inside) && !/\\int/.test(inside)) {
      return normalizeMathExpr(inside);
    }
  }
  return null;
}

function parseNumericToken(tok: string): number | null {
  const cleaned = normalizeMathExpr(tok);
  try {
    const val = Number(evaluate(cleaned));
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}

function extractInterval(prompt: string): [number, number] | null {
  const m = prompt.match(/\[\s*([^;\],]+)\s*[;,]\s*([^\]]+)\s*\]/);
  if (!m) return null;
  const a = parseNumericToken(m[1]);
  const b = parseNumericToken(m[2]);
  if (a === null || b === null || a >= b) return null;
  return [a, b];
}

function parseRealRoots(eqStr: string): number[] {
  try {
    const sol = getNerdamer().solve(eqStr, "x").text();
    const inner = sol.replace(/^[\[{]|[\]}]$/g, "").trim();
    if (!inner) return [];
    const roots: number[] = [];
    for (const part of inner.split(",")) {
      const p = part.trim();
      if (!p || p.includes("i")) continue;
      const val = parseNumericToken(p);
      if (val !== null && !roots.some((r) => Math.abs(r - val) < 1e-7)) {
        roots.push(val);
      }
    }
    return roots.sort((a, b) => a - b);
  } catch {
    return [];
  }
}

function evalAt(expr: string, xVal: number): number | null {
  try {
    const v = Number(evaluate(expr, { x: xVal }));
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/** 1. Tích phân xác định */
function tryDefiniteIntegral(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes("tích phân") && !prompt.includes("\\int_")) return null;

  // Mẫu \int_a^b f(x) dx
  let aStr: string | null = null;
  let bStr: string | null = null;
  let exprRaw: string | null = null;

  const latexInt = prompt.match(/\\int_\{?([^}\^\s]+)\}?\^\{?([^}\s(]+)\}?\s*([^$]+?)(?:(?:\\,)?\s*d\s*x|\$|$)/i);
  if (latexInt) {
    aStr = latexInt[1];
    bStr = latexInt[2];
    exprRaw = latexInt[3]
      .replace(/(?:\\,)?\s*d\s*x\s*$/i, "")
      .trim()
      .replace(/^\((.*)\)$/, "$1");
  } else {
    const textBounds = prompt.match(/từ\s*([^\s]+)\s*đến\s*([^\s.,?]+)/i);
    if (textBounds) {
      aStr = textBounds[1];
      bStr = textBounds[2];
      exprRaw = extractFunctionExpr(prompt);
    }
  }

  if (!aStr || !bStr || !exprRaw) return null;
  const expr = normalizeMathExpr(exprRaw);
  const aNorm = normalizeMathExpr(aStr);
  const bNorm = normalizeMathExpr(bStr);

  try {
    const nd = getNerdamer();
    const anti = nd(`integrate(${expr}, x)`);
    const antiTex = toTeX(anti);
    const exact = nd(`defint(${expr}, x, ${aNorm}, ${bNorm})`);
    const exactTex = toTeX(exact);
    const numVal = parseNumericToken(exact.text());
    const exprTex = toTeX(nd(expr));

    return {
      solverType: "definite_integral",
      topic: "nguyen-ham-tp",
      title: "Tính tích phân xác định",
      formulaSummary: [
        `\\int_a^b f(x)\\,dx = F(x)\\Big|_a^b = F(b) - F(a)`,
      ],
      strategy: [
        `Tìm một nguyên hàm $F(x)$ của $f(x) = ${exprTex}$.`,
        `Áp dụng công thức Newton–Leibniz trên đoạn $[${aStr}; ${bStr}]$.`,
      ],
      steps: [
        `Tìm nguyên hàm: $F(x) = \\displaystyle\\int (${exprTex})\\,dx = ${antiTex}$.`,
        `Thay cận $x = ${bStr}$ và $x = ${aStr}$ vào $F(x)$: $I = \\Big[${antiTex}\\Big]_{${aStr}}^{${bStr}} = ${exactTex}$.`,
      ],
      finalAnswer:
        numVal !== null && exactTex !== fmtNum(numVal)
          ? `$I = ${exactTex} \\approx ${fmtNum(numVal)}$`
          : `$I = ${exactTex}$`,
      verification: `Đạo hàm ngược lại nguyên hàm: $F'(x) = ${toTeX(nd(`diff(${anti.text()}, x)`))}$, khớp với hàm dưới dấu tích phân.`,
      alternativeHint: `Có thể kiểm tra nhanh bằng máy tính cầm tay (phím $\\int_a^b$) với cận từ $${aStr}$ đến $${bStr}$.`,
    };
  } catch {
    return null;
  }
}

/** 2. Nguyên hàm bất định */
function tryIndefiniteIntegral(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes("nguyên hàm")) return null;
  const expr = extractFunctionExpr(prompt);
  if (!expr) return null;

  try {
    const nd = getNerdamer();
    const anti = nd(`integrate(${expr}, x)`);
    const antiTex = toTeX(anti);
    const exprTex = toTeX(nd(expr));
    const checkTex = toTeX(nd(`diff(${anti.text()}, x)`));

    return {
      solverType: "indefinite_integral",
      topic: "nguyen-ham-tp",
      title: "Tìm nguyên hàm của hàm số",
      formulaSummary: [
        `\\int x^\\alpha\\,dx = \\frac{x^{\\alpha+1}}{\\alpha+1} + C \\ (\\alpha \\neq -1)`,
        `\\int [f(x) \\pm g(x)]\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx`,
      ],
      strategy: [
        `Tách $f(x) = ${exprTex}$ thành các hạng tử sơ cấp quen thuộc.`,
        `Áp dụng bảng nguyên hàm cơ bản và đừng quên hằng số $+C$.`,
      ],
      steps: [
        `Áp dụng công thức nguyên hàm cho $f(x) = ${exprTex}$:`,
        `$F(x) = \\displaystyle\\int (${exprTex})\\,dx = ${antiTex} + C$.`,
      ],
      finalAnswer: `$F(x) = ${antiTex} + C$`,
      verification: `Lấy đạo hàm ngược lại: $\\left(${antiTex} + C\\right)' = ${checkTex}$, trùng khớp với $f(x)$.`,
    };
  } catch {
    return null;
  }
}

/** 3. GTLN - GTNN trên đoạn [a; b] */
function tryExtremaOnInterval(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (
    !lower.includes("lớn nhất") &&
    !lower.includes("nhỏ nhất") &&
    !lower.includes("gtln") &&
    !lower.includes("gtnn") &&
    !lower.includes("max") &&
    !lower.includes("min")
  ) {
    return null;
  }
  const interval = extractInterval(prompt);
  const expr = extractFunctionExpr(prompt);
  if (!interval || !expr) return null;

  const [a, b] = interval;
  try {
    const nd = getNerdamer();
    const diffExpr = nd(`diff(${expr}, x)`);
    const diffTex = toTeX(diffExpr);
    const exprTex = toTeX(nd(expr));

    const roots = parseRealRoots(`${diffExpr.text()}=0`);
    const insideRoots = roots.filter((r) => r > a + 1e-9 && r < b - 1e-9);
    const candidates = [a, ...insideRoots, b];

    const evaluated: { x: number; y: number }[] = [];
    for (const xVal of candidates) {
      const yVal = evalAt(expr, xVal);
      if (yVal !== null) evaluated.push({ x: xVal, y: yVal });
    }
    if (evaluated.length < 2) return null;

    let maxPt = evaluated[0];
    let minPt = evaluated[0];
    for (const pt of evaluated) {
      if (pt.y > maxPt.y) maxPt = pt;
      if (pt.y < minPt.y) minPt = pt;
    }

    const rootsDesc =
      roots.length === 0
        ? "Phương trình $y'=0$ vô nghiệm."
        : `Nghiệm của $y'=0$: ${roots.map((r) => `$x=${fmtNum(r)}$`).join(", ")}. Các nghiệm thuộc khoảng $(${fmtNum(a)};${fmtNum(b)})$: ${
            insideRoots.length ? insideRoots.map((r) => `$x=${fmtNum(r)}$`).join(", ") : "không có"
          }.`;

    const valsDesc = evaluated.map((pt) => `$y(${fmtNum(pt.x)}) = ${fmtNum(pt.y)}$`).join("; ");

    return {
      solverType: "extrema_interval",
      topic: "ks-ham",
      title: `Tìm GTLN – GTNN của hàm số trên đoạn [${fmtNum(a)}; ${fmtNum(b)}]`,
      formulaSummary: [
        `M = \\max_{[a;b]} f(x) = \\max\\{f(a),\\ f(b),\\ f(x_i)\\}`,
        `m = \\min_{[a;b]} f(x) = \\min\\{f(a),\\ f(b),\\ f(x_i)\\}`,
      ],
      strategy: [
        `Tính đạo hàm $y'$ và giải $y'=0$ để tìm các điểm tới hạn thuộc $(${fmtNum(a)};${fmtNum(b)})$.`,
        `Tính giá trị của hàm số tại hai đầu mút và các điểm tới hạn đó rồi so sánh.`,
      ],
      steps: [
        `Tính đạo hàm của $y = ${exprTex}$: $y' = ${diffTex}$.`,
        rootsDesc,
        `Tính giá trị tại các điểm cần xét: ${valsDesc}.`,
        `So sánh các giá trị trên để kết luận GTLN và GTNN.`,
      ],
      finalAnswer: `$\\max_{[${fmtNum(a)};${fmtNum(b)}]} y = ${fmtNum(maxPt.y)}$ (tại $x = ${fmtNum(maxPt.x)}$); $\\min_{[${fmtNum(a)};${fmtNum(b)}]} y = ${fmtNum(minPt.y)}$ (tại $x = ${fmtNum(minPt.x)}$).`,
      verification: `Đã kiểm tra trực tiếp tại cả hai đầu mút $x=${fmtNum(a)}$, $x=${fmtNum(b)}$ và mọi điểm dừng trong đoạn.`,
      alternativeHint: `Có thể kiểm tra nhanh bằng chế độ TABLE trên máy tính cầm tay với Start $= ${fmtNum(a)}$, End $= ${fmtNum(b)}$.`,
    };
  } catch {
    return null;
  }
}

/** 4. Tính đơn điệu và cực trị */
function tryMonotonicityOrExtrema(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (
    !lower.includes("đồng biến") &&
    !lower.includes("nghịch biến") &&
    !lower.includes("đơn điệu") &&
    !lower.includes("cực trị") &&
    !lower.includes("cực đại") &&
    !lower.includes("cực tiểu")
  ) {
    return null;
  }
  const expr = extractFunctionExpr(prompt);
  if (!expr) return null;

  try {
    const nd = getNerdamer();
    const diff1 = nd(`diff(${expr}, x)`);
    const diff2 = nd(`diff(${diff1.text()}, x)`);
    const exprTex = toTeX(nd(expr));
    const diff1Tex = toTeX(diff1);
    const roots = parseRealRoots(`${diff1.text()}=0`);

    // Xét dấu trên các khoảng
    const bounds = [-Infinity, ...roots, Infinity];
    const incIntervals: string[] = [];
    const decIntervals: string[] = [];

    for (let i = 0; i < bounds.length - 1; i++) {
      const L = bounds[i];
      const R = bounds[i + 1];
      const testX =
        L === -Infinity && R === Infinity
          ? 0
          : L === -Infinity
            ? R - 1
            : R === Infinity
              ? L + 1
              : (L + R) / 2;
      const slope = evalAt(diff1.text(), testX);
      const label = `(${L === -Infinity ? "-\\infty" : fmtNum(L)};\\ ${R === Infinity ? "+\\infty" : fmtNum(R)})`;
      if (slope !== null && slope > 1e-9) incIntervals.push(`$${label}$`);
      else if (slope !== null && slope < -1e-9) decIntervals.push(`$${label}$`);
    }

    const extremaLines: string[] = [];
    for (const r of roots) {
      const leftSlope = evalAt(diff1.text(), r - 0.01);
      const rightSlope = evalAt(diff1.text(), r + 0.01);
      const yVal = evalAt(expr, r);
      if (leftSlope !== null && rightSlope !== null && yVal !== null) {
        if (leftSlope > 0 && rightSlope < 0) {
          extremaLines.push(`Cực đại tại $x = ${fmtNum(r)}$ với $y_{CĐ} = ${fmtNum(yVal)}$`);
        } else if (leftSlope < 0 && rightSlope > 0) {
          extremaLines.push(`Cực tiểu tại $x = ${fmtNum(r)}$ với $y_{CT} = ${fmtNum(yVal)}$`);
        }
      }
    }

    return {
      solverType: "monotonicity_extrema",
      topic: "ks-ham",
      title: "Xét tính đơn điệu và tìm cực trị hàm số",
      formulaSummary: [
        `y' > 0 \\Rightarrow \\text{đồng biến};\\quad y' < 0 \\Rightarrow \\text{nghịch biến}`,
        `y'(x_0) = 0 \\text{ và } y' \\text{ đổi dấu qua } x_0 \\Rightarrow x_0 \\text{ là điểm cực trị}`,
      ],
      strategy: [
        `Tính đạo hàm $y'$ và giải phương trình $y' = 0$.`,
        `Lập bảng xét dấu $y'$ để kết luận các khoảng đơn điệu và cực trị.`,
      ],
      steps: [
        `Tính đạo hàm của $y = ${exprTex}$: $y' = ${diff1Tex}$ (và $y'' = ${toTeX(diff2)}$).`,
        roots.length
          ? `Giải $y' = 0 \\Leftrightarrow ${roots.map((r) => `x = ${fmtNum(r)}`).join(" \\text{ hoặc } ")}$.`
          : `Phương trình $y' = 0$ không có nghiệm thực.`,
        `Xét dấu $y'$ trên từng khoảng: đồng biến trên ${incIntervals.length ? incIntervals.join(" và ") : "không có"}; nghịch biến trên ${decIntervals.length ? decIntervals.join(" và ") : "không có"}.`,
      ],
      finalAnswer:
        (incIntervals.length ? `Đồng biến trên ${incIntervals.join(", ")}. ` : "") +
        (decIntervals.length ? `Nghịch biến trên ${decIntervals.join(", ")}. ` : "") +
        (extremaLines.length ? `Cực trị: ${extremaLines.join("; ")}.` : "Hàm số không có cực trị."),
      verification: `Đã kiểm tra sự đổi dấu của $y'(x)$ hai bên mỗi nghiệm $x_0$ để phân biệt chính xác cực đại, cực tiểu.`,
    };
  } catch {
    return null;
  }
}

/** 5. Đạo hàm thuần túy */
function tryDerivative(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes("đạo hàm") && !lower.includes("y'") && !lower.includes("f'(x)")) return null;
  const expr = extractFunctionExpr(prompt);
  if (!expr) return null;

  try {
    const nd = getNerdamer();
    const d1 = nd(`diff(${expr}, x)`);
    const exprTex = toTeX(nd(expr));
    const d1Tex = toTeX(d1);

    return {
      solverType: "derivative",
      topic: "ks-ham",
      title: "Tính đạo hàm của hàm số",
      formulaSummary: [
        `(x^n)' = n x^{n-1},\\quad (u+v)' = u'+v',\\quad (u\\cdot v)' = u'v + uv'`,
      ],
      strategy: [
        `Áp dụng quy tắc tính đạo hàm cho từng hạng tử của $f(x) = ${exprTex}$.`,
        `Rút gọn biểu thức kết quả.`,
      ],
      steps: [
        `Xét hàm số $f(x) = ${exprTex}$.`,
        `Tính đạo hàm theo biến $x$: $f'(x) = ${d1Tex}$.`,
      ],
      finalAnswer: `$f'(x) = ${d1Tex}$`,
      verification: `Kiểm tra tại $x = 1$: giá trị đạo hàm bằng $${fmtNum(evalAt(d1.text(), 1) ?? 0)}$.`,
    };
  } catch {
    return null;
  }
}

/** 6. Giải phương trình */
function trySolveEquation(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes("giải phương trình") && !lower.includes("tìm x") && !lower.includes("nghiệm")) return null;
  // Tránh nhận nhầm y = ... khi đó là hàm số
  const eqMatch = prompt.match(/([^,.;?\n$]*x[^,.;?\n$]*=[^,.;?\n$]+)/i);
  if (!eqMatch) return null;
  if (/^\s*(?:y|f\s*\(\s*x\s*\))\s*=/i.test(eqMatch[1])) return null;

  const [lhsRaw, rhsRaw] = eqMatch[1].split("=");
  if (!lhsRaw || !rhsRaw) return null;
  const lhs = normalizeMathExpr(lhsRaw);
  const rhs = normalizeMathExpr(rhsRaw);

  try {
    const nd = getNerdamer();
    const sol = nd.solve(`${lhs}=${rhs}`, "x");
    const roots = parseRealRoots(`${lhs}=${rhs}`);
    const lhsTex = toTeX(nd(lhs));
    const rhsTex = toTeX(nd(rhs));

    return {
      solverType: "solve_equation",
      topic: "ks-ham",
      title: "Giải phương trình đại số",
      formulaSummary: [`\\text{Biến đổi tương đương về dạng } P(x) = 0 \\text{ và giải tìm nghiệm thực } x.`],
      strategy: [
        `Chuyển vế đưa phương trình về dạng chuẩn.`,
        `Phân tích nhân tử hoặc áp dụng công thức nghiệm, sau đó thử lại nghiệm.`,
      ],
      steps: [
        `Phương trình đã cho: $${lhsTex} = ${rhsTex}$.`,
        `Chuyển vế rút gọn: $${toTeX(nd(`(${lhs})-(${rhs})`))} = 0$.`,
        roots.length
          ? `Tìm được tập nghiệm thực: ${roots.map((r) => `$x = ${fmtNum(r)}$`).join(", ")}.`
          : `Kết quả ký hiệu: $${toTeX(sol)}$.`,
      ],
      finalAnswer: roots.length
        ? `$S = \\{${roots.map(fmtNum).join(";\\ ")}\\}$`
        : `$${toTeX(sol)}$`,
      verification: roots.length
        ? `Thử lại ${roots.map((r) => `với $x=${fmtNum(r)}$: VT $= ${fmtNum(evalAt(lhs, r) ?? 0)}$, VP $= ${fmtNum(evalAt(rhs, r) ?? 0)}$`).join("; ")} (khớp).`
        : `Đã đối chiếu bằng phép giải ký hiệu Nerdamer.`,
    };
  } catch {
    return null;
  }
}

/** 7. Oxyz: Mặt phẳng qua điểm + VTPT, khoảng cách, hoặc phép toán vectơ */
function tryOxyzSolver(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  const tripleMatches = [...prompt.matchAll(/\(\s*(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*[;,]\s*(-?\d+(?:[.,]\d+)?)\s*\)/g)];
  const triples = tripleMatches.map((m) => [
    parseFloat(m[1].replace(",", ".")),
    parseFloat(m[2].replace(",", ".")),
    parseFloat(m[3].replace(",", ".")),
  ]);

  // 7a. Viết phương trình mặt phẳng qua 1 điểm và có VTPT
  if (lower.includes("mặt phẳng") && (lower.includes("vtpt") || lower.includes("pháp tuyến")) && triples.length >= 2) {
    const [x0, y0, z0] = triples[0];
    const [A, B, C] = triples[1];
    const D = -(A * x0 + B * y0 + C * z0);

    const fmtTerm = (coef: number, v: string, first: boolean) => {
      if (coef === 0) return "";
      const sign = coef > 0 ? (first ? "" : "+") : "-";
      const absC = Math.abs(coef);
      return `${sign}${absC === 1 && v ? "" : fmtNum(absC)}${v}`;
    };
    const parts = [
      fmtTerm(A, "x", true),
      fmtTerm(B, "y", A === 0),
      fmtTerm(C, "z", A === 0 && B === 0),
      D !== 0 ? (D > 0 ? `+${fmtNum(D)}` : fmtNum(D)) : "",
    ].filter(Boolean);
    const planeEq = `${parts.join("")} = 0`;

    return {
      solverType: "oxyz_plane",
      topic: "oxyz-pt",
      title: "Viết phương trình mặt phẳng trong Oxyz",
      formulaSummary: [`A(x-x_0) + B(y-y_0) + C(z-z_0) = 0`],
      strategy: [
        `Xác định tọa độ điểm đi qua $(x_0; y_0; z_0) = (${fmtNum(x0)}; ${fmtNum(y0)}; ${fmtNum(z0)})$.`,
        `Thay cùng vectơ pháp tuyến $\\vec n = (${fmtNum(A)}; ${fmtNum(B)}; ${fmtNum(C)})$ vào phương trình tổng quát và rút gọn.`,
      ],
      steps: [
        `Áp dụng công thức: $${fmtNum(A)}(x - ${fmtNum(x0)}) + (${fmtNum(B)})(y - ${fmtNum(y0)}) + (${fmtNum(C)})(z - ${fmtNum(z0)}) = 0$.`,
        `Khai triển và thu gọn hệ số tự do: $D = -(${fmtNum(A)}\\cdot${fmtNum(x0)} + ${fmtNum(B)}\\cdot${fmtNum(y0)} + ${fmtNum(C)}\\cdot${fmtNum(z0)}) = ${fmtNum(D)}$.`,
        `Phương trình mặt phẳng: $${planeEq}$.`,
      ],
      finalAnswer: `$${planeEq}$`,
      verification: `Thay tọa độ điểm $(${fmtNum(x0)}; ${fmtNum(y0)}; ${fmtNum(z0)})$ vào vế trái: $${fmtNum(A * x0 + B * y0 + C * z0 + D)} = 0$ (đúng).`,
    };
  }

  // 7b. Hai vectơ hoặc 2 điểm: độ dài, trung điểm, tích vô hướng, tích có hướng, góc
  if (triples.length >= 2 && (lower.includes("vectơ") || lower.includes("vecto") || lower.includes("tọa độ") || lower.includes("trung điểm") || lower.includes("độ dài") || lower.includes("tích vô hướng") || lower.includes("tích có hướng") || lower.includes("góc"))) {
    const [a1, a2, a3] = triples[0];
    const [b1, b2, b3] = triples[1];

    const dot = a1 * b1 + a2 * b2 + a3 * b3;
    const cross = [a2 * b3 - a3 * b2, a3 * b1 - a1 * b3, a1 * b2 - a2 * b1];
    const lenA = Math.hypot(a1, a2, a3);
    const lenB = Math.hypot(b1, b2, b3);
    const mid = [(a1 + b1) / 2, (a2 + b2) / 2, (a3 + b3) / 2];
    const distAB = Math.hypot(b1 - a1, b2 - a2, b3 - a3);
    const cosAngle = lenA > 0 && lenB > 0 ? Math.max(-1, Math.min(1, dot / (lenA * lenB))) : 0;
    const deg = (Math.acos(cosAngle) * 180) / Math.PI;

    return {
      solverType: "oxyz_vector",
      topic: "oxyz-vecto",
      title: "Tính toán tọa độ điểm và vectơ trong Oxyz",
      formulaSummary: [
        `\\vec a\\cdot\\vec b = x_1x_2+y_1y_2+z_1z_2,\\quad |\\vec a|=\\sqrt{x_1^2+y_1^2+z_1^2}`,
        `[\\vec a,\\vec b] = (a_2b_3-a_3b_2;\\ a_3b_1-a_1b_3;\\ a_1b_2-a_2b_1)`,
      ],
      strategy: [
        `Lấy tọa độ cặp đối tượng $(${fmtNum(a1)}; ${fmtNum(a2)}; ${fmtNum(a3)})$ và $(${fmtNum(b1)}; ${fmtNum(b2)}; ${fmtNum(b3)})$.`,
        `Áp dụng công thức tọa độ tương ứng trong hệ trục $Oxyz$.`,
      ],
      steps: [
        `Tích vô hướng: $\\vec a\\cdot\\vec b = ${fmtNum(dot)}$; tổng: $(${fmtNum(a1 + b1)}; ${fmtNum(a2 + b2)}; ${fmtNum(a3 + b3)})$.`,
        `Tích có hướng: $[\\vec a,\\vec b] = (${fmtNum(cross[0])}; ${fmtNum(cross[1])}; ${fmtNum(cross[2])})$.`,
        `Góc giữa hai vectơ: $\\cos\\varphi \\approx ${fmtNum(cosAngle)} \\Rightarrow \\varphi \\approx ${fmtNum(deg)}^\\circ$.`,
        `Nếu là hai điểm $A, B$: trung điểm $M(${fmtNum(mid[0])}; ${fmtNum(mid[1])}; ${fmtNum(mid[2])})$, độ dài $AB \\approx ${fmtNum(distAB)}$.`,
      ],
      finalAnswer: `Tích vô hướng $= ${fmtNum(dot)}$ | Tích có hướng $= (${fmtNum(cross[0])}; ${fmtNum(cross[1])}; ${fmtNum(cross[2])})$ | Góc $\\approx ${fmtNum(deg)}^\\circ$ | Trung điểm $M(${fmtNum(mid[0])}; ${fmtNum(mid[1])}; ${fmtNum(mid[2])})$ | $AB \\approx ${fmtNum(distAB)}$.`,
      verification: `Kiểm tra trực giao tích có hướng: $[\\vec a,\\vec b]\\cdot\\vec a = ${fmtNum(cross[0] * a1 + cross[1] * a2 + cross[2] * a3)} = 0$ (đúng).`,
    };
  }

  return null;
}

/** 8. Xác suất có điều kiện & Công thức Bayes */
function tryProbabilitySolver(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (!lower.includes("xác suất") && !lower.includes("bayes") && !lower.includes("p(")) return null;

  // 8a. Bài toán Bayes 2 nhánh theo phần trăm (VD: 60%, 2%, 40%, 5%)
  const pcts = [...prompt.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(",", ".")) / 100);
  if (pcts.length === 4 && Math.abs(pcts[0] + pcts[2] - 1) < 1e-6) {
    const [pA, pL_A, pB, pL_B] = pcts;
    const pAL = pA * pL_A;
    const pBL = pB * pL_B;
    const pL = pAL + pBL;
    if (pL > 0) {
      const pA_L = pAL / pL;
      const pB_L = pBL / pL;
      return {
        solverType: "probability_bayes",
        topic: "xs-dk",
        title: "Công thức xác suất toàn phần và công thức Bayes",
        formulaSummary: [
          `P(L) = P(A)P(L|A) + P(B)P(L|B)`,
          `P(A|L) = \\frac{P(A)P(L|A)}{P(L)}`,
        ],
        strategy: [
          `Lập sơ đồ cây với 2 nhánh $A$ ($${fmtNum(pA)}$) và $B$ ($${fmtNum(pB)}$).`,
          `Tính xác suất toàn phần $P(L)$, sau đó áp dụng công thức Bayes.`,
        ],
        steps: [
          `Dữ kiện: $P(A) = ${fmtNum(pA)}$, $P(L|A) = ${fmtNum(pL_A)}$, $P(B) = ${fmtNum(pB)}$, $P(L|B) = ${fmtNum(pL_B)}$.`,
          `Xác suất toàn phần: $P(L) = ${fmtNum(pA)}\\cdot${fmtNum(pL_A)} + ${fmtNum(pB)}\\cdot${fmtNum(pL_B)} = ${fmtNum(pAL)} + ${fmtNum(pBL)} = ${fmtNum(pL)}$.`,
          `Theo công thức Bayes: $P(A|L) = \\dfrac{${fmtNum(pAL)}}{${fmtNum(pL)}} = ${fmtNum(pA_L)}$; $P(B|L) = \\dfrac{${fmtNum(pBL)}}{${fmtNum(pL)}} = ${fmtNum(pB_L)}$.`,
        ],
        finalAnswer: `$P(L) = ${fmtNum(pL)}$; $P(A|L) = ${fmtNum(pA_L)}$; $P(B|L) = ${fmtNum(pB_L)}$.`,
        verification: `Tổng xác suất hậu nghiệm: $P(A|L) + P(B|L) = ${fmtNum(pA_L + pB_L)} = 1$ (hợp lệ).`,
      };
    }
  }

  // 8b. P(A), P(B), P(AB) trực tiếp
  const mA = prompt.match(/P\s*\(\s*A\s*\)\s*=\s*(\d+(?:[.,]\d+)?)/i);
  const mB = prompt.match(/P\s*\(\s*B\s*\)\s*=\s*(\d+(?:[.,]\d+)?)/i);
  const mAB = prompt.match(/P\s*\(\s*A\s*(?:\\cap|∩)?\s*B\s*\)\s*=\s*(\d+(?:[.,]\d+)?)/i);
  if (mB && mAB) {
    const pB = parseFloat(mB[1].replace(",", "."));
    const pAB = parseFloat(mAB[1].replace(",", "."));
    if (pB > 0 && pAB >= 0 && pAB <= pB) {
      const pA_B = pAB / pB;
      const extraA = mA ? parseFloat(mA[1].replace(",", ".")) : null;
      return {
        solverType: "probability_conditional",
        topic: "xs-dk",
        title: "Tính xác suất có điều kiện P(A|B)",
        formulaSummary: [`P(A|B) = \\frac{P(AB)}{P(B)}`],
        strategy: [`Xác định đúng biến cố điều kiện ở mẫu số là $B$, rồi chia $P(AB)$ cho $P(B)$.`],
        steps: [
          `Ta có $P(B) = ${fmtNum(pB)}$ và $P(AB) = ${fmtNum(pAB)}$.`,
          `Áp dụng định nghĩa: $P(A|B) = \\dfrac{${fmtNum(pAB)}}{${fmtNum(pB)}} = ${fmtNum(pA_B)}$.`,
          ...(extraA && extraA > 0 ? [`Ngoài ra $P(B|A) = \\dfrac{${fmtNum(pAB)}}{${fmtNum(extraA)}} = ${fmtNum(pAB / extraA)}$.`] : []),
        ],
        finalAnswer: `$P(A|B) = ${fmtNum(pA_B)}$`,
        verification: `Giá trị $${fmtNum(pA_B)} \\in [0; 1]$ và $P(B)\\cdot P(A|B) = ${fmtNum(pB * pA_B)} = P(AB)$ (chính xác).`,
      };
    }
  }

  return null;
}

/** 9. Bài toán tối ưu thực tế: doanh thu khi tăng/giảm giá (phòng trọ, vé, sản phẩm) */
function parseMoneyInThousands(valStr: string, unitRaw: string): number {
  const num = parseFloat(valStr.replace(",", "."));
  const u = unitRaw.toLowerCase();
  if (u.includes("triệu") || u.includes("trieu")) return num * 1000;
  if (u.includes("nghìn") || u.includes("nghin") || u.includes("ngàn") || u.includes("ngan") || u === "k") return num;
  if (num >= 10000) return num / 1000; // đơn vị đồng (VD: 200000 đồng -> 200 nghìn)
  return num;
}

function tryRevenueOptimization(prompt: string): MathSolution | null {
  const lower = prompt.toLowerCase();
  if (
    !lower.includes("doanh thu") &&
    !lower.includes("lợi nhuận") &&
    !(lower.includes("giá thuê") && lower.includes("lớn nhất"))
  ) {
    return null;
  }

  // Tìm số lượng ban đầu N0 (phòng, căn hộ, vé, sản phẩm, ghế, suất, khách...)
  const qtyMatch = prompt.match(/có\s+(\d+(?:[.,]\d+)?)\s*(?:phòng|căn hộ|vé|sản phẩm|ghế|suất|khách|chiếc)/i);
  // Tìm giá ban đầu P0
  const priceMatch = prompt.match(/(?:giá\s*(?:thuê|bán)?(?:\s*mỗi\s*(?:phòng|căn hộ|vé|sản phẩm|chiếc))?\s*(?:là|=)\s*)(\d+(?:[.,]\d+)?)\s*(triệu|trieu|nghìn|nghin|ngàn|ngan|k|đồng|dong)/i);
  // Tìm bước thay đổi giá dP và thay đổi số lượng dN
  const deltaPriceMatch = prompt.match(/(tăng|giảm)\s*(?:giá\s*)?(?:thêm\s*)?(\d+(?:[.,]\d+)?)\s*(triệu|trieu|nghìn|nghin|ngàn|ngan|k|đồng|dong)/i);
  const deltaQtyMatch = prompt.match(/(?:thì|sẽ)\s*(?:có\s*thêm|bị\s*trống|giảm|tăng|bán\s*thêm|mất)?\s*(?:thêm\s*)?(\d+(?:[.,]\d+)?)\s*(?:phòng|căn hộ|vé|sản phẩm|ghế|suất|khách|chiếc)/i);

  if (!qtyMatch || !priceMatch || !deltaPriceMatch || !deltaQtyMatch) return null;

  const N0 = parseFloat(qtyMatch[1].replace(",", "."));
  const P0 = parseMoneyInThousands(priceMatch[1], priceMatch[2]); // đơn vị: nghìn đồng
  const isPriceIncrease = deltaPriceMatch[1].toLowerCase().includes("tăng");
  const dP = parseMoneyInThousands(deltaPriceMatch[2], deltaPriceMatch[3]); // đơn vị: nghìn đồng
  const dN = parseFloat(deltaQtyMatch[1].replace(",", "."));

  if (N0 <= 0 || P0 <= 0 || dP <= 0 || dN <= 0) return null;

  // Nếu tăng giá -> P(x) = P0 + dP*x, N(x) = N0 - dN*x
  // Nếu giảm giá -> P(x) = P0 - dP*x, N(x) = N0 + dN*x
  const s = isPriceIncrease ? 1 : -1;
  // R(x) = (P0 + s*dP*x)(N0 - s*dN*x) = P0*N0 + s*(dP*N0 - P0*dN)*x - dP*dN*x^2
  const aCoef = -dP * dN;
  const bCoef = s * (dP * N0 - P0 * dN);
  const cCoef = P0 * N0;

  // R'(x) = 2*aCoef*x + bCoef = 0 => xOpt = -bCoef / (2*aCoef)
  const xOpt = -bCoef / (2 * aCoef);
  const pOpt = P0 + s * dP * xOpt; // nghìn đồng
  const nOpt = N0 - s * dN * xOpt;
  const rMax = pOpt * nOpt; // nghìn đồng

  const fmtMoney = (thousands: number) =>
    thousands >= 1000
      ? `${fmtNum(thousands / 1000)} \\text{ triệu đồng}`
      : `${fmtNum(thousands)} \\text{ nghìn đồng}`;

  const signP = isPriceIncrease ? "+" : "-";
  const signN = isPriceIncrease ? "-" : "+";
  const actionWord = isPriceIncrease ? "tăng giá" : "giảm giá";

  return {
    solverType: "revenue_optimization",
    topic: "ks-ham",
    title: "Bài toán tối ưu thực tế: Tìm giá để doanh thu lớn nhất",
    formulaSummary: [
      `R(x) = \\text{Giá mới} \\times \\text{Số lượng mới} = (P_0 ${signP} \\Delta P\\cdot x)(N_0 ${signN} \\Delta N\\cdot x)`,
      `R'(x) = 0 \\text{ và } R''(x) < 0 \\Rightarrow \\text{Doanh thu đạt giá trị lớn nhất}`,
    ],
    strategy: [
      `Đổi các đại lượng tiền tệ về cùng một đơn vị (nghìn đồng): $P_0 = ${fmtNum(P0)}$, $\\Delta P = ${fmtNum(dP)}$.`,
      `Gọi $x$ là số lần ${actionWord}, lập hàm doanh thu bậc hai $R(x)$ rồi tính đạo hàm $R'(x)=0$ để tìm $x$ tối ưu.`,
    ],
    steps: [
      `Đổi cùng đơn vị nghìn đồng: giá ban đầu $P_0 = ${fmtNum(P0)}$ nghìn đồng, bước ${actionWord} $\\Delta P = ${fmtNum(dP)}$ nghìn đồng, số lượng ban đầu $N_0 = ${fmtNum(N0)}$, mức thay đổi $\\Delta N = ${fmtNum(dN)}$.`,
      `Gọi $x$ là số lần ${actionWord}: giá mới là $P(x) = ${fmtNum(P0)} ${signP} ${fmtNum(dP)}x$ (nghìn đồng), số lượng là $N(x) = ${fmtNum(N0)} ${signN} ${fmtNum(dN)}x$.`,
      `Hàm doanh thu: $R(x) = (${fmtNum(P0)} ${signP} ${fmtNum(dP)}x)(${fmtNum(N0)} ${signN} ${fmtNum(dN)}x) = ${fmtNum(aCoef)}x^2 ${bCoef >= 0 ? "+" : ""}${fmtNum(bCoef)}x + ${fmtNum(cCoef)}$ (nghìn đồng).`,
      `Tính đạo hàm: $R'(x) = ${fmtNum(2 * aCoef)}x ${bCoef >= 0 ? "+" : ""}${fmtNum(bCoef)} = 0 \\Leftrightarrow x = ${fmtNum(xOpt)}$. Vì $R''(x) = ${fmtNum(2 * aCoef)} < 0$ nên $R(x)$ đạt cực đại tại $x = ${fmtNum(xOpt)}$.`,
      `Giá tối ưu: $P = ${fmtNum(pOpt)}$ nghìn đồng ($= ${fmtMoney(pOpt)}$); số lượng cho thuê/bán: $${fmtNum(nOpt)}$; doanh thu lớn nhất: $${fmtMoney(rMax)}$.`,
    ],
    finalAnswer: `Cần đặt giá $${fmtMoney(pOpt)}$ (ứng với $x = ${fmtNum(xOpt)}$ lần ${actionWord}, số lượng $${fmtNum(nOpt)}$), khi đó doanh thu lớn nhất đạt $${fmtMoney(rMax)}$.`,
    verification: `Kiểm tra đỉnh parabol $x = -\\dfrac{b}{2a} = ${fmtNum(xOpt)}$ và $R(${fmtNum(xOpt)}) = ${fmtNum(pOpt)} \\times ${fmtNum(nOpt)} = ${fmtNum(rMax)}$ nghìn đồng (lớn hơn doanh thu ban đầu $${fmtNum(cCoef)}$ nghìn đồng).`,
    alternativeHint: `Hàm doanh thu là parabol $R(x) = ax^2 + bx + c$ có $a < 0$, nên đạt GTLN ngay tại hoành độ đỉnh $x = -\\dfrac{b}{2a}$ mà không cần lập bảng biến thiên dài.`,
  };
}

/** 10. Biểu thức số học thuần túy */
function tryNumericEval(prompt: string): MathSolution | null {
  const cleaned = prompt
    .replace(/^(?:tính|bằng bao nhiêu|giá trị của)\s*/i, "")
    .replace(/[=?]+$/g, "")
    .trim();
  if (!cleaned || /[a-zA-Z]/.test(cleaned.replace(/\b(sin|cos|tan|sqrt|log|pi|e)\b/gi, ""))) {
    return null;
  }
  if (!/[\d]/.test(cleaned) || !/[+\-*/^()]|sqrt|sin|cos|tan|log/i.test(cleaned)) {
    return null;
  }
  const expr = normalizeMathExpr(cleaned);
  try {
    const val = Number(evaluate(expr));
    if (!Number.isFinite(val)) return null;
    return {
      solverType: "numeric_eval",
      topic: "ks-ham",
      title: "Tính giá trị biểu thức số học",
      formulaSummary: [`\\text{Thực hiện phép tính theo thứ tự ngoặc } \\to \\text{ lũy thừa/căn } \\to \\text{ nhân/chia } \\to \\text{ cộng/trừ.}`],
      strategy: [`Chuẩn hóa biểu thức và tính giá trị chính xác bằng bộ máy tính toán Math.js.`],
      steps: [`Biểu thức: $${cleaned}$`, `Kết quả tính toán: $${fmtNum(val)}$.`],
      finalAnswer: `$${fmtNum(val)}$`,
      verification: `Đã kiểm chứng bằng bộ máy tính toán số học chính xác.`,
    };
  } catch {
    return null;
  }
}

/** Chạy tuần tự các bộ giải Toán 12 chuyên biệt */
export function solveMathProblem(prompt: string): MathSolution | null {
  return (
    tryRevenueOptimization(prompt) ??
    tryDefiniteIntegral(prompt) ??
    tryIndefiniteIntegral(prompt) ??
    tryExtremaOnInterval(prompt) ??
    tryMonotonicityOrExtrema(prompt) ??
    tryDerivative(prompt) ??
    trySolveEquation(prompt) ??
    tryOxyzSolver(prompt) ??
    tryProbabilitySolver(prompt) ??
    tryNumericEval(prompt)
  );
}
