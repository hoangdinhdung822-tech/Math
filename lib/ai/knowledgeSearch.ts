import knowledgeBaseRaw from "../data/knowledgeBase.json";
import { QUESTIONS } from "../data/questions";
import { LESSONS, topicShortName } from "../data/lessons";
import { FORMULAS } from "../data/formulas";
import type { FormulaEntry, Lesson, Question, TopicId } from "../types";

export interface KnowledgeEntry {
  id: string;
  chapter: TopicId;
  topic: string;
  problemType: string;
  title: string;
  keywords: string[];
  formulas: string[];
  steps: string[];
  example: {
    problem: string;
    solution: string;
    answer: string;
  };
  commonError: string;
  alternativeMethod?: string;
}

export const KNOWLEDGE_BASE: KnowledgeEntry[] = knowledgeBaseRaw as KnowledgeEntry[];

const SYNONYM_MAP: [RegExp, string][] = [
  [/\bgtln\b/g, "gia tri lon nhat max"],
  [/\bgtnn\b/g, "gia tri nho nhat min"],
  [/\btcd\b/g, "tiem can dung"],
  [/\btcn\b/g, "tiem can ngang"],
  [/\btcx\b/g, "tiem can xien"],
  [/\bvtpt\b/g, "vecto phap tuyen"],
  [/\bvtcp\b/g, "vecto chi phuong"],
  [/\bbbt\b/g, "bang bien thien"],
  [/\btxd\b/g, "tap xac dinh"],
  [/\bptmp\b/g, "phuong trinh mat phang"],
  [/\bptdt\b/g, "phuong trinh duong thang"],
  [/\bptmc\b/g, "phuong trinh mat cau"],
  [/\bxsdk\b/g, "xac suat dieu kien"],
  [/\\int/g, "tich phan nguyen ham"],
  [/\\vec/g, "vecto"],
];

export function normalizeVietnamese(input: string): string {
  let s = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
  for (const [re, rep] of SYNONYM_MAP) {
    s = s.replace(re, rep);
  }
  return s.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function tokenize(text: string): string[] {
  const stop = new Set([
    "la", "cua", "va", "voi", "cho", "tim", "tinh", "hay", "mot", "cac", "sau", "day",
    "bang", "bao", "nhieu", "trong", "tren", "khi", "thi", "co", "khong", "duoc", "nhu",
    "the", "nao", "gi", "giup", "toi", "em", "bai", "toan", "ham", "so", "giai",
  ]);
  return normalizeVietnamese(text)
    .split(" ")
    .filter((w) => w.length >= 2 && !stop.has(w));
}

function jaccardAndOverlap(qTokens: string[], docTokens: string[]): number {
  if (qTokens.length === 0 || docTokens.length === 0) return 0;
  const docSet = new Set(docTokens);
  let hits = 0;
  for (const t of qTokens) {
    if (docSet.has(t)) hits++;
  }
  const recall = hits / qTokens.length;
  const union = new Set([...qTokens, ...docTokens]).size;
  const jaccard = union > 0 ? hits / union : 0;
  return recall * 0.72 + jaccard * 0.28;
}

export interface SearchResult {
  matchedQuestion: { question: Question; score: number } | null;
  matchedKnowledge: { entry: KnowledgeEntry; score: number } | null;
  relatedFormulas: FormulaEntry[];
  relatedLesson: Lesson | null;
  detectedTopic: TopicId | null;
}

export function searchKnowledge(query: string): SearchResult {
  const normQuery = normalizeVietnamese(query);
  const qTokens = tokenize(query);

  // 1. Tìm câu hỏi khớp trong ngân hàng 111+ câu hỏi
  let bestQ: { question: Question; score: number } | null = null;
  for (const q of QUESTIONS) {
    const idNorm = q.id.toLowerCase();
    if (normQuery === idNorm || normQuery.includes(` ${idNorm} `) || normQuery.startsWith(`${idNorm} `)) {
      bestQ = { question: q, score: 1 };
      break;
    }
    const qTextNorm = normalizeVietnamese(q.text);
    // Kiểm tra khớp chuỗi dài hoặc độ tương đồng token cao
    if (normQuery.length >= 18 && (qTextNorm.includes(normQuery) || normQuery.includes(qTextNorm))) {
      bestQ = { question: q, score: 0.95 };
      break;
    }
    const docTokens = tokenize(`${q.text} ${q.kind}`);
    const sim = jaccardAndOverlap(qTokens, docTokens);
    // Kiểm tra thêm độ khớp các số liệu trong đề để tránh ghép nhầm bài toán khác số
    const qNums = (query.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join(",");
    const docNums = (q.text.match(/-?\d+(?:[.,]\d+)?/g) ?? []).join(",");
    const numBonus = qNums.length > 0 && qNums === docNums ? 0.22 : qNums.length > 0 && docNums.length > 0 ? -0.18 : 0;
    const finalScore = Math.max(0, Math.min(1, sim + numBonus));
    if (finalScore > (bestQ?.score ?? 0)) {
      bestQ = { question: q, score: finalScore };
    }
  }
  if (bestQ && bestQ.score < 0.68) {
    bestQ = null;
  }

  // 2. Tìm mục kiến thức trong knowledgeBase.json
  let bestKB: { entry: KnowledgeEntry; score: number } | null = null;
  for (const entry of KNOWLEDGE_BASE) {
    let keywordScore = 0;
    for (const kw of entry.keywords) {
      const kwNorm = normalizeVietnamese(kw);
      if (kwNorm && normQuery.includes(kwNorm)) {
        keywordScore += kwNorm.includes(" ") ? 0.38 : 0.22;
      }
    }
    const docTokens = tokenize(`${entry.title} ${entry.topic} ${entry.problemType} ${entry.keywords.join(" ")}`);
    const tokenScore = jaccardAndOverlap(qTokens, docTokens);
    const total = Math.min(1, keywordScore + tokenScore * 0.55);
    if (total > (bestKB?.score ?? 0)) {
      bestKB = { entry, score: total };
    }
  }
  if (bestKB && bestKB.score < 0.28) {
    bestKB = null;
  }

  const detectedTopic: TopicId | null = bestQ?.question.topic ?? bestKB?.entry.chapter ?? null;
  const relatedLesson = detectedTopic ? LESSONS.find((l) => l.topic === detectedTopic) ?? null : null;
  const relatedFormulas = detectedTopic
    ? FORMULAS.filter((f) => f.topic === detectedTopic).slice(0, 4)
    : [];

  return {
    matchedQuestion: bestQ,
    matchedKnowledge: bestKB,
    relatedFormulas,
    relatedLesson,
    detectedTopic,
  };
}

export function getSimilarQuestions(topic: TopicId, excludeId?: string, limit = 2): Question[] {
  const pool = QUESTIONS.filter((q) => q.topic === topic && q.id !== excludeId);
  const th = pool.find((q) => q.level === "TH");
  const vd = pool.find((q) => q.level === "VD" || q.level === "VDC");
  const picked: Question[] = [];
  if (th) picked.push(th);
  if (vd && vd.id !== th?.id) picked.push(vd);
  for (const q of pool) {
    if (picked.length >= limit) break;
    if (!picked.some((p) => p.id === q.id)) picked.push(q);
  }
  return picked.slice(0, limit);
}

export function topicDisplayName(topic: TopicId): string {
  return topicShortName[topic];
}
