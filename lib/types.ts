export type TopicId =
  | "ks-ham"
  | "oxyz-vecto"
  | "so-dac-trung"
  | "nguyen-ham-tp"
  | "oxyz-pt"
  | "xs-dk"
  | "toan10-bpt"
  | "toan10-oxy"
  | "toan11-luong-cap"
  | "toan11-kg";
export type Level = "NB" | "TH" | "VD" | "VDC";
export type QType = "mcq" | "tf" | "short";

export const LEVEL_LABEL: Record<Level, string> = {
  NB: "Nhận biết",
  TH: "Thông hiểu",
  VD: "Vận dụng",
  VDC: "Vận dụng cao",
};
export const TYPE_LABEL: Record<QType, string> = { mcq: "Trắc nghiệm", tf: "Đúng/Sai", short: "Trả lời ngắn" };

export interface Question {
  id: string;
  topic: TopicId;
  kind: string; // dạng toán
  level: Level;
  type: QType;
  text: string; // LaTeX inline với $...$
  options?: string[]; // mcq
  answer?: number; // mcq: chỉ số đáp án đúng
  statements?: { text: string; truth: boolean }[]; // tf
  shortAnswer?: number; // short: giá trị số
  solution: string;
  commonError?: string;
  custom?: boolean;
}

export type Answer = number | null | (boolean | null)[] | string;

export interface AttemptItem {
  qid: string;
  topic: TopicId;
  level: Level;
  kind: string;
  type: QType;
  fraction: number; // 0..1
  weight: number; // điểm tối đa của câu
  timeSec: number;
  answer: Answer;
  skipped: boolean;
}

export interface Attempt {
  id: string;
  ts: number;
  mode: "practice" | "exam" | "challenge";
  title: string;
  durationSec: number;
  items: AttemptItem[];
}

export interface Lesson {
  topic: TopicId;
  title: string;
  short: string;
  summary: string[];
  definitions: { term: string; text: string }[];
  formulas: { name: string; latex: string }[];
  mindmap: { root: string; branches: { label: string; children: string[] }[] };
  types: { name: string; method: string[]; exampleProblem: string; exampleSolution: string[] }[];
  mistakes: string[];
  tips: string[];
}

export interface FormulaEntry {
  id: string;
  topic: TopicId;
  name: string;
  latex: string;
  condition: string;
  symbols: string;
  example: string;
  usedIn: string;
}
