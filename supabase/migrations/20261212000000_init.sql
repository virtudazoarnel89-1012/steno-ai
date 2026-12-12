-- STENO AI — initial schema (PostgreSQL / Supabase)
-- Run with: supabase db push   (or paste into the Supabase SQL editor)

create extension if not exists pgcrypto;

-- ───────────────────────── Profiles ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  school text not null default '',
  year_level int not null default 1 check (year_level between 1 and 4),
  semester int not null default 1 check (semester in (1, 2)),
  language text not null default 'en' check (language in ('en', 'fil', 'taglish')),
  mode text not null default 'college' check (mode in ('beginner', 'college', 'exam', 'practice', 'professor')),
  role text not null default 'student' check (role in ('student', 'admin')),
  daily_goal_minutes int not null default 60 check (daily_goal_minutes between 5 and 600),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile automatically when a user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Students cannot promote themselves to admin.
create or replace function public.protect_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- auth.uid() is null for the SQL editor / service role, which may bootstrap the first admin.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only administrators can change roles';
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
  for each row execute function public.protect_role();

-- ───────────────────────── Curriculum content ─────────────────────────
-- owner IS NULL  → global subject managed by administrators (overrides built-in subjects with the same id)
-- owner = user   → a student's own subject from an uploaded/pasted school curriculum
create table if not exists public.subjects (
  id text not null,
  owner uuid references auth.users(id) on delete cascade,
  data jsonb not null,
  is_published boolean not null default true,
  updated_at timestamptz not null default now()
);
create unique index if not exists subjects_id_owner_key on public.subjects (id, coalesce(owner, '00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.questions (
  id text primary key,
  subject_id text not null,
  data jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists questions_subject_idx on public.questions (subject_id);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  subject_id text,
  title text not null,
  kind text not null check (kind in ('pdf', 'note', 'link')),
  url text,
  storage_path text,
  body text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.curriculum_uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_path text not null,
  note text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Student progress ─────────────────────────
create table if not exists public.enrollments (
  user_id uuid primary key references auth.users(id) on delete cascade,
  subject_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_key text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_key)
);

create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id text not null,
  subject_title text not null,
  kind text not null,
  score numeric not null,
  total numeric not null,
  percent int not null,
  weak_topics jsonb not null default '[]',
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists exam_attempts_user_idx on public.exam_attempts (user_id, created_at desc);

create table if not exists public.steno_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  level text not null,
  wpm int not null default 0,
  accuracy numeric not null default 0,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists steno_sessions_user_idx on public.steno_sessions (user_id, created_at desc);

create table if not exists public.planner_subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  subject_id text,
  difficulty int not null default 3 check (difficulty between 1 and 5),
  exam_date date,
  exam_label text
);

create table if not exists public.study_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  subject_name text not null,
  subject_id text,
  title text not null,
  minutes int not null default 30,
  done boolean not null default false,
  source text not null default 'manual' check (source in ('auto', 'manual'))
);
create index if not exists study_tasks_user_date_idx on public.study_tasks (user_id, date);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_user_idx on public.chat_messages (user_id, created_at);

-- AI rate limiting (written only by the Edge Function with the service role).
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.questions enable row level security;
alter table public.materials enable row level security;
alter table public.curriculum_uploads enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.steno_sessions enable row level security;
alter table public.planner_subjects enable row level security;
alter table public.study_tasks enable row level security;
alter table public.chat_messages enable row level security;
alter table public.ai_usage enable row level security; -- no policies: clients have no access

-- profiles
create policy "profiles: read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own or admin" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- subjects
create policy "subjects: read published global, own, or admin" on public.subjects for select
  using ((owner is null and is_published) or owner = auth.uid() or public.is_admin());
create policy "subjects: admin writes global" on public.subjects for all
  using (owner is null and public.is_admin()) with check (owner is null and public.is_admin());
create policy "subjects: students write own" on public.subjects for all
  using (owner = auth.uid()) with check (owner = auth.uid());

-- questions & materials: everyone signed in reads, admins write
create policy "questions: read" on public.questions for select using (auth.uid() is not null);
create policy "questions: admin write" on public.questions for all using (public.is_admin()) with check (public.is_admin());
create policy "materials: read" on public.materials for select using (auth.uid() is not null);
create policy "materials: admin write" on public.materials for all using (public.is_admin()) with check (public.is_admin());

-- per-student tables: owner full access, admin read (for performance monitoring)
do $$
declare t text;
begin
  foreach t in array array['curriculum_uploads','enrollments','lesson_progress','exam_attempts','steno_sessions','planner_subjects','study_tasks','chat_messages'] loop
    execute format('create policy "%1$s: owner all" on public.%1$s for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy "%1$s: admin read" on public.%1$s for select using (public.is_admin())', t);
  end loop;
end $$;

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public) values ('library', 'library', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('curricula', 'curricula', false) on conflict (id) do nothing;

create policy "library: signed-in read" on storage.objects for select using (bucket_id = 'library' and auth.uid() is not null);
create policy "library: admin insert" on storage.objects for insert with check (bucket_id = 'library' and public.is_admin());
create policy "library: admin update" on storage.objects for update using (bucket_id = 'library' and public.is_admin());
create policy "library: admin delete" on storage.objects for delete using (bucket_id = 'library' and public.is_admin());

-- curricula/<user-id>/<file>
create policy "curricula: owner read" on storage.objects for select using (bucket_id = 'curricula' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "curricula: owner insert" on storage.objects for insert with check (bucket_id = 'curricula' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "curricula: owner delete" on storage.objects for delete using (bucket_id = 'curricula' and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────────────────────── Bootstrap the first administrator ─────────────────────────
-- After signing up in the app, run once in the SQL editor (replace the email):
--   update public.profiles set role = 'admin' where email = 'your-admin@example.com';
-- (The protect_role trigger allows this because the SQL editor runs as a privileged role, not a student.)
