"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  GraduationCap,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { computeAnalytics } from "@/lib/analysis";
import { LESSONS, topicShortName } from "@/lib/data/lessons";
import { TopicCompetencyChart } from "@/components/Charts";
import { CountUp, Reveal } from "@/components/Motion";

function useCountdown(targetIso: string) {
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const target = new Date(`${targetIso}T07:30:00`).getTime();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);
  return { days, hours, mins, secs, passed: diff === 0 };
}

export default function DashboardPage() {
  const { user, data, streak, updateProfile, addTask, toggleTask, removeTask } = useStore();
  const [examDate, setExamDate] = useState(user?.targetExamDate ?? "2027-06-26");
  const [editingDate, setEditingDate] = useState(false);
  const [newTask, setNewTask] = useState("");

  useEffect(() => {
    if (user?.targetExamDate) setExamDate(user.targetExamDate);
  }, [user?.targetExamDate]);

  const countdown = useCountdown(examDate);
  const analytics = useMemo(() => computeAnalytics(data.attempts), [data.attempts]);

  const lessonProgressPct = Math.round((data.completedLessons.length / LESSONS.length) * 100);
  const nextSuggestion = useMemo(() => {
    if (analytics.weakTopics[0]) {
      return {
        badge: "Ưu tiên khắc phục lỗ hổng",
        title: `Ôn lại chuyên đề ${analytics.weakTopics[0].name}`,
        desc: `Tỉ lệ chính xác hiện tại là ${analytics.weakTopics[0].accuracy}%. Hãy xem lại lý thuyết và luyện 5 câu cơ bản.`,
        href: `/thu-vien?topic=${analytics.weakTopics[0].topic}`,
      };
    }
    const nextUnfinished = LESSONS.find((l) => !data.completedLessons.includes(l.topic));
    if (nextUnfinished) {
      return {
        badge: "Gợi ý hôm nay",
        title: `Chinh phục: ${topicShortName[nextUnfinished.topic]}`,
        desc: nextUnfinished.short,
        href: `/thu-vien?topic=${nextUnfinished.topic}`,
      };
    }
    return {
      badge: "Sẵn sàng thực chiến",
      title: "Làm 1 đề Thi thử tốt nghiệp THPT (90 phút)",
      desc: "Bạn đã hoàn thành toàn bộ lý thuyết 6 chuyên đề. Hãy rèn áp lực thời gian với cấu trúc chuẩn 22 câu.",
      href: "/thi-thu",
    };
  }, [analytics.weakTopics, data.completedLessons]);

  const QUICK_ACTIONS = [
    { href: "/thu-vien", label: "Học kiến thức", desc: "6 chuyên đề GDPT 2018", icon: BookOpen, color: "from-blue-500 to-cyan-500" },
    { href: "/luyen-tap", label: "Luyện tập", desc: "Phân loại NB → VDC", icon: GraduationCap, color: "from-electric to-indigo-600" },
    { href: "/thi-thu", label: "Thi thử", desc: "Chuẩn 22 câu • 90 phút", icon: ClipboardCheck, color: "from-tech to-fuchsia-600" },
    { href: "/gia-su", label: "AI Gia sư", desc: "Gợi ý tư duy 4 cấp độ", icon: Bot, color: "from-violet-600 to-electric" },
    { href: "/phan-tich", label: "Phân tích năng lực", desc: "Lộ trình cá nhân hóa", icon: BarChart3, color: "from-emerald-500 to-teal-600" },
  ];

  return (
    <div className="space-y-6 animate-fadeUp">
      {/* HERO BANNER */}
      <section className="animate-gradientMove relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-800 to-electric-600 bg-[length:200%_200%] p-6 text-white shadow-2xl shadow-electric/20 sm:p-8">
        <div className="animate-floatSlow pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-tech/35 blur-3xl" />
        <div className="animate-floatSlow pointer-events-none absolute -bottom-16 left-1/4 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl [animation-delay:4s]" />
        {/* Floating decorative math formulas & geometric shapes */}
        <span className="animate-float pointer-events-none absolute right-[28%] top-6 hidden select-none font-serif text-lg font-semibold text-white/15 lg:block">
          f&apos;(x) = 0
        </span>
        <span className="animate-float pointer-events-none absolute bottom-6 right-[22%] hidden select-none font-serif text-base font-semibold text-white/15 [animation-delay:2s] lg:block">
          ∫ f(x)dx
        </span>
        <span className="animate-float pointer-events-none absolute left-[48%] top-1/2 hidden select-none font-serif text-base font-semibold text-white/15 [animation-delay:3.5s] lg:block">
          P(A|B)
        </span>
        <div className="animate-floatSlow pointer-events-none absolute right-12 bottom-6 hidden h-16 w-16 rounded-2xl border border-white/10 rotate-12 lg:block" />
        <div className="animate-float pointer-events-none absolute left-1/3 -top-4 hidden h-12 w-12 rounded-full border border-white/10 lg:block" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="animate-fadeUp inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300" />
              Hội thi STEM: Sáng tạo cùng AI • Toán 12 THPT
            </div>
            <h1 className="animate-fadeUp text-2xl font-extrabold tracking-tight [animation-delay:80ms] sm:text-3xl lg:text-4xl">
              Xin chào, {user ? user.name : "bạn học sinh lớp 12"}!
            </h1>
            <p className="animate-fadeUp text-sm leading-relaxed text-blue-100/90 [animation-delay:160ms] sm:text-base">
              Chào mừng đến với <strong className="text-white">MATHVERSE AI</strong> — nền tảng ôn thi tốt nghiệp THPT thông minh giúp bạn hiểu bản chất Toán học, phát hiện lỗ hổng kiến thức và tối ưu lộ trình học cá nhân hóa.
            </p>
            <div className="animate-fadeUp flex flex-wrap gap-3 pt-1 [animation-delay:240ms]">
              <Link href="/gia-su" className="btn-primary bg-white !text-navy-900 shadow-lg shadow-black/20 hover:bg-blue-50">
                <Bot className="h-4 w-4" />
                Hỏi AI Gia sư ngay
              </Link>
              <Link
                href="/thi-thu"
                className="group inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:scale-[0.98]"
              >
                Vào phòng thi thử
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* COUNTDOWN */}
          <div className="shrink-0 rounded-2xl border border-white/15 bg-navy-950/60 p-4 backdrop-blur-md sm:min-w-[300px]">
            <div className="mb-2 flex items-center justify-between text-xs text-blue-200">
              <span className="flex items-center gap-1.5 font-semibold">
                <CalendarClock className="h-4 w-4 text-electric-400" />
                Đếm ngược kỳ thi THPT
              </span>
              <button
                type="button"
                onClick={() => setEditingDate((v) => !v)}
                className="underline hover:text-white"
              >
                {editingDate ? "Đóng" : "Cấu hình"}
              </button>
            </div>
            {editingDate ? (
              <div className="space-y-2 py-1">
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => {
                    setExamDate(e.target.value);
                    updateProfile({ targetExamDate: e.target.value });
                  }}
                  className="w-full rounded-lg bg-navy-800 px-3 py-1.5 text-sm text-white outline-none ring-1 ring-white/20"
                />
                <p className="text-[11px] text-blue-200">Ngày thi mục tiêu được lưu tự động.</p>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { v: countdown.days, l: "Ngày" },
                  { v: countdown.hours, l: "Giờ" },
                  { v: countdown.mins, l: "Phút" },
                  { v: countdown.secs, l: "Giây" },
                ].map((c) => (
                  <div
                    key={c.l}
                    className="rounded-xl border border-white/10 bg-white/10 py-2 transition-transform duration-200 hover:scale-105 hover:bg-white/15"
                  >
                    <div className="font-mono text-xl font-extrabold tabular-nums">
                      {String(c.v).padStart(2, "0")}
                    </div>
                    <div className="text-[10px] text-blue-200">{c.l}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-2 text-center text-[11px] text-blue-200/80">Mục tiêu: {examDate}</div>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {QUICK_ACTIONS.map((q, idx) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.href}
              href={q.href}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="card-interactive animate-fadeUp group relative flex flex-col justify-between overflow-hidden p-4"
            >
              <div
                className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${q.color} text-white shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-slate-900 transition-colors group-hover:text-electric dark:text-white">
                  {q.label}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{q.desc}</div>
              </div>
              <div
                className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r ${q.color} transition-transform duration-300 group-hover:scale-x-100`}
              />
            </Link>
          );
        })}
      </section>

      {/* 4 KPI CARDS (100% REAL USER DATA) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0} className="card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Tiến độ ôn tập lý thuyết</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric/10 text-electric">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            <CountUp value={lessonProgressPct} suffix="%" />
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-electric to-tech transition-all duration-700"
              style={{ width: `${lessonProgressPct}%` }}
            />
          </div>
          <div className="mt-1.5 text-xs text-slate-500">{data.completedLessons.length}/{LESSONS.length} chuyên đề đã hoàn thành</div>
        </Reveal>

        <Reveal delay={70} className="card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Điểm trung bình bài kiểm tra</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-tech/10 text-tech">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {analytics.avgScore10 !== null ? (
              <CountUp value={analytics.avgScore10} decimals={1} suffix="/10" />
            ) : (
              "Chưa có"
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {analytics.totalAttempts > 0
              ? `Tính trên ${analytics.totalAttempts} lượt làm bài thực tế`
              : "Làm bài luyện tập hoặc thi thử để ghi nhận"}
          </div>
        </Reveal>

        <Reveal delay={140} className="card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Số câu hỏi đã hoàn thành</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            <CountUp value={analytics.totalQuestions} />
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {analytics.accuracyPct !== null
              ? `Tỉ lệ chính xác: ${analytics.accuracyPct}%`
              : "Chưa có câu hỏi nào được hoàn thành"}
          </div>
        </Reveal>

        <Reveal delay={210} className="card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Chuỗi ngày học liên tiếp</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            <CountUp value={streak} suffix=" ngày" />
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {streak > 0 ? "Tiếp tục duy trì mỗi ngày nhé!" : "Học hôm nay để bắt đầu chuỗi ngày mới"}
          </div>
        </Reveal>
      </section>

      {/* MAIN GRID: COMPETENCY CHART + SUGGESTION & TASKS */}
      <Reveal delay={80}>
        <section className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Biểu đồ năng lực theo chuyên đề</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cập nhật trực tiếp từ kết quả luyện tập và thi thử thực tế của bạn
              </p>
            </div>
            <Link href="/phan-tich" className="text-xs font-semibold text-electric hover:underline">
              Xem phân tích AI →
            </Link>
          </div>
          <TopicCompetencyChart stats={analytics.topicStats} />
        </div>

        <div className="space-y-6">
          {/* TODAY'S SUGGESTION */}
          <div className="glass-card border-electric/30 bg-gradient-to-br from-electric/10 via-transparent to-tech/10 p-5">
            <span className="inline-block rounded-full bg-electric/15 px-2.5 py-0.5 text-[11px] font-bold text-electric-600 dark:text-electric-400">
              {nextSuggestion.badge}
            </span>
            <h3 className="mt-2 text-base font-bold">{nextSuggestion.title}</h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{nextSuggestion.desc}</p>
            <Link href={nextSuggestion.href} className="btn-primary mt-4 w-full text-xs">
              Bắt đầu ngay
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* STUDY TASKS */}
          <div className="glass-card p-5">
            <h3 className="mb-3 text-base font-bold">Lịch học & Nhiệm vụ hôm nay</h3>
            <div className="space-y-2">
              {data.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-100/70 px-3 py-2 text-xs dark:bg-navy-800/60"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleTask(t.id)}
                      className="h-4 w-4 rounded accent-electric"
                    />
                    <span className={t.done ? "line-through opacity-55" : ""}>{t.text}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeTask(t.id)}
                    className="text-slate-400 hover:text-rose-500"
                    aria-label="Xóa nhiệm vụ"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTask.trim()) return;
                addTask(newTask);
                setNewTask("");
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Thêm mục tiêu ôn tập..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-electric dark:border-white/10 dark:bg-navy-950"
              />
              <button type="submit" className="btn-primary !px-3 !py-2">
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
