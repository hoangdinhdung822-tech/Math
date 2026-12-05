"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Attempt, Question, TopicId } from "./types";
import { QUESTIONS } from "./data/questions";

export type UserRole = "student" | "teacher";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // đơn giản hóa cho bản chạy cục bộ; dùng Supabase Auth khi triển khai production
  grade: string;
  role: UserRole;
  targetExamDate: string; // YYYY-MM-DD
  createdAt: number;
}

export interface StudyTask {
  id: string;
  text: string;
  done: boolean;
  topic?: TopicId;
}

export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string;
  hintLevel?: 1 | 2 | 3 | 4;
  mode?: "solver" | "knowledge" | "local" | "webllm" | "gemini";
  ts: number;
}

export interface UserData {
  completedLessons: TopicId[];
  attempts: Attempt[];
  favorites: string[];
  tasks: StudyTask[];
  activeDates: string[]; // YYYY-MM-DD
  xp: number;
  dailyChallengeDates: string[];
  aiHistory: AIChatMessage[];
}

export interface Badge {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
  icon: string;
}

interface PersistedState {
  users: UserProfile[];
  currentUserId: string | null;
  dataByUser: Record<string, UserData>;
  customQuestions: Question[];
  theme: "dark" | "light";
}

const STORAGE_KEY = "mathverse_ai_v1";

const DEFAULT_EXAM_DATE = "2027-06-26";

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function emptyUserData(): UserData {
  return {
    completedLessons: [],
    attempts: [],
    favorites: [],
    tasks: [
      { id: "t1", text: "Đọc tóm tắt lý thuyết 1 chuyên đề Toán 12", done: false, topic: "ks-ham" },
      { id: "t2", text: "Hoàn thành 5 câu Luyện tập thông minh", done: false },
      { id: "t3", text: "Thử chế độ Gợi ý từng bước với AI Gia sư", done: false },
    ],
    activeDates: [],
    xp: 0,
    dailyChallengeDates: [],
    aiHistory: [],
  };
}

function simpleHash(pw: string) {
  let h = 5381;
  for (let i = 0; i < pw.length; i++) h = (h * 33) ^ pw.charCodeAt(i);
  return (h >>> 0).toString(16);
}

