simport bcrypt from 'bcryptjs';
import { supabase } from './supabase.js';

/**
 * Idempotently seeds starter colleges and demo accounts into Supabase.
 * Uses ON CONFLICT ignoreDuplicates so re-running never creates duplicates.
 */
export async function seedInitialData() {
  const starterColleges = [
    {
      name: 'Madras Institute of Engineering & Technology',
      short_code: 'MIET',
      city: 'Chennai',
      departments: [
        'Computer Science',
        'Information Technology',
        'Electronics & Communication',
        'Mechanical Engineering',
        'Artificial Intelligence & Data Science',
      ],
    },
    {
      name: 'Bengaluru College of Computing',
      short_code: 'BCC',
      city: 'Bengaluru',
      departments: [
        'Computer Science',
        'Information Science',
        'Electronics & Communication',
        'Electrical Engineering',
      ],
    },
    {
      name: 'Pune Institute of Design & Engineering',
      short_code: 'PIDE',
      city: 'Pune',
      departments: [
        'Computer Science',
        'Mechanical Engineering',
        'Civil Engineering',
        'Industrial Design',
      ],
    },
    {
      name: 'Coimbatore National Engineering College',
      short_code: 'CNEC',
      city: 'Coimbatore',
      departments: [
        'Computer Science',
        'Electrical & Electronics',
        'Mechanical Engineering',
        'Biotechnology',
      ],
    },
    {
      name: 'Hyderabad Institute of Technology & Sciences',
      short_code: 'HITS',
      city: 'Hyderabad',
      departments: [
        'Computer Science',
        'Data Science',
        'Electronics & Communication',
        'Civil Engineering',
      ],
    },
  ];

  const { error: upsertColErr } = await supabase
    .from('colleges')
    .upsert(starterColleges, { onConflict: 'name', ignoreDuplicates: true });

  if (upsertColErr) {
    throw new Error(`Failed to seed colleges: ${upsertColErr.message}`);
  }

  const { data: colleges, error: fetchColErr } = await supabase
    .from('colleges')
    .select('id, short_code');

  if (fetchColErr) {
    throw new Error(`Failed to fetch colleges for seeding: ${fetchColErr.message}`);
  }

  const collegeByCode = Object.fromEntries((colleges || []).map((c) => [c.short_code, c.id]));
  const demoPass = await bcrypt.hash('Campus@123', 12);

  const starterUsers = [
    {
      name: 'Aarav Nair',
      email: 'admin@campusconnect.in',
      password_hash: demoPass,
      role: 'platform_admin',
      college_id: null,
      department: '',
      year: '',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'approved',
      company_approval_status: 'approved',
    },
    {
      name: 'Dr. Kavitha Sundaram',
      email: 'dean@miet.edu.in',
      password_hash: demoPass,
      role: 'college_admin',
      college_id: collegeByCode.MIET || null,
      department: '',
      year: '',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'approved',
      company_approval_status: 'pending',
    },
    {
      name: 'Prof. Raghavendra Rao',
      email: 'dean@bcc.edu.in',
      password_hash: demoPass,
      role: 'college_admin',
      college_id: collegeByCode.BCC || null,
      department: '',
      year: '',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'approved',
      company_approval_status: 'pending',
    },
    {
      name: 'Riya Sharma',
      email: 'riya@miet.edu.in',
      password_hash: demoPass,
      role: 'student',
      college_id: collegeByCode.MIET || null,
      department: 'Computer Science',
      year: '3rd Year',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'approved',
      company_approval_status: 'pending',
    },
    {
      name: 'Karthik Raj',
      email: 'karthik@miet.edu.in',
      password_hash: demoPass,
      role: 'student',
      college_id: collegeByCode.MIET || null,
      department: 'Electronics & Communication',
      year: '2nd Year',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'pending',
      company_approval_status: 'pending',
    },
    {
      name: 'Ananya Verma',
      email: 'ananya@bcc.edu.in',
      password_hash: demoPass,
      role: 'student',
      college_id: collegeByCode.BCC || null,
      department: 'Information Science',
      year: '4th Year',
      company_name: '',
      company_website: '',
      recruiter_title: '',
      is_email_verified: true,
      college_approval_status: 'approved',
      company_approval_status: 'pending',
    },
    {
      name: 'Meera Krishnan',
      email: 'meera@kestrelworks.io',
      password_hash: demoPass,
      role: 'company',
      college_id: null,
      department: '',
      year: '',
      company_name: 'Kestrel Works',
      company_website: 'https://kestrelworks.io',
      recruiter_title: 'Engineering Recruiter',
      is_email_verified: true,
      college_approval_status: 'pending',
      company_approval_status: 'pending',
    },
    {
      name: 'Vikram Mehta',
      email: 'vikram@finledger.in',
      password_hash: demoPass,
      role: 'company',
      college_id: null,
      department: '',
      year: '',
      company_name: 'FinLedger Labs',
      company_website: 'https://finledger.in',
      recruiter_title: 'University Hiring Lead',
      is_email_verified: true,
      college_approval_status: 'pending',
      company_approval_status: 'approved',
    },
  ];

  const { error: upsertUserErr } = await supabase
    .from('users')
    .upsert(starterUsers, { onConflict: 'email', ignoreDuplicates: true });

  if (upsertUserErr) {
    throw new Error(`Failed to seed demo users: ${upsertUserErr.message}`);
  }
}
