-- CampusConnect: Realistic Idempotent Seed Data
-- Safe to run multiple times (uses ON CONFLICT DO NOTHING).
-- Password for all demo accounts: Campus@123

-- 1) Seed Colleges
insert into public.colleges (name, short_code, city, departments)
values
  (
    'Madras Institute of Engineering & Technology',
    'MIET',
    'Chennai',
    array['Computer Science', 'Information Technology', 'Electronics & Communication', 'Mechanical Engineering', 'Artificial Intelligence & Data Science']
  ),
  (
    'Bengaluru College of Computing',
    'BCC',
    'Bengaluru',
    array['Computer Science', 'Information Science', 'Electronics & Communication', 'Electrical Engineering']
  ),
  (
    'Pune Institute of Design & Engineering',
    'PIDE',
    'Pune',
    array['Computer Science', 'Mechanical Engineering', 'Civil Engineering', 'Industrial Design']
  ),
  (
    'Coimbatore National Engineering College',
    'CNEC',
    'Coimbatore',
    array['Computer Science', 'Electrical & Electronics', 'Mechanical Engineering', 'Biotechnology']
  ),
  (
    'Hyderabad Institute of Technology & Sciences',
    'HITS',
    'Hyderabad',
    array['Computer Science', 'Data Science', 'Electronics & Communication', 'Civil Engineering']
  )
on conflict (name) do nothing;

-- 2) Seed Platform Admin
insert into public.users (
  name, email, password_hash, role, is_email_verified,
  college_approval_status, company_approval_status
)
values (
  'Aarav Nair',
  'admin@campusconnect.in',
  '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
  'platform_admin',
  true,
  'approved',
  'approved'
)
on conflict (email) do nothing;

-- 3) Seed College Admins
insert into public.users (
  name, email, password_hash, role, college_id,
  is_email_verified, college_approval_status
)
select
  'Dr. Kavitha Sundaram',
  'dean@miet.edu.in',
  '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
  'college_admin',
  c.id,
  true,
  'approved'
from public.colleges c
where c.short_code = 'MIET'
on conflict (email) do nothing;

insert into public.users (
  name, email, password_hash, role, college_id,
  is_email_verified, college_approval_status
)
select
  'Prof. Raghavendra Rao',
  'dean@bcc.edu.in',
  '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
  'college_admin',
  c.id,
  true,
  'approved'
from public.colleges c
where c.short_code = 'BCC'
on conflict (email) do nothing;

-- 4) Seed Students (approved & pending across colleges)
insert into public.users (
  name, email, password_hash, role, college_id, department, year,
  is_email_verified, college_approval_status
)
select
  v.name,
  v.email,
  '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
  'student',
  c.id,
  v.department,
  v.year,
  v.is_verified,
  v.approval_status
from (
  values
    ('Riya Sharma', 'riya@miet.edu.in', 'MIET', 'Computer Science', '3rd Year', true, 'approved'),
    ('Karthik Raj', 'karthik@miet.edu.in', 'MIET', 'Electronics & Communication', '2nd Year', true, 'pending'),
    ('Ananya Verma', 'ananya@bcc.edu.in', 'BCC', 'Information Science', '4th Year', true, 'approved'),
    ('Rohan Deshmukh', 'rohan@pide.edu.in', 'PIDE', 'Mechanical Engineering', '3rd Year', true, 'approved'),
    ('Divya Krishnan', 'divya@cnec.edu.in', 'CNEC', 'Computer Science', '2nd Year', false, 'pending')
) as v(name, email, short_code, department, year, is_verified, approval_status)
join public.colleges c on c.short_code = v.short_code
on conflict (email) do nothing;

-- 5) Seed Companies (approved & pending)
insert into public.users (
  name, email, password_hash, role,
  company_name, company_website, recruiter_title,
  is_email_verified, company_approval_status
)
values
  (
    'Meera Krishnan',
    'meera@kestrelworks.io',
    '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
    'company',
    'Kestrel Works',
    'https://kestrelworks.io',
    'Engineering Recruiter',
    true,
    'pending'
  ),
  (
    'Vikram Mehta',
    'vikram@finledger.in',
    '$2a$12$jDit0xRwB29m.9AfFPtQe.Ffm9.69982DeO4aYntDu5mRhg6m8NUe',
    'company',
    'FinLedger Labs',
    'https://finledger.in',
    'University Hiring Lead',
    true,
    'approved'
  )
on conflict (email) do nothing;
