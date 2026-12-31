import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY?.trim() ||
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
  process.env.SUPABASE_ANON_KEY?.trim() ||
  process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing SUPABASE_URL or Supabase API key in server/.env. Please add your Supabase credentials.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export async function verifySupabaseConnection() {
  const { error } = await supabase.from('colleges').select('id').limit(1);
  if (error) {
    if (error.code === '42P01' || error.message?.includes('Could not find the table')) {
      console.warn(
        '\n[Supabase] Connected to Supabase, but tables do not exist yet.\n' +
          'Run server/supabase/schema.sql in your Supabase SQL Editor, then restart the server.\n'
      );
      return { connected: true, schemaReady: false, error: error.message };
    }
    throw new Error(`Supabase connection check failed: ${error.message}`);
  }
  console.log('Connected to Supabase database');
  return { connected: true, schemaReady: true };
}
