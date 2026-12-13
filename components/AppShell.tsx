"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  ClipboardCheck,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Trophy,
  UserCircle2,
  WifiOff,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ", icon: LayoutDashboard },
  { href: "/thu-vien", label: "Thư viện Toán 12", icon: BookOpen },
  { href: "/gia-su", label: "AI Math Tutor", icon: Bot, highlight: true },
  { href: "/luyen-tap", label: "Luyện tập thông minh", icon: GraduationCap },
  { href: "/thi-thu", label: "Thi thử THPT", icon: ClipboardCheck },
  { href: "/phan-tich", label: "AI Phân tích năng lực", icon: BarChart3 },
  { href: "/thu-thach", label: "Thử thách Toán học", icon: Trophy },
  { href: "/cong-thuc", label: "Kho công thức", icon: Calculator },
  { href: "/tai-khoan", label: "Tài khoản & Giáo viên", icon: UserCircle2 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme, user, data, streak, level } = useStore();
  const [open, setOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // Subtle GPU-only scroll parallax on ambient background orbs
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (orb1Ref.current) {
          orb1Ref.current.style.transform = `translate3d(0, ${y * 0.08}px, 0)`;
        }
        if (orb2Ref.current) {
          orb2Ref.current.style.transform = `translate3d(0, ${-y * 0.06}px, 0)`;
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-navy-950 dark:text-slate-100">
      {/* Background decorative mesh + math grid with subtle scroll parallax */}
      <div className="bg-math-grid pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          ref={orb1Ref}
          className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-electric/12 blur-3xl transition-transform duration-150 ease-out dark:bg-electric/20"
        />
        <div
          ref={orb2Ref}
          className="absolute right-0 top-1/3 h-[28rem] w-[28rem] rounded-full bg-tech/12 blur-3xl transition-transform duration-150 ease-out dark:bg-tech/18"
        />
        <div className="animate-floatSlow absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/10" />
      </div>

      {/* Offline Banner */}
      {offline && (
        <div className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-navy-950">
          <WifiOff className="h-4 w-4" />
          Đang mất kết nối mạng — Bạn vẫn có thể học lý thuyết, kho công thức, luyện tập và thi thử ngoại tuyến; AI trực tuyến sẽ hoạt động khi có mạng trở lại.
        </div>
      )}

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-md dark:border-white/10 dark:bg-navy-950/85 lg:hidden">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-tech text-white shadow">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="bg-gradient-to-r from-electric to-tech bg-clip-text text-transparent">
            MATHVERSE AI
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 dark:border-white/10"
            aria-label="Đổi giao diện sáng/tối"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-xl border border-slate-200 p-2 dark:border-white/10"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-68 shrink-0 flex-col border-r border-slate-200/80 bg-white/80 p-4 backdrop-blur-xl dark:border-white/10 dark:bg-navy-900/60 lg:flex">
          <Link href="/" className="group mb-6 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-tech text-white shadow-lg shadow-electric/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="bg-gradient-to-r from-electric to-tech bg-clip-text text-lg font-extrabold tracking-tight text-transparent">
                MATHVERSE AI
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Hoàng Đình Dũng • THPT Số 1 Phan Đình Phùng</div>
            </div>
          </Link>

          <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-gradient-to-r from-electric to-tech text-white shadow-md shadow-electric/25"
                      : item.highlight
                      ? "bg-tech/10 text-tech-600 hover:translate-x-1 hover:bg-tech/20 dark:text-tech-400"
                      : "text-slate-600 hover:translate-x-1 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-navy-800/70 dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      active ? "scale-110" : "group-hover:scale-110"
                    }`}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.highlight && !active && (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-tech" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 space-y-3 border-t border-slate-200/80 pt-4 dark:border-white/10">
            <div className="flex items-center justify-between rounded-xl bg-slate-100/90 px-3 py-2 text-xs dark:bg-navy-800/80">
              <div className="flex items-center gap-1.5 font-semibold">
                <Flame className="h-4 w-4 text-amber-500" />
                <span>{streak} ngày</span>
              </div>
              <div className="font-mono font-bold text-electric-600 dark:text-electric-400">
                Lv.{level} • {data.xp} XP
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <Link
                href="/tai-khoan"
                className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-navy-800"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-electric/20 text-xs font-bold text-electric">
                  {(user?.name?.[0] ?? "K").toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{user ? user.name : "Khách (Chưa đăng nhập)"}</div>
                  <div className="truncate text-[11px] text-slate-500">
                    {user ? (user.role === "teacher" ? "Giáo viên" : `Lớp ${user.grade}`) : "Đăng nhập để lưu tài khoản"}
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-xl border border-slate-200 p-2 hover:bg-slate-100 dark:border-white/10 dark:hover:bg-navy-800"
                title={theme === "dark" ? "Chuyển Light Mode" : "Chuyển Dark Mode"}
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {open && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={() => setOpen(false)} />
            <div className="animate-slideInLeft relative z-10 flex w-72 flex-col bg-white p-4 shadow-2xl dark:bg-navy-900">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-extrabold text-electric">MATHVERSE AI</span>
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-gradient-to-r from-electric to-tech text-white"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-navy-800"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          {/* Top Author Banner — visible immediately on all pages */}
          <div className="border-b border-electric/15 bg-gradient-to-r from-electric/10 via-tech/10 to-electric/10 px-4 py-2 text-center text-xs font-medium text-slate-700 backdrop-blur-sm dark:border-white/10 dark:text-slate-200 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-electric" />
              <span>
                Website được phát triển bởi{" "}
                <strong className="bg-gradient-to-r from-electric to-tech bg-clip-text font-extrabold text-transparent">
                  Hoàng Đình Dũng – Học sinh Trường THPT Số 1 Phan Đình Phùng
                </strong>
              </span>
            </span>
          </div>
          <main key={pathname} className="animate-fadeUp flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-slate-200/80 px-4 py-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:px-6 lg:px-8">
            Website được phát triển bởi{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Hoàng Đình Dũng – Học sinh Trường THPT Số 1 Phan Đình Phùng
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