export function computeStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  const d = new Date();
  const fmt = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  // Nếu hôm nay chưa học, kiểm tra từ hôm qua
  if (!set.has(fmt(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(fmt(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function computeBadges(data: UserData): Badge[] {
  const totalQ = data.attempts.reduce((s, a) => s + a.items.length, 0);
  const exams = data.attempts.filter((a) => a.mode === "exam").length;
  const streak = computeStreak(data.activeDates);
  const perfect = data.attempts.some(
    (a) => a.items.length >= 5 && a.items.every((i) => i.fraction === 1)
  );
  return [
    { id: "b1", title: "Khởi hành", desc: "Hoàn thành câu hỏi luyện tập đầu tiên", unlocked: totalQ >= 1, icon: "🚀" },
    { id: "b2", title: "Chăm chỉ 20+", desc: "Hoàn thành ít nhất 20 câu hỏi", unlocked: totalQ >= 20, icon: "📚" },
    { id: "b3", title: "Nhà lý thuyết", desc: "Đánh dấu hoàn thành đủ 6 chuyên đề", unlocked: data.completedLessons.length >= 6, icon: "🧠" },
    { id: "b4", title: "Chinh phục phòng thi", desc: "Hoàn thành ít nhất 1 đề thi thử THPT", unlocked: exams >= 1, icon: "🎯" },
    { id: "b5", title: "Độ chính xác tuyệt đối", desc: "Đạt 100% đúng trong 1 lượt từ 5 câu trở lên", unlocked: perfect, icon: "💎" },
    { id: "b6", title: "Bền bỉ 3 ngày", desc: "Duy trì chuỗi học liên tiếp 3 ngày", unlocked: streak >= 3, icon: "🔥" },
    { id: "b7", title: "Thử thách mỗi ngày", desc: "Hoàn thành ít nhất 1 Thử thách 10 câu", unlocked: data.dailyChallengeDates.length >= 1, icon: "⚡" },
  ];
}

interface StoreValue {
  ready: boolean;
  theme: "dark" | "light";
  toggleTheme: () => void;
  user: UserProfile | null;
  users: UserProfile[];
  data: UserData;
  allQuestions: Question[];
  customQuestions: Question[];
  streak: number;
  badges: Badge[];
  level: number;
  register: (p: { name: string; email: string; password: string; grade: string; role: UserRole }) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "name" | "grade" | "role" | "targetExamDate">>) => void;
  toggleLessonDone: (topic: TopicId) => void;
  recordAttempt: (attempt: Attempt, bonusXp?: number) => void;
  toggleFavorite: (qid: string) => void;
  addTask: (text: string) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  addXp: (amount: number, markDailyChallenge?: boolean) => void;
  pushAiMessage: (msg: Omit<AIChatMessage, "id" | "ts">) => void;
  clearAiHistory: () => void;
  addCustomQuestion: (q: Omit<Question, "id" | "custom">) => void;
  deleteCustomQuestion: (id: string) => void;
  getLeaderboard: () => { id: string; name: string; grade: string; xp: number; questions: number; isCurrent: boolean }[];
}

const StoreContext = createContext<StoreValue | null>(null);

const GUEST_KEY = "__guest__";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<PersistedState>({
    users: [],
    currentUserId: null,
    dataByUser: { [GUEST_KEY]: emptyUserData() },
    customQuestions: [],
    theme: "dark",
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState((prev) => ({
          users: parsed.users ?? prev.users,
          currentUserId: parsed.currentUserId ?? null,
          dataByUser: { [GUEST_KEY]: emptyUserData(), ...(parsed.dataByUser ?? {}) },
          customQuestions: parsed.customQuestions ?? [],
          theme: parsed.theme === "light" ? "light" : "dark",
        }));
      }
    } catch {
      // ignore corrupted storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage quota
    }
    const root = document.documentElement;
    if (state.theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
  }, [state, ready]);

  const activeKey = state.currentUserId ?? GUEST_KEY;
  const user = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );
  const data = useMemo(
    () => state.dataByUser[activeKey] ?? emptyUserData(),
    [state.dataByUser, activeKey]
  );

  const mutateData = (fn: (cur: UserData) => UserData) => {
    setState((prev) => {
      const key = prev.currentUserId ?? GUEST_KEY;
      const cur = prev.dataByUser[key] ?? emptyUserData();
      return {
        ...prev,
        dataByUser: { ...prev.dataByUser, [key]: fn(cur) },
      };
    });
  };

  const touchToday = (dates: string[]) => {
    const t = todayStr();
    return dates.includes(t) ? dates : [...dates, t];
  };

  const value: StoreValue = {
    ready,
    theme: state.theme,
    toggleTheme: () => setState((p) => ({ ...p, theme: p.theme === "dark" ? "light" : "dark" })),
    user,
    users: state.users,
    data,
    allQuestions: useMemo(() => [...QUESTIONS, ...state.customQuestions], [state.customQuestions]),
    customQuestions: state.customQuestions,
    streak: useMemo(() => computeStreak(data.activeDates), [data.activeDates]),
    badges: useMemo(() => computeBadges(data), [data]),
    level: Math.floor(data.xp / 200) + 1,

    register: ({ name, email, password, grade, role }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!name.trim() || !cleanEmail.includes("@") || password.length < 6) {
        return { ok: false, error: "Vui lòng nhập họ tên, email hợp lệ và mật khẩu từ 6 ký tự." };
      }
      if (state.users.some((u) => u.email === cleanEmail)) {
        return { ok: false, error: "Email này đã được đăng ký." };
      }
      const id = `u_${Date.now().toString(36)}`;
      const profile: UserProfile = {
        id,
        name: name.trim(),
        email: cleanEmail,
        passwordHash: simpleHash(password),
        grade: grade.trim() || "12A1",
        role,
        targetExamDate: DEFAULT_EXAM_DATE,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, profile],
        currentUserId: id,
        dataByUser: { ...prev.dataByUser, [id]: emptyUserData() },
      }));
      return { ok: true };
    },

    login: (email, password) => {
      const cleanEmail = email.trim().toLowerCase();
      const found = state.users.find((u) => u.email === cleanEmail && u.passwordHash === simpleHash(password));
      if (!found) return { ok: false, error: "Email hoặc mật khẩu không chính xác." };
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      return { ok: true };
    },

    logout: () => setState((prev) => ({ ...prev, currentUserId: null })),

    updateProfile: (patch) => {
      if (!state.currentUserId) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
      }));
    },

    toggleLessonDone: (topic) =>
      mutateData((cur) => {
        const exists = cur.completedLessons.includes(topic);
        return {
          ...cur,
          completedLessons: exists
            ? cur.completedLessons.filter((t) => t !== topic)
            : [...cur.completedLessons, topic],
          xp: exists ? cur.xp : cur.xp + 25,
          activeDates: touchToday(cur.activeDates),
        };
      }),

    recordAttempt: (attempt, bonusXp = 0) =>
      mutateData((cur) => {
        const earnedXp =
          Math.round(attempt.items.reduce((s, it) => s + it.fraction * 15, 0)) + bonusXp;
        return {
          ...cur,
          attempts: [attempt, ...cur.attempts],
          xp: cur.xp + earnedXp,
          activeDates: touchToday(cur.activeDates),
        };
      }),

    toggleFavorite: (qid) =>
      mutateData((cur) => ({
        ...cur,
        favorites: cur.favorites.includes(qid)
          ? cur.favorites.filter((id) => id !== qid)
          : [...cur.favorites, qid],
      })),

    addTask: (text) => {
      if (!text.trim()) return;
      mutateData((cur) => ({
        ...cur,
        tasks: [...cur.tasks, { id: `t_${Date.now()}`, text: text.trim(), done: false }],
      }));
    },

    toggleTask: (id) =>
      mutateData((cur) => ({
        ...cur,
        tasks: cur.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
        activeDates: touchToday(cur.activeDates),
      })),

    removeTask: (id) =>
      mutateData((cur) => ({ ...cur, tasks: cur.tasks.filter((t) => t.id !== id) })),

    addXp: (amount, markDailyChallenge = false) =>
      mutateData((cur) => {
        const t = todayStr();
        return {
          ...cur,
          xp: cur.xp + amount,
          activeDates: touchToday(cur.activeDates),
          dailyChallengeDates:
            markDailyChallenge && !cur.dailyChallengeDates.includes(t)
              ? [...cur.dailyChallengeDates, t]
              : cur.dailyChallengeDates,
        };
      }),

    pushAiMessage: (msg) =>
      mutateData((cur) => ({
        ...cur,
        aiHistory: [...cur.aiHistory.slice(-40), { ...msg, id: `m_${Date.now()}_${Math.random()}`, ts: Date.now() }],
        activeDates: touchToday(cur.activeDates),
      })),

    clearAiHistory: () => mutateData((cur) => ({ ...cur, aiHistory: [] })),

    addCustomQuestion: (q) =>
      setState((prev) => ({
        ...prev,
        customQuestions: [
          ...prev.customQuestions,
          { ...q, id: `CUSTOM_${Date.now().toString(36).toUpperCase()}`, custom: true },
        ],
      })),

    deleteCustomQuestion: (id) =>
      setState((prev) => ({
        ...prev,
        customQuestions: prev.customQuestions.filter((q) => q.id !== id),
      })),

    getLeaderboard: () => {
      const rows = state.users.map((u) => {
        const ud = state.dataByUser[u.id] ?? emptyUserData();
        return {
          id: u.id,
          name: u.name,
          grade: u.grade,
          xp: ud.xp,
          questions: ud.attempts.reduce((s, a) => s + a.items.length, 0),
          isCurrent: u.id === state.currentUserId,
        };
      });
      if (!state.currentUserId) {
        const gd = state.dataByUser[GUEST_KEY] ?? emptyUserData();
        rows.push({
          id: GUEST_KEY,
          name: "Bạn (Khách)",
          grade: "12",
          xp: gd.xp,
          questions: gd.attempts.reduce((s, a) => s + a.items.length, 0),
          isCurrent: true,
        });
      }
      return rows.sort((a, b) => b.xp - a.xp);
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
