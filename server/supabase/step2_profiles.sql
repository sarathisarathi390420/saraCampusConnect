-- CampusConnect Step 2: Student Profiles & Privacy Schema
-- Run this in your Supabase SQL Editor.

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  bio text not null default '',
  phone text not null default '',
  photo_url text not null default '',
  resume_url text not null default '',
  resume_filename text not null default '',
  skills text[] not null default '{}',
  github_url text not null default '',
  linkedin_url text not null default '',
  portfolio_url text not null default '',
  graduation_year text not null default '',
  gpa text not null default '',
  show_contact_to_companies boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_profiles_user_id
  on public.student_profiles (user_id);

create index if not exists idx_student_profiles_skills_gin
  on public.student_profiles using gin (skills);
