import type { Attempt, TopicId } from "./types";
import { TOPIC_ORDER, topicShortName } from "./data/lessons";

export interface TopicStat {
  topic: TopicId;
  name: string;
  attempted: number;
  correctEquiv: number;
  accuracy: number; // 0..100, null if attempted === 0
  hasData: boolean;
  avgTimeSec: number;
}

export interface KindErrorStat {
  topic: TopicId;
  kind: string;
  attempts: number;
  misses: number;
  errorRate: number;
}

export interface AnalyticsSummary {
  totalAttempts: number;
  totalQuestions: number;
  avgScore10: number | null;
  accuracyPct: number | null;
  avgTimePerQuestionSec: number | null;
  topicStats: TopicStat[];
  strongTopics: TopicStat[];
  weakTopics: TopicStat[];
  frequentErrors: KindErrorStat[];
  progressSeries: { label: string; score10: number; accuracy: number; ts: number }[];
  roadmap: { priority: "high" | "medium" | "low"; topic: TopicId; title: string; action: string; reason: string }[];
  narrative: string;
}

export function computeAnalytics(attempts: Attempt[]): AnalyticsSummary {
  const topicMap = new Map<TopicId, { attempted: number; fracSum: number; timeSum: number }>();
  TOPIC_ORDER.forEach((t) => topicMap.set(t, { attempted: 0, fracSum: 0, timeSum: 0 }));

  const kindMap = new Map<string, { topic: TopicId; kind: string; attempts: number; misses: number }>();
  let totalQuestions = 0;
  let totalFrac = 0;
  let totalTime = 0;

  const progressSeries: { label: string; score10: number; accuracy: number; ts: number }[] = [];

  const sorted = [...attempts].sort((a, b) => a.ts - b.ts);

  for (const att of sorted) {
    let earned = 0;
    let maxW = 0;
    let attFrac = 0;
    for (const it of att.items) {
      totalQuestions += 1;
      totalFrac += it.fraction;
      totalTime += it.timeSec;
      earned += it.fraction * it.weight;
      maxW += it.weight;
      attFrac += it.fraction;

      const cur = topicMap.get(it.topic);
      if (cur) {
        cur.attempted += 1;
        cur.fracSum += it.fraction;
        cur.timeSum += it.timeSec;
      }

      const key = `${it.topic}::${it.kind}`;
      const kcur = kindMap.get(key) ?? { topic: it.topic, kind: it.kind, attempts: 0, misses: 0 };
      kcur.attempts += 1;
      if (it.fraction < 1) kcur.misses += 1;
      kindMap.set(key, kcur);
    }

    const score10 = maxW > 0 ? Math.round((earned / maxW) * 100) / 10 : 0;
    const accuracy = att.items.length > 0 ? Math.round((attFrac / att.items.length) * 100) : 0;
    const d = new Date(att.ts);
    progressSeries.push({
      label: `${d.getDate()}/${d.getMonth() + 1}`,
      score10,
      accuracy,
      ts: att.ts,
    });
  }

  const topicStats: TopicStat[] = TOPIC_ORDER.map((t) => {
    const v = topicMap.get(t)!;
    return {
      topic: t,
      name: topicShortName[t],
      attempted: v.attempted,
      correctEquiv: Math.round(v.fracSum * 10) / 10,
      accuracy: v.attempted > 0 ? Math.round((v.fracSum / v.attempted) * 100) : 0,
      hasData: v.attempted > 0,
      avgTimeSec: v.attempted > 0 ? Math.round(v.timeSum / v.attempted) : 0,
    };
  });

  const withData = topicStats.filter((s) => s.hasData);
  const strongTopics = withData.filter((s) => s.accuracy >= 75).sort((a, b) => b.accuracy - a.accuracy);
  const weakTopics = withData.filter((s) => s.accuracy < 65).sort((a, b) => a.accuracy - b.accuracy);

  const frequentErrors: KindErrorStat[] = [...kindMap.values()]
    .filter((k) => k.misses > 0)
    .map((k) => ({ ...k, errorRate: Math.round((k.misses / k.attempts) * 100) }))
    .sort((a, b) => b.misses - a.misses || b.errorRate - a.errorRate)
    .slice(0, 6);

  const avgScore10 =
    progressSeries.length > 0
      ? Math.round((progressSeries.reduce((s, p) => s + p.score10, 0) / progressSeries.length) * 10) / 10
      : null;
  const accuracyPct = totalQuestions > 0 ? Math.round((totalFrac / totalQuestions) * 100) : null;
  const avgTimePerQuestionSec = totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : null;

  // Xây dựng lộ trình cá nhân hóa dựa trên dữ liệu thực tế
  const roadmap: AnalyticsSummary["roadmap"] = [];
  for (const w of weakTopics.slice(0, 2)) {
    roadmap.push({
      priority: "high",
      topic: w.topic,
      title: `Củng cố: ${w.name}`,
      action: `Ôn lại lý thuyết trọng tâm và làm ít nhất 5–10 câu Nhận biết & Thông hiểu chuyên đề ${w.name} trước khi chuyển sang Vận dụng.`,
      reason: `Tỉ lệ chính xác hiện tại là ${w.accuracy}% (${w.attempted} câu đã làm).`,
    });
  }
  const untouched = topicStats.filter((s) => !s.hasData);
  for (const u of untouched.slice(0, 2)) {
    roadmap.push({
      priority: "medium",
      topic: u.topic,
      title: `Khởi động: ${u.name}`,
      action: `Đọc tóm tắt lý thuyết và làm bài luyện tập cơ bản để hệ thống có dữ liệu đánh giá năng lực.`,
      reason: `Chưa có dữ liệu luyện tập cho chuyên đề này.`,
    });
  }
  for (const s of strongTopics.slice(0, 1)) {
    roadmap.push({
      priority: "low",
      topic: s.topic,
      title: `Nâng cao: ${s.name}`,
      action: `Thử sức các câu Vận dụng – Vận dụng cao và câu Trả lời ngắn để tối ưu tốc độ giải.`,
      reason: `Bạn đang đạt ${s.accuracy}% ở chuyên đề này.`,
    });
  }

  let narrative = "";
  if (totalQuestions === 0) {
    narrative =
      "Chưa có dữ liệu bài làm thực tế. Hãy hoàn thành ít nhất một bài luyện tập hoặc đề thi thử để MATHVERSE AI phân tích điểm mạnh, lỗ hổng kiến thức và đề xuất lộ trình ôn tập phù hợp cho bạn.";
  } else {
    const parts: string[] = [];
    if (strongTopics.length > 0) {
      parts.push(
        `Bạn đang làm tốt chuyên đề ${strongTopics.map((s) => `${s.name} (${s.accuracy}%)`).join(", ")}`
      );
    }
    if (weakTopics.length > 0) {
      parts.push(
        `nhưng còn gặp khó khăn ở ${weakTopics.map((w) => `${w.name} (${w.accuracy}%)`).join(", ")}`
      );
    }
    if (parts.length === 0) {
      parts.push(`Tỉ lệ chính xác tổng thể của bạn hiện đạt ${accuracyPct}% trên ${totalQuestions} câu đã làm`);
    }
    let rec = "";
    if (weakTopics[0]) {
      rec = ` Hệ thống đề xuất ôn lại lý thuyết và luyện tập các câu cơ bản chuyên đề ${weakTopics[0].name} trước khi chuyển sang dạng vận dụng.`;
    } else if (untouched[0]) {
      rec = ` Hệ thống đề xuất mở rộng sang chuyên đề chưa luyện là ${untouched[0].name} để phủ đều kiến thức Toán 12.`;
    } else {
      rec = ` Bạn có thể tăng cường làm đề thi thử 90 phút để rèn kỹ năng phân bổ thời gian.`;
    }
    narrative = parts.join(" ") + "." + rec;
  }

  return {
    totalAttempts: attempts.length,
    totalQuestions,
    avgScore10,
    accuracyPct,
    avgTimePerQuestionSec,
    topicStats,
    strongTopics,
    weakTopics,
    frequentErrors,
    progressSeries,
    roadmap,
    narrative,
  };
}
