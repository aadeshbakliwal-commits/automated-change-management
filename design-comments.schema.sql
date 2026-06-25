-- Design Comments — Supabase schema & policies
-- =============================================================================
-- Setup:
--   1. Create a Supabase project        → https://supabase.com
--   2. SQL Editor → paste & run this entire file
--   3. Project Settings → API → copy the "Project URL" and the "anon public" key
--   4. Provide them to the widget (see index.html → window.DesignComments.config),
--      e.g.
--        supabaseUrl:     'https://YOUR-PROJECT.supabase.co'
--        supabaseAnonKey: 'eyJhbGciOi...'   (anon/public key — safe in the client)
--
-- The anon key is meant to be public; access is governed by the RLS policies
-- below. These policies are PERMISSIVE (anyone who can load the demo can read,
-- post, resolve, and delete) which fits a private internal review demo. Tighten
-- them if you need stricter control (e.g. only allow deletes by the author).
-- =============================================================================

create extension if not exists pgcrypto;

-- Threads (one per pin) ------------------------------------------------------
create table if not exists public.dc_threads (
  id          uuid primary key default gen_random_uuid(),
  project_key text not null,
  route       text,
  anchor      jsonb,
  resolved    boolean not null default false,
  git_sha     text,
  branch      text,
  deploy_url  text,
  viewport    jsonb,
  created_by  text,
  created_at  timestamptz not null default now()
);

-- Comments (one or more per thread) ------------------------------------------
create table if not exists public.dc_comments (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null references public.dc_threads(id) on delete cascade,
  project_key text not null,
  body        text not null,
  created_by  text,
  created_at  timestamptz not null default now()
);

-- Indexes matching the widget's query patterns ------------------------------
create index if not exists dc_threads_project_created_idx
  on public.dc_threads (project_key, created_at);
create index if not exists dc_comments_project_created_idx
  on public.dc_comments (project_key, created_at);
create index if not exists dc_comments_thread_idx
  on public.dc_comments (thread_id);

-- Row Level Security ---------------------------------------------------------
alter table public.dc_threads  enable row level security;
alter table public.dc_comments enable row level security;

drop policy if exists "dc_threads_anon_rw" on public.dc_threads;
create policy "dc_threads_anon_rw" on public.dc_threads
  for all to anon using (true) with check (true);

drop policy if exists "dc_comments_anon_rw" on public.dc_comments;
create policy "dc_comments_anon_rw" on public.dc_comments
  for all to anon using (true) with check (true);
