-- CampusConnect Supabase PostgreSQL Schema
-- Run this once in your Supabase project's SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.colleges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_code text not null,
  city text not null,
  departments text[] not null default array[
    'Computer Science',
    'Information Technology',
    'Electronics & Communication',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering'
  ],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null check (role in ('student', 'college_admin', 'company', 'platform_admin')),

  is_email_verified boolean not null default false,
  email_verify_token_hash text,
  email_verify_expires timestamptz,

  reset_password_token_hash text,
  reset_password_expires timestamptz,

  college_id uuid references public.colleges(id) on delete set null,
  department text not null default '',
  year text not null default '' check (year in ('1st Year', '2nd Year', '3rd Year', '4th Year', 'PG / Masters', '')),
  college_approval_status text not null default 'pending' check (college_approval_status in ('pending', 'approved', 'rejected')),
  college_approval_note text not null default '',

  company_name text not null default '',
  company_website text not null default '',
  recruiter_title text not null default '',
  company_approval_status text not null default 'pending' check (company_approval_status in ('pending', 'approved', 'rejected')),
  company_approval_note text not null default '',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);
create index if not exists idx_users_role on public.users (role);
create index if not exists idx_users_college_id on public.users (college_id);
create index if not exists idx_colleges_name on public.colleges (name);

-- Note: Keep RLS disabled on these backend-only tables if using SUPABASE_ANON_KEY
-- from the Express server, or set SUPABASE_SERVICE_ROLE_KEY in server/.env if you enable RLS.
