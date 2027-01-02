import { supabase } from './supabase.js';

/**
 * Seeds starter colleges into Supabase if not already present.
 * Real user accounts are created directly via /api/auth/register.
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
}
