-- CampusConnect: CRUD Operations & Database Integrity Tests
-- Run individual sections in Supabase SQL Editor.

-- =========================================================
-- A. CREATE (INSERT)
-- =========================================================

-- Create a new college
insert into public.colleges (name, short_code, city, departments)
values (
  'Kochi Institute of Engineering',
  'KIE',
  'Kochi',
  array['Computer Science', 'Electronics & Communication', 'Naval Architecture']
)
on conflict (name) do nothing
returning id, name, short_code, city;

-- Create a new student linked to a college
insert into public.users (
  name, email, password_hash, role, college_id, department, year,
  is_email_verified, college_approval_status
)
select
  'Nikhil Menon',
  'nikhil@kie.edu.in',
  '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
  'student',
  c.id,
  'Computer Science',
  '2nd Year',
  false,
  'pending'
from public.colleges c
where c.short_code = 'KIE'
on conflict (email) do nothing
returning id, name, email, role, college_approval_status;

-- =========================================================
-- B. READ (SELECT)
-- =========================================================

-- List all colleges with student counts
select
  c.id,
  c.name,
  c.short_code,
  c.city,
  count(u.id) filter (where u.role = 'student') as total_students,
  count(u.id) filter (where u.role = 'student' and u.college_approval_status = 'approved') as approved_students
from public.colleges c
left join public.users u on u.college_id = c.id
group by c.id
order by c.name asc;

-- List pending student approvals for a specific college (e.g. MIET)
select
  u.id,
  u.name,
  u.email,
  u.department,
  u.year,
  u.is_email_verified,
  u.college_approval_status,
  u.created_at
from public.users u
join public.colleges c on c.id = u.college_id
where c.short_code = 'MIET'
  and u.role = 'student'
  and u.college_approval_status = 'pending'
order by u.created_at desc;

-- List companies by approval status
select
  id,
  company_name,
  company_website,
  name as recruiter_name,
  email,
  company_approval_status,
  created_at
from public.users
where role = 'company'
order by company_approval_status asc, created_at desc;

-- =========================================================
-- C. UPDATE
-- =========================================================

-- College admin approves a student
update public.users
set
  college_approval_status = 'approved',
  college_approval_note = 'Verified against college roll list',
  updated_at = now()
where email = 'karthik@miet.edu.in'
  and role = 'student'
returning id, name, email, college_approval_status;

-- Platform admin approves a company
update public.users
set
  company_approval_status = 'approved',
  company_approval_note = 'Verified domain and recruiter',
  updated_at = now()
where email = 'meera@kestrelworks.io'
  and role = 'company'
returning id, company_name, company_approval_status;

-- =========================================================
-- D. DELETE
-- =========================================================

-- Delete the test student created in section A
delete from public.users
where email = 'nikhil@kie.edu.in'
returning id, email;

-- Delete the test college created in section A
delete from public.colleges
where short_code = 'KIE'
returning id, short_code;

-- =========================================================
-- E. DATABASE INTEGRITY & DUPLICATE TESTS
-- =========================================================

-- 1. Verify zero duplicate college names (case-insensitive) — expect 0 rows
select lower(btrim(name)) as norm_name, count(*)
from public.colleges
group by lower(btrim(name))
having count(*) > 1;

-- 2. Verify zero duplicate emails (case-insensitive) — expect 0 rows
select lower(btrim(email)) as norm_email, count(*)
from public.users
group by lower(btrim(email))
having count(*) > 1;

-- 3. Verify no orphaned college_id references — expect 0 rows
select u.id, u.email, u.college_id
from public.users u
left join public.colleges c on c.id = u.college_id
where u.college_id is not null
  and c.id is null;

-- 4. Verify index usage for email lookup
explain analyze
select id, name, role
from public.users
where lower(email) = 'riya@miet.edu.in';
