-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again: it only adds what is missing and never deletes data.
-- Run it BEFORE deploying a version of the site that needs it.

-- 1. Settings and smaller lists (lib/kv-store.ts).
create table if not exists public.app_kv (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Every save raises the version, so the site can tell when two people saved
-- the same thing at the same moment and redo the later save instead of losing one.
alter table public.app_kv add column if not exists version bigint not null default 0;

create or replace function public.app_bump_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists app_kv_bump_version on public.app_kv;
create trigger app_kv_bump_version before update on public.app_kv
  for each row execute function public.app_bump_version();

-- 2. Lists that grow with every student: one row per item (lib/records.ts).
create table if not exists public.app_records (
  collection text not null,
  id text not null,
  seq bigint generated always as identity,
  student_id text,
  course_id text,
  ref text, -- a lookup value, such as a payment's transaction id
  data jsonb not null,
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

alter table public.app_records add column if not exists ref text;

create index if not exists app_records_by_seq on public.app_records (collection, seq);
create index if not exists app_records_by_student on public.app_records (collection, student_id, seq);
create index if not exists app_records_by_course on public.app_records (collection, course_id, seq);
create index if not exists app_records_by_ref on public.app_records (collection, ref) where ref is not null;

drop trigger if exists app_records_bump_version on public.app_records;
create trigger app_records_bump_version before update on public.app_records
  for each row execute function public.app_bump_version();

-- Only the server (service role key) reads and writes these tables.
alter table public.app_kv enable row level security;
alter table public.app_records enable row level security;
grant all on public.app_kv, public.app_records to service_role;

-- Let the Supabase API see the new table and columns straight away.
notify pgrst, 'reload schema';
