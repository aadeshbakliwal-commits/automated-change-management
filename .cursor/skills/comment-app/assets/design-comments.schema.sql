-- Design Comments — Supabase schema & policies
-- =============================================================================
-- DEMO ONLY: the policies at the bottom intentionally grant the anonymous role
-- unrestricted read/write/delete access to every row in these two tables.
-- project_key is only a namespace, not authorization. Anyone with the project
-- URL and anon key can query or modify comments across every project key.
--
-- Use only for disposable, non-sensitive, access-controlled demos. For public,
-- durable, or sensitive use, require authenticated users and replace these
-- policies with reviewer/owner-scoped policies or use an approved backend.
--
-- Setup:
--   1. Create a Supabase project        → https://supabase.com
--   2. SQL Editor → paste & run this entire file
--   3. Project Settings → API → copy the "Project URL" and the "anon public" key
--   4. Provide them to the widget (see index.html → window.CommentApp.config),
--      e.g.
--        supabaseUrl:     'https://YOUR-PROJECT.supabase.co'
--        supabaseAnonKey: 'eyJhbGciOi...'   (anon/public key, never service-role)
--
-- An anon key is expected to be visible in browser code. The RLS policies, not
-- secrecy of that key or project_key, must enforce any real access control.
-- =============================================================================

create extension if not exists pgcrypto;

-- Threads (one per pin) ------------------------------------------------------
create table if not exists public.dc_threads (
  id          uuid primary key default gen_random_uuid(),
  project_key text not null
              constraint dc_threads_project_key_length
              check (char_length(project_key) between 1 and 120),
  route       text,
  anchor      jsonb,
  resolved    boolean not null default false,
  git_sha     text,
  branch      text,
  deploy_url  text,
  viewport    jsonb,
  created_by  text
              constraint dc_threads_created_by_length
              check (created_by is null or char_length(btrim(created_by)) between 1 and 80),
  created_at  timestamptz not null default now(),
  constraint dc_threads_id_project_unique unique (id, project_key)
);

-- Comments (one or more per thread) ------------------------------------------
create table if not exists public.dc_comments (
  id          uuid primary key default gen_random_uuid(),
  thread_id   uuid not null,
  project_key text not null
              constraint dc_comments_project_key_length
              check (char_length(project_key) between 1 and 120),
  body        text not null
              constraint dc_comments_body_length
              check (char_length(btrim(body)) between 1 and 5000),
  created_by  text
              constraint dc_comments_created_by_length
              check (created_by is null or char_length(btrim(created_by)) between 1 and 80),
  created_at  timestamptz not null default now(),
  constraint dc_comments_thread_project_fkey
    foreign key (thread_id, project_key)
    references public.dc_threads (id, project_key)
    on delete cascade
);

-- CREATE TABLE IF NOT EXISTS does not retrofit constraints on older installs.
-- Add the same limits without scanning legacy rows; new writes are still checked.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_threads'::regclass
      and conname = 'dc_threads_project_key_length'
  ) then
    alter table public.dc_threads
      add constraint dc_threads_project_key_length
      check (char_length(project_key) between 1 and 120) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_threads'::regclass
      and conname = 'dc_threads_created_by_length'
  ) then
    alter table public.dc_threads
      add constraint dc_threads_created_by_length
      check (created_by is null or char_length(btrim(created_by)) between 1 and 80) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_comments'::regclass
      and conname = 'dc_comments_project_key_length'
  ) then
    alter table public.dc_comments
      add constraint dc_comments_project_key_length
      check (char_length(project_key) between 1 and 120) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_comments'::regclass
      and conname = 'dc_comments_body_length'
  ) then
    alter table public.dc_comments
      add constraint dc_comments_body_length
      check (char_length(btrim(body)) between 1 and 5000) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_comments'::regclass
      and conname = 'dc_comments_created_by_length'
  ) then
    alter table public.dc_comments
      add constraint dc_comments_created_by_length
      check (created_by is null or char_length(btrim(created_by)) between 1 and 80) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_threads'::regclass
      and conname = 'dc_threads_id_project_unique'
  ) then
    alter table public.dc_threads
      add constraint dc_threads_id_project_unique unique (id, project_key);
  end if;

  -- Replace the original thread-only foreign key. The composite key prevents a
  -- comment carrying one project_key from attaching to another project's
  -- thread. NOT VALID avoids blocking this upgrade on legacy demo rows while
  -- still enforcing the relationship for every new write.
  alter table public.dc_comments
    drop constraint if exists dc_comments_thread_id_fkey;
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.dc_comments'::regclass
      and conname = 'dc_comments_thread_project_fkey'
  ) then
    alter table public.dc_comments
      add constraint dc_comments_thread_project_fkey
      foreign key (thread_id, project_key)
      references public.dc_threads (id, project_key)
      on delete cascade
      not valid;
  end if;
end
$$;

-- Indexes matching the widget's query patterns ------------------------------
create index if not exists dc_threads_project_created_idx
  on public.dc_threads (project_key, created_at);
create index if not exists dc_comments_project_created_idx
  on public.dc_comments (project_key, created_at);
create index if not exists dc_comments_thread_idx
  on public.dc_comments (thread_id);

-- DEMO-ONLY anonymous Row Level Security policies ----------------------------
alter table public.dc_threads  enable row level security;
alter table public.dc_comments enable row level security;

drop policy if exists "dc_threads_anon_rw" on public.dc_threads;
drop policy if exists "dc_threads_demo_anon_all" on public.dc_threads;
create policy "dc_threads_demo_anon_all" on public.dc_threads
  for all to anon using (true) with check (true);

drop policy if exists "dc_comments_anon_rw" on public.dc_comments;
drop policy if exists "dc_comments_demo_anon_all" on public.dc_comments;
create policy "dc_comments_demo_anon_all" on public.dc_comments
  for all to anon using (true) with check (true);
