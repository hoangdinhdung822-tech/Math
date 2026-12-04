-- ============================================================================
-- MATHVERSE AI — Cơ sở dữ liệu PostgreSQL / Supabase
-- Thiết kế đầy đủ 8 bảng: Users, Topics, Lessons, Questions, Exams,
-- Results, StudyProgress, AIInteractions
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Users (liên kết với auth.users của Supabase)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique not null,
  grade text default '12A1',
  role text not null default 'student' check (role in ('student', 'teacher', 'admin')),
  target_exam_date date default '2027-06-26',
  xp integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Topics (6 chuyên đề Toán 12 GDPT 2018)
create table if not exists public.topics (
  id text primary key,
  code char(1) not null unique,
  title text not null,
  short_desc text not null,
  sort_order smallint not null
);

-- 3. Lessons
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id text not null references public.topics(id) on delete cascade,
  summary jsonb not null default '[]',
  definitions jsonb not null default '[]',
  formulas jsonb not null default '[]',
  mindmap jsonb not null default '{}',
  problem_types jsonb not null default '[]',
  common_mistakes jsonb not null default '[]',
  quick_tips jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

-- 4. Questions (Ngân hàng câu hỏi chuẩn hóa)
create table if not exists public.questions (
  id text primary key,
  topic_id text not null references public.topics(id),
  kind text not null,
  level text not null check (level in ('NB', 'TH', 'VD', 'VDC')),
  qtype text not null check (qtype in ('mcq', 'tf', 'short')),
  content text not null,
  options jsonb,
  correct_index smallint,
  statements jsonb,
  short_answer double precision,
  solution text not null,
  common_error text,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- 5. Exams (Cấu hình đề thi thử)
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  format_code text not null default 'thpt-2025',
  duration_min integer not null default 90,
  question_ids text[] not null,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- 6. Results (Lịch sử luyện tập & thi thử)
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  exam_id uuid references public.exams(id),
  mode text not null check (mode in ('practice', 'exam', 'challenge')),
  title text not null,
  score_10 numeric(4,2) not null,
  duration_sec integer not null,
  items jsonb not null,
  created_at timestamptz not null default now()
);

-- 7. StudyProgress (Tiến độ chuyên đề, câu yêu thích, nhiệm vụ, chuỗi ngày)
create table if not exists public.study_progress (
  user_id uuid primary key references public.users(id) on delete cascade,
  completed_topics text[] not null default '{}',
  favorite_question_ids text[] not null default '{}',
  active_dates date[] not null default '{}',
  tasks jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

-- 8. AIInteractions (Nhật ký tương tác AI Math Tutor)
create table if not exists public.ai_interactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  hint_level smallint not null check (hint_level between 1 and 4),
  action text not null,
  prompt text not null,
  response text not null,
  model_used text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS) mẫu cho Supabase
alter table public.users enable row level security;
alter table public.results enable row level security;
alter table public.study_progress enable row level security;
alter table public.ai_interactions enable row level security;

create policy "Users view own profile" on public.users for select using (auth.uid() = id);
create policy "Users update own profile" on public.users for update using (auth.uid() = id);
create policy "Users manage own results" on public.results for all using (auth.uid() = user_id);
create policy "Users manage own progress" on public.study_progress for all using (auth.uid() = user_id);
create policy "Users view own AI logs" on public.ai_interactions for all using (auth.uid() = user_id);
