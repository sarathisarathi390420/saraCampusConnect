-- CampusConnect: Deduplicate, Clean, and Optimize Supabase Tables
-- Safe to run on an existing database without losing unique records.
-- Run this in Supabase SQL Editor after schema.sql.

begin;

-- 1) Normalize whitespace and casing before deduplication
update public.colleges
set
  name = btrim(name),
  short_code = upper(btrim(short_code)),
  city = btrim(city),
  updated_at = now();

update public.users
set
  name = btrim(name),
  email = lower(btrim(email)),
  department = btrim(department),
  company_name = btrim(company_name),
  updated_at = now();

-- 2) Deduplicate COLLEGES by case-insensitive name
-- Reassign users.college_id to the surviving (oldest) college row first
with ranked_colleges as (
  select
    id,
    lower(btrim(name)) as norm_name,
    first_value(id) over (
      partition by lower(btrim(name))
      order by created_at asc, id asc
    ) as keep_id,
    row_number() over (
      partition by lower(btrim(name))
      order by created_at asc, id asc
    ) as rn
  from public.colleges
),
dup_colleges as (
  select id, keep_id
  from ranked_colleges
  where rn > 1
)
update public.users u
set
  college_id = d.keep_id,
  updated_at = now()
from dup_colleges d
where u.college_id = d.id;

with ranked_colleges as (
  select
    id,
    row_number() over (
      partition by lower(btrim(name))
      order by created_at asc, id asc
    ) as rn
  from public.colleges
)
delete from public.colleges c
using ranked_colleges r
where c.id = r.id
  and r.rn > 1;

-- 3) Deduplicate USERS by normalized email (keep verified, then oldest)
with ranked_users as (
  select
    id,
    row_number() over (
      partition by lower(btrim(email))
      order by is_email_verified desc, created_at asc, id asc
    ) as rn
  from public.users
)
delete from public.users u
using ranked_users r
where u.id = r.id
  and r.rn > 1;

-- 4) Enforce case-insensitive uniqueness and add query-optimization indexes
create unique index if not exists uq_colleges_name_lower
  on public.colleges (lower(name));

create unique index if not exists uq_colleges_short_code_upper
  on public.colleges (upper(short_code));

create unique index if not exists uq_users_email_lower
  on public.users (lower(email));

create index if not exists idx_users_college_approval
  on public.users (college_id, college_approval_status)
  where role = 'student';

create index if not exists idx_users_company_approval
  on public.users (company_approval_status)
  where role = 'company';

commit;

-- 5) Refresh PostgreSQL planner statistics (must run outside transaction)
analyze public.colleges;
analyze public.users;
