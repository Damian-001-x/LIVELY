-- LIVELY Studio — Supabase schema
-- Run in: Supabase Dashboard → SQL Editor (project: folio-publishing-suite or a new LIVELY project)
-- Creates prefixed tables so it can safely coexist with other apps.

create extension if not exists pgcrypto;

create table if not exists public.lively_profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  display_name text,
  role text not null default 'editor' check (role in ('admin','editor','viewer')),
  plan text not null default 'Creator',
  credits int not null default 2500,
  created_at timestamptz not null default now()
);

create table if not exists public.lively_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.lively_profiles(id) on delete set null,
  name text not null default 'Untitled Live Project',
  ratio text not null default '16:9',
  data jsonb not null default '{}'::jsonb,   -- clips, texts, character, style, grade
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lively_characters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.lively_profiles(id) on delete set null,
  name text not null,
  config jsonb not null default '{}'::jsonb,  -- full character config (see Character.jsx)
  created_at timestamptz not null default now()
);

create table if not exists public.lively_renders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.lively_projects(id) on delete cascade,
  format text not null default 'WebM',
  status text not null default 'queued',      -- queued | rendering | ready | failed
  progress int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.lively_audit (
  id uuid primary key default gen_random_uuid(),
  actor text,
  action text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: authenticated users manage their own rows; admins (role=admin) manage all via service key / policies below.
alter table public.lively_profiles enable row level security;
alter table public.lively_projects enable row level security;
alter table public.lively_characters enable row level security;
alter table public.lively_renders enable row level security;
alter table public.lively_audit enable row level security;

create policy "profiles self" on public.lively_profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

create policy "projects own" on public.lively_projects for all
  using (auth.uid() = owner_id or owner_id is null) with check (auth.uid() = owner_id or owner_id is null);

create policy "characters own" on public.lively_characters for all
  using (auth.uid() = owner_id or owner_id is null) with check (auth.uid() = owner_id or owner_id is null);

create policy "renders read" on public.lively_renders for select
  using (auth.role() = 'authenticated');

create policy "audit insert" on public.lively_audit for insert
  with check (auth.role() = 'authenticated');

create policy "audit read" on public.lively_audit for select
  using (auth.role() = 'authenticated');

-- Storage bucket for media exports (create via Dashboard → Storage, or uncomment):
-- insert into storage.buckets (id, name, public) values ('lively-media','lively-media', true)
--   on conflict (id) do nothing;
