-- Payments and course enrollments, one row each. Run in Supabase: SQL Editor -> New query -> paste -> Run.
--
-- Run it AFTER the new code is deployed. It is safe to run again: it only adds what is missing.
-- Until it has run, the site keeps using the old app_kv storage, so nothing breaks in between.
--
-- Why: payments used to be one JSON list in app_kv. Two servers saving at the same moment could
-- overwrite each other and lose a payment. With one row per payment that cannot happen, and a
-- unique index stops the same Transaction ID from being saved twice.

begin;

create table if not exists public.payments (
  id text primary key,
  student_id text not null default '',
  student_name text not null,
  student_email text not null default '',
  course_id text not null default '',
  course_title text not null,
  amount numeric(12, 2) not null default 0 check (amount >= 0),
  method text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'paid', 'failed')),
  transaction_id text not null default '',
  sender_number text not null default '',
  screenshot text not null default '',
  source text not null default 'manual' check (source in ('sslcommerz', 'manual')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One Transaction ID per payment source (blank IDs are allowed for admin entries without one).
create unique index if not exists payments_source_transaction_key
  on public.payments (source, transaction_id) where transaction_id <> '';
create index if not exists payments_created_at_idx on public.payments (created_at desc, id desc);
create index if not exists payments_student_idx on public.payments (student_id);

create table if not exists public.enrollments (
  student_id text not null,
  course_id text not null,
  enrolled_at timestamptz not null default now(),
  primary key (student_id, course_id)
);
create index if not exists enrollments_course_idx on public.enrollments (course_id);

-- Only the server (service role key) reads and writes these tables.
alter table public.payments enable row level security;
alter table public.enrollments enable row level security;
revoke all on public.payments, public.enrollments from anon, authenticated;

-- Enrolls a student unless the course is full. A lock per course makes the seat check and the
-- insert one step, so two students can never take the last seat at the same time.
-- Returns 'enrolled', 'already' or 'full'.
create or replace function public.enroll_student(p_student_id text, p_course_id text, p_cap integer)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  taken integer;
begin
  perform pg_advisory_xact_lock(hashtext('enroll:' || p_course_id));
  if exists (select 1 from public.enrollments where student_id = p_student_id and course_id = p_course_id) then
    return 'already';
  end if;
  select count(*) into taken from public.enrollments where course_id = p_course_id;
  if taken >= p_cap then
    return 'full';
  end if;
  insert into public.enrollments (student_id, course_id) values (p_student_id, p_course_id);
  return 'enrolled';
end;
$$;

revoke all on function public.enroll_student(text, text, integer) from public, anon, authenticated;
grant execute on function public.enroll_student(text, text, integer) to service_role;

-- ── Copy the existing data out of app_kv (skips rows that are already copied) ──

-- Payments: the 'payments' key holds a JSON list.
insert into public.payments (
  id, student_id, student_name, student_email, course_id, course_title, amount, method,
  status, transaction_id, sender_number, screenshot, source, created_at, updated_at
)
select
  p->>'id',
  coalesce(p->>'studentId', ''),
  coalesce(nullif(p->>'studentName', ''), 'Unknown'),
  coalesce(p->>'studentEmail', ''),
  coalesce(p->>'courseId', ''),
  coalesce(nullif(p->>'courseTitle', ''), 'Unknown course'),
  greatest(coalesce((p->>'amount')::numeric, 0), 0),
  coalesce(p->>'method', ''),
  case when p->>'status' in ('pending', 'approved', 'rejected', 'paid', 'failed') then p->>'status' else 'pending' end,
  coalesce(p->>'transactionId', ''),
  coalesce(p->>'senderNumber', ''),
  coalesce(p->>'screenshot', ''),
  case when p->>'source' = 'sslcommerz' then 'sslcommerz' else 'manual' end,
  coalesce((p->>'createdAt')::timestamptz, now()),
  coalesce((p->>'updatedAt')::timestamptz, (p->>'createdAt')::timestamptz, now())
from public.app_kv kv,
  jsonb_array_elements(case when jsonb_typeof(kv.data) = 'array' then kv.data else '[]'::jsonb end) as p
where kv.key = 'payments' and coalesce(p->>'id', '') <> ''
on conflict do nothing;

-- Enrollments: 'enroll-student:<id>' lists hold a student's courses; students without one are
-- in the older 'enrollments' map. The enrollment date comes from 'enroll-at:<student>:<course>',
-- then the older 'enrollment-dates' map, then the student's first paid/approved payment.
with own as (
  select substr(key, length('enroll-student:') + 1) as student_id, data
  from public.app_kv
  where key like 'enroll-student:%' and jsonb_typeof(data) = 'array'
),
legacy as (
  select entry.key as student_id, entry.value as data
  from public.app_kv kv,
    jsonb_each(case when jsonb_typeof(kv.data) = 'object' then kv.data else '{}'::jsonb end) as entry
  where kv.key = 'enrollments'
    and jsonb_typeof(entry.value) = 'array'
    and entry.key not in (select student_id from own)
),
pairs as (
  select student_id, jsonb_array_elements_text(data) as course_id from own
  union
  select student_id, jsonb_array_elements_text(data) as course_id from legacy
),
dates as (
  select entry.key as student_id, course.key as course_id, course.value as at
  from public.app_kv kv,
    jsonb_each(case when jsonb_typeof(kv.data) = 'object' then kv.data else '{}'::jsonb end) as entry,
    jsonb_each_text(case when jsonb_typeof(entry.value) = 'object' then entry.value else '{}'::jsonb end) as course
  where kv.key = 'enrollment-dates'
)
insert into public.enrollments (student_id, course_id, enrolled_at)
select
  pairs.student_id,
  pairs.course_id,
  coalesce(
    (select (single.data #>> '{}')::timestamptz from public.app_kv single
      where single.key = 'enroll-at:' || pairs.student_id || ':' || pairs.course_id and jsonb_typeof(single.data) = 'string'),
    (select dates.at::timestamptz from dates where dates.student_id = pairs.student_id and dates.course_id = pairs.course_id),
    (select min(pay.updated_at) from public.payments pay
      where pay.student_id = pairs.student_id and pay.course_id = pairs.course_id and pay.status in ('paid', 'approved')),
    now()
  )
from pairs
where pairs.student_id <> '' and pairs.course_id <> ''
on conflict do nothing;

-- Stop (and save nothing) if a payment could not be copied, e.g. two payments share a Transaction ID.
do $$
declare
  listed integer;
  copied integer;
begin
  select count(distinct p->>'id') into listed
  from public.app_kv kv,
    jsonb_array_elements(case when jsonb_typeof(kv.data) = 'array' then kv.data else '[]'::jsonb end) as p
  where kv.key = 'payments' and coalesce(p->>'id', '') <> '';
  select count(*) into copied
  from public.payments pay
  where pay.id in (
    select p->>'id' from public.app_kv kv,
      jsonb_array_elements(case when jsonb_typeof(kv.data) = 'array' then kv.data else '[]'::jsonb end) as p
    where kv.key = 'payments'
  );
  if copied < listed then
    raise exception 'Only % of % saved payments could be copied. Two payments probably share a Transaction ID: fix them in Admin -> Payments, then run this file again.', copied, listed;
  end if;
end;
$$;

commit;
