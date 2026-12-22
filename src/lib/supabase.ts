import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Stop early with a clear message instead of failing later with a confusing one.
if (!url || !anonKey) {
  throw new Error(
    'Missing Supabase settings. Copy .env.example to .env.local and fill in both values.'
  );
}

// Created once and imported everywhere. Do not call createClient anywhere else.
export const supabase = createClient(url, anonKey);