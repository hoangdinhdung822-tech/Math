"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Award, Flame, Medal, RotateCw, Swords, Timer, Trophy, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import { gradeAnswer, shuffle, weightOf } from "@/lib/grading";
import type { Answer, Question } from "@/lib/types";
import { TOPIC_META, TOPIC_ORDER, topicShortName } from "@/lib/data/lessons";
import { QuestionCard } from "@/components/QuestionCard";

type Mode = "hub" | "daily10" | "wheel" | "speed" | "arena";

export default function ChallengePage() {
  const { allQuestions, data, level, badges, recordAttempt, addXp, getLeaderboard } = useStore();
  const [mode, setMode] = useState<Mode>("hub");

  // Daily 10
  const [dailyQs, setDailyQs] = useState<Question[]>([]);
  const [dailyAns, setDailyAns] = useState<Record<string, Answer>>({});
  const [dailyDone, setDailyDone] = useState(false);

  // Spin Wheel
  const [spinning, setSpinning] = useState(false);
  const [wheelDeg, setWheelDeg] = useState(0);
  const [wheelQ, setWheelQ] = useState<Question | null>(null);
  const [wheelAns, setWheelAns] = useState<Answer | undefined>();
  const [wheelChecked, setWheelChecked] = useState(false);

  // Speed 60s & Arena
  const [rapidPool, setRapidPool] = useState<Question[]>([]);
  const [rapidIdx, setRapidIdx] = useState(0);
  const [rapidScore, setRapidScore] = useState(0);
  const [rapidTime, setRapidTime] = useState(60);
  const [rapidOver, setRapidOver] = useState(false);
  const [celebrate, setCelebrate] = useState<string | null>(null);

  const mcqOnly = useMemo(() => allQuestions.filter((q) => q.type === "mcq"), [allQuestions]);
  const leaderboard = getLeaderboard();

  useEffect(() => {
    if (mode !== "speed" || rapidOver) return;
    const t = setInterval(() => {
      setRapidTime((s) => {
        if (s <= 1) {
          setRapidOver(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [mode, rapidOver]);

  const startDaily10 = () => {
    const todaySeed = Number(new Date().toISOString().slice(0, 10).replace(/-/g, ""));
    setDailyQs(shuffle(allQuestions, todaySeed).slice(0, 10));
    setDailyAns({});
    setDailyDone(false);
    setMode("daily10");
  };

  const submitDaily10 = () => {
    setDailyDone(true);
    const items = dailyQs.map((q) => ({
      qid: q.id,
      topic: q.topic,
      level: q.level,
      kind: q.kind,
      type: q.type,
      fraction: gradeAnswer(q, dailyAns[q.id]),
      weight: weightOf(q.type),
      timeSec: 30,
      answer: dailyAns[q.id] ?? null,
      skipped: dailyAns[q.id] === undefined,
    }));
    const right = items.filter((i) => i.fraction === 1).length;
    recordAttempt(
      { id: `daily_${Date.now()}`, ts: Date.now(), mode: "challenge", title: "Thử thách 10 câu hôm nay", durationSec: 300, items },
      40
    );
    addXp(0, true);
    setCelebrate(`Hoàn thành Thử thách 10 câu! Đúng ${right}/10 câu • +40 XP thưởng`);
  };

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelQ(null);
    setWheelAns(undefined);
    setWheelChecked(false);
    const idx = Math.floor(Math.random() * TOPIC_ORDER.length);
    const nextDeg = wheelDeg + 1080 + idx * 60 + 30;
    setWheelDeg(nextDeg);
    setTimeout(() => {
      const pickedTopic = TOPIC_ORDER[idx];
      const candidates = allQuestions.filter((q) => q.topic === pickedTopic);
      const q = candidates[Math.floor(Math.random() * candidates.length)] ?? allQuestions[0];
      setWheelQ(q);
      setSpinning(false);
    }, 1200);
  };

  const startRapid = (m: "speed" | "arena") => {
    setRapidPool(shuffle(mcqOnly));
    setRapidIdx(0);
    setRapidScore(0);
    setRapidTime(60);
    setRapidOver(false);
    setMode(m);
  };

  const answerRapid = (optIdx: number) => {
    const q = rapidPool[rapidIdx];
    if (!q || rapidOver) return;
    const ok = q.answer === optIdx;
    if (ok) {
      setRapidScore((s) => s + 1);
      addXp(15);
      if (rapidIdx + 1 >= rapidPool.length) {
        setRapidOver(true);
        setCelebrate(`Xuất sắc! Bạn trả lời đúng ${rapidScore + 1} câu liên tiếp!`);
      } else {
        setRapidIdx((i) => i + 1);
      }
    } else if (mode === "arena") {
      setRapidOver(true);
      setCelebrate(`Kết thúc Đấu trường với chuỗi ${rapidScore} câu đúng!`);
    } else {
      setRapidIdx((i) => (i + 1 < rapidPool.length ? i + 1 : i));
    }
  };

  const xpInLevel = data.xp % 200;

  return (
    <div className="space-y-6 animate-fadeUp">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Trophy className="h-6 w-6 text-amber-400" />
            Chế độ Thử thách Toán học
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Trò chơi hóa quá trình ôn thi: tích lũy XP, mở khóa huy hiệu và chinh phục tốc độ.
          </p>
        </div>
        {mode !== "hub" && (
          <button type="button" onClick={() => setMode("hub")} className="btn-secondary text-xs">
            ← Quay lại khu thử thách
          </button>
        )}
      </div>

      {celebrate && (
        <div className="animate-pop flex items-center justify-between rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-500/20 to-tech/20 p-4 text-sm font-bold">
          <span>🎉 {celebrate}</span>
          <button type="button" onClick={() => setCelebrate(null)} className="text-xs underline">
            Đóng
          </button>
        </div>
      )}

      {/* XP BAR */}
      <div className="glass-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-lg font-extrabold text-navy-950 shadow">
              {level}
            </div>
            <div>
              <div className="text-sm font-extrabold">Cấp độ {level} • {data.xp} XP</div>
              <div className="text-xs text-slate-500">Còn {200 - xpInLevel} XP nữa để lên Cấp độ {level + 1}</div>
            </div>
          </div>
          <div className="text-xs font-semibold text-electric">
            {badges.filter((b) => b.unlocked).length}/{badges.length} huy hiệu đã mở khóa
          </div>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
          <div className="h-full rounded-full bg-gradient-to-r from-amber-400 via-electric to-tech transition-all" style={{ width: `${(xpInLevel / 200) * 100}%` }} />
        </div>
      </div>

      {mode === "hub" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-card flex flex-col justify-between p-5">
              <div>
                <Zap className="mb-3 h-8 w-8 text-amber-400" />
                <h2 className="text-base font-bold">Thử thách 10 câu mỗi ngày</h2>
                <p className="mt-1 text-xs text-slate-500">10 câu chọn lọc theo ngày, thưởng +40 XP khi hoàn thành.</p>
              </div>
              <button type="button" onClick={startDaily10} className="btn-primary mt-4 w-full text-xs">
                Chinh phục ngay
              </button>
            </div>

            <div className="glass-card flex flex-col justify-between p-5">
              <div>
                <RotateCw className="mb-3 h-8 w-8 text-tech" />
                <h2 className="text-base font-bold">Vòng quay câu hỏi</h2>
                <p className="mt-1 text-xs text-slate-500">Quay chọn ngẫu nhiên 1 trong {TOPIC_ORDER.length} chuyên đề (10–11–12) và giải nhanh nhận XP.</p>
              </div>
              <button type="button" onClick={() => setMode("wheel")} className="btn-primary mt-4 w-full text-xs">
                Quay ngay
              </button>
            </div>

            <div className="glass-card flex flex-col justify-between p-5">
              <div>
                <Timer className="mb-3 h-8 w-8 text-electric" />
                <h2 className="text-base font-bold">Thử thách tốc độ 60s</h2>
                <p className="mt-1 text-xs text-slate-500">Trả lời nhanh nhất có thể các câu trắc nghiệm trong 60 giây.</p>
              </div>
              <button type="button" onClick={() => startRapid("speed")} className="btn-primary mt-4 w-full text-xs">
                Bắt đầu 60 giây
              </button>
            </div>

            <div className="glass-card flex flex-col justify-between p-5">
              <div>
                <Swords className="mb-3 h-8 w-8 text-rose-500" />
                <h2 className="text-base font-bold">Đấu trường Toán học</h2>
                <p className="mt-1 text-xs text-slate-500">Chế độ sinh tồn: giữ chuỗi đúng dài nhất, sai 1 câu là dừng!</p>
              </div>
              <button type="button" onClick={() => startRapid("arena")} className="btn-primary mt-4 w-full text-xs">
                Vào đấu trường
              </button>
            </div>
          </div>

          {/* BADGES + LEADERBOARD */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="glass-card p-6">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold">
                <Award className="h-5 w-5 text-amber-400" />
                Huy hiệu thành tích
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`flex items-center gap-3 rounded-xl border p-3 ${
                      b.unlocked
                        ? "border-amber-400/50 bg-amber-500/10"
                        : "border-slate-200 opacity-50 grayscale dark:border-white/10"
                    }`}
                  >
                    <div className="text-2xl">{b.icon}</div>
                    <div>
                      <div className="text-xs font-bold">{b.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="mb-1 flex items-center gap-2 text-base font-bold">
                <Medal className="h-5 w-5 text-electric" />
                Bảng xếp hạng người học
              </h2>
              <p className="mb-4 text-xs text-slate-500">
                Hiển thị điểm XP thực tế của các tài khoản đã đăng ký trên thiết bị (không dùng dữ liệu ảo).
              </p>
              <div className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.id}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
                      row.isCurrent
                        ? "border border-electric/50 bg-electric/10 font-bold"
                        : "bg-slate-100/70 dark:bg-navy-800/70"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-electric/20 text-xs font-extrabold text-electric">
                        {idx + 1}
                      </span>
                      <div>
                        <div>{row.name}</div>
                        <div className="text-[11px] font-normal text-slate-500">
                          Lớp {row.grade} • {row.questions} câu đã làm
                        </div>
                      </div>
                    </div>
                    <div className="font-mono font-bold text-amber-500">{row.xp} XP</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* DAILY 10 VIEW */}
      {mode === "daily10" && (
        <div className="space-y-4">
          {dailyQs.map((q, i) => (
            <QuestionCard
              key={q.id}
              index={i}
              question={q}
              answer={dailyAns[q.id]}
              onChange={(a) => setDailyAns((p) => ({ ...p, [q.id]: a }))}
              showResult={dailyDone}
            />
          ))}
          {!dailyDone && (
            <div className="flex justify-end">
              <button type="button" onClick={submitDaily10} className="btn-primary">
                Hoàn thành Thử thách 10 câu
              </button>
            </div>
          )}
        </div>
      )}

      {/* SPIN WHEEL VIEW */}
      {mode === "wheel" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-card flex flex-col items-center justify-center p-6">
            <div className="relative mb-4">
              <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-2 text-xl">▼</div>
              <div
                className="h-56 w-56 rounded-full border-4 border-electric shadow-xl transition-transform duration-1000 ease-out"
                style={{
                  transform: `rotate(${wheelDeg}deg)`,
                  background: `conic-gradient(${TOPIC_ORDER.map(
                    (t, i) => `${TOPIC_META[t].color} ${i * 60}deg ${(i + 1) * 60}deg`
                  ).join(", ")})`,
                }}
              />
            </div>
            <div className="mb-4 flex flex-wrap justify-center gap-2 text-[11px]">
              {TOPIC_ORDER.map((t) => (
                <span key={t} className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: TOPIC_META[t].color }} />
                  {TOPIC_META[t].code}. {topicShortName[t]}
                </span>
              ))}
            </div>
            <button type="button" onClick={spinWheel} disabled={spinning} className="btn-primary">
              <RotateCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
              {spinning ? "Đang quay..." : "Quay vòng quay câu hỏi"}
            </button>
          </div>

          <div className="space-y-3">
            {wheelQ ? (
              <>
                <QuestionCard
                  question={wheelQ}
                  answer={wheelAns}
                  onChange={setWheelAns}
                  showResult={wheelChecked}
                />
                {!wheelChecked && (
                  <button
                    type="button"
                    onClick={() => {
                      setWheelChecked(true);
                      if (gradeAnswer(wheelQ, wheelAns) === 1) {
                        addXp(20);
                        setCelebrate("Chính xác! Bạn nhận được +20 XP từ Vòng quay câu hỏi.");
                      }
                    }}
                    className="btn-primary"
                  >
                    Kiểm tra kết quả (+20 XP nếu đúng)
                  </button>
                )}
              </>
            ) : (
              <div className="glass-card flex h-full items-center justify-center p-8 text-sm text-slate-500">
                Bấm nút &ldquo;Quay vòng quay câu hỏi&rdquo; để nhận thử thách ngẫu nhiên!
              </div>
            )}
          </div>
        </div>
      )}

      {/* SPEED & ARENA VIEW */}
      {(mode === "speed" || mode === "arena") && (
        <div className="space-y-4">
          <div className="glass-card flex items-center justify-between p-4">
            <div className="flex items-center gap-2 font-bold">
              {mode === "speed" ? <Timer className="h-5 w-5 text-electric" /> : <Flame className="h-5 w-5 text-rose-500" />}
              {mode === "speed" ? `Thời gian còn lại: ${rapidTime}s` : "Đấu trường sinh tồn (Sai 1 câu dừng)"}
            </div>
            <div className="font-mono text-lg font-extrabold text-emerald-500">Điểm: {rapidScore}</div>
          </div>

          {rapidOver ? (
            <div className="glass-card space-y-3 p-8 text-center">
              <div className="text-2xl font-extrabold">Kết thúc lượt thử thách!</div>
              <div className="text-sm text-slate-500">
                Bạn trả lời đúng <strong className="text-electric">{rapidScore}</strong> câu (+{rapidScore * 15} XP).
              </div>
              <button type="button" onClick={() => startRapid(mode)} className="btn-primary">
                Chơi lại
              </button>
            </div>
          ) : (
            rapidPool[rapidIdx] && (
              <QuestionCard
                index={rapidIdx}
                question={rapidPool[rapidIdx]}
                answer={undefined}
                onChange={(ans) => {
                  if (typeof ans === "number") answerRapid(ans);
                }}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
