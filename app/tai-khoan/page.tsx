"use client";

import React, { useState } from "react";
import { Bookmark, LogOut, Plus, ShieldCheck, Trash2, UserCircle2 } from "lucide-react";
import { useStore, type UserRole } from "@/lib/store";
import { LEVEL_LABEL, type Level, type QType, type TopicId } from "@/lib/types";
import { TOPIC_ORDER, topicShortName } from "@/lib/data/lessons";
import { MathText } from "@/components/MathText";

export default function AccountPage() {
  const {
    user,
    data,
    allQuestions,
    customQuestions,
    register,
    login,
    logout,
    updateProfile,
    toggleFavorite,
    addCustomQuestion,
    deleteCustomQuestion,
  } = useStore();

  const [authTab, setAuthTab] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState("12A1");
  const [role, setRole] = useState<UserRole>("student");
  const [authErr, setAuthErr] = useState<string | null>(null);

  // Teacher custom question form
  const [qTopic, setQTopic] = useState<TopicId>("ks-ham");
  const [qLevel, setQLevel] = useState<Level>("TH");
  const [qType, setQType] = useState<QType>("mcq");
  const [qKind, setQKind] = useState("Tự biên soạn");
  const [qText, setQText] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIdx, setCorrectIdx] = useState(0);
  const [shortVal, setShortVal] = useState("");
  const [qSol, setQSol] = useState("");

  const favoriteQuestions = allQuestions.filter((q) => data.favorites.includes(q.id));

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr(null);
    const res =
      authTab === "register"
        ? register({ name, email, password, grade, role })
        : login(email, password);
    if (!res.ok) setAuthErr(res.error ?? "Lỗi xác thực.");
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qSol.trim()) return;
    if (qType === "mcq") {
      addCustomQuestion({
        topic: qTopic,
        kind: qKind.trim() || "Tổng hợp",
        level: qLevel,
        type: "mcq",
        text: qText.trim(),
        options: [optA || "A", optB || "B", optC || "C", optD || "D"],
        answer: correctIdx,
        solution: qSol.trim(),
      });
    } else {
      const n = Number(shortVal.replace(",", "."));
      if (Number.isNaN(n)) return;
      addCustomQuestion({
        topic: qTopic,
        kind: qKind.trim() || "Tổng hợp",
        level: qLevel,
        type: "short",
        text: qText.trim(),
        shortAnswer: n,
        solution: qSol.trim(),
      });
    }
    setQText("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setShortVal("");
    setQSol("");
  };

  return (
    <div className="space-y-6 animate-fadeUp">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <UserCircle2 className="h-6 w-6 text-electric" />
          Quản lý tài khoản & Không gian Giáo viên
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Lưu tiến độ cá nhân, câu hỏi yêu thích, lịch sử làm bài và quản lý ngân hàng câu hỏi (vai trò Giáo viên).
        </p>
      </div>

      {/* AUTH OR PROFILE */}
      {!user ? (
        <div className="glass-card mx-auto max-w-lg p-6">
          <div className="mb-4 flex gap-2">
            <button
              type="button"
              onClick={() => setAuthTab("register")}
              className={`flex-1 rounded-xl py-2 text-sm font-bold ${
                authTab === "register" ? "bg-electric text-white" : "bg-slate-100 dark:bg-navy-800"
              }`}
            >
              Đăng ký mới
            </button>
            <button
              type="button"
              onClick={() => setAuthTab("login")}
              className={`flex-1 rounded-xl py-2 text-sm font-bold ${
                authTab === "login" ? "bg-electric text-white" : "bg-slate-100 dark:bg-navy-800"
              }`}
            >
              Đăng nhập
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3">
            {authTab === "register" && (
              <>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Họ và tên"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="Lớp (vd: 12A1)"
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                  />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
                  >
                    <option value="student">Học sinh lớp 12</option>
                    <option value="teacher">Giáo viên / Quản trị</option>
                  </select>
                </div>
              </>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (tối thiểu 6 ký tự)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-navy-950"
            />
            {authErr && <div className="text-xs font-medium text-rose-500">{authErr}</div>}
            <button type="submit" className="btn-primary w-full">
              {authTab === "register" ? "Tạo tài khoản MATHVERSE AI" : "Đăng nhập"}
            </button>
          </form>
        </div>
      ) : (
        <div className="glass-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-tech text-xl font-extrabold text-white">
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold">{user.name}</h2>
                <span className="rounded-full bg-electric/15 px-2.5 py-0.5 text-xs font-bold text-electric">
                  {user.role === "teacher" ? "Giáo viên" : `Học sinh • ${user.grade}`}
                </span>
              </div>
              <div className="text-xs text-slate-500">{user.email} • Mục tiêu thi: {user.targetExamDate}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateProfile({ role: user.role === "teacher" ? "student" : "teacher" })}
              className="btn-secondary text-xs"
            >
              Chuyển sang vai trò {user.role === "teacher" ? "Học sinh" : "Giáo viên"}
            </button>
            <button type="button" onClick={logout} className="btn-secondary text-xs text-rose-500">
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      )}

      {/* TEACHER / ADMIN PANEL */}
      {user?.role === "teacher" && (
        <div className="glass-card space-y-5 border-tech/40 p-6">
          <div className="flex items-center gap-2 text-base font-bold text-tech-600 dark:text-tech-400">
            <ShieldCheck className="h-5 w-5" />
            Quản lý ngân hàng câu hỏi (Giáo viên)
          </div>
          <form onSubmit={handleAddQuestion} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-4">
              <select
                value={qTopic}
                onChange={(e) => setQTopic(e.target.value as TopicId)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
              >
                {TOPIC_ORDER.map((t) => (
                  <option key={t} value={t}>
                    {topicShortName[t]}
                  </option>
                ))}
              </select>
              <select
                value={qLevel}
                onChange={(e) => setQLevel(e.target.value as Level)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
              >
                {(Object.keys(LEVEL_LABEL) as Level[]).map((lv) => (
                  <option key={lv} value={lv}>
                    {LEVEL_LABEL[lv]}
                  </option>
                ))}
              </select>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as QType)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
              >
                <option value="mcq">Trắc nghiệm 4 lựa chọn</option>
                <option value="short">Trả lời ngắn</option>
              </select>
              <input
                type="text"
                value={qKind}
                onChange={(e) => setQKind(e.target.value)}
                placeholder="Dạng toán"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
              />
            </div>

            <textarea
              rows={2}
              required
              value={qText}
              onChange={(e) => setQText(e.target.value)}
              placeholder="Nội dung câu hỏi (hỗ trợ LaTeX dạng $...$)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy-950"
            />

            {qType === "mcq" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Đáp án A" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950" />
                <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Đáp án B" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950" />
                <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Đáp án C" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950" />
                <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Đáp án D" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950" />
                <select
                  value={correctIdx}
                  onChange={(e) => setCorrectIdx(Number(e.target.value))}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
                >
                  <option value={0}>Đáp án đúng: A</option>
                  <option value={1}>Đáp án đúng: B</option>
                  <option value={2}>Đáp án đúng: C</option>
                  <option value={3}>Đáp án đúng: D</option>
                </select>
              </div>
            ) : (
              <input
                type="text"
                required
                value={shortVal}
                onChange={(e) => setShortVal(e.target.value)}
                placeholder="Đáp án số chuẩn (vd: 12 hoặc 0.5)"
                className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-navy-950"
              />
            )}

            <textarea
              rows={2}
              required
              value={qSol}
              onChange={(e) => setQSol(e.target.value)}
              placeholder="Lời giải chi tiết"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-navy-950"
            />
            <button type="submit" className="btn-primary text-xs">
              <Plus className="h-4 w-4" />
              Thêm vào ngân hàng câu hỏi
            </button>
          </form>

          {customQuestions.length > 0 && (
            <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-white/10">
              <div className="text-xs font-bold">Câu hỏi giáo viên đã thêm ({customQuestions.length}):</div>
              {customQuestions.map((cq) => (
                <div key={cq.id} className="flex items-center justify-between gap-2 rounded-xl bg-slate-100/80 p-3 text-xs dark:bg-navy-800/70">
                  <div className="min-w-0 flex-1">
                    <MathText text={cq.text} />
                  </div>
                  <button type="button" onClick={() => deleteCustomQuestion(cq.id)} className="text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FAVORITES & HISTORY */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
            <Bookmark className="h-4 w-4 text-electric" />
            Câu hỏi yêu thích ({favoriteQuestions.length})
          </h2>
          {favoriteQuestions.length === 0 ? (
            <p className="text-xs text-slate-500">Bấm biểu tượng đánh dấu ở bất kỳ câu hỏi nào để lưu ôn tập lại.</p>
          ) : (
            <div className="space-y-2">
              {favoriteQuestions.map((q) => (
                <div key={q.id} className="flex items-start justify-between gap-2 rounded-xl bg-slate-100/80 p-3 text-xs dark:bg-navy-800/70">
                  <div>
                    <div className="font-bold text-electric">{q.id} • {topicShortName[q.topic]}</div>
                    <MathText text={q.text} className="mt-1" />
                  </div>
                  <button type="button" onClick={() => toggleFavorite(q.id)} className="text-slate-400 hover:text-rose-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6">
          <h2 className="mb-3 text-base font-bold">Lịch sử làm bài ({data.attempts.length})</h2>
          {data.attempts.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa có bài làm nào được ghi nhận.</p>
          ) : (
            <div className="space-y-2">
              {data.attempts.slice(0, 10).map((a) => {
                const right = a.items.filter((i) => i.fraction === 1).length;
                return (
                  <div key={a.id} className="flex items-center justify-between rounded-xl bg-slate-100/80 px-3.5 py-2.5 text-xs dark:bg-navy-800/70">
                    <div>
                      <div className="font-bold">{a.title}</div>
                      <div className="text-slate-500">{new Date(a.ts).toLocaleString("vi-VN")}</div>
                    </div>
                    <span className="font-mono font-bold text-emerald-500">
                      {right}/{a.items.length}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
