import { createClient } from '@supabase/supabase-js';

// Publishable anon key: aman di frontend, keamanan dari Supabase Auth + RLS.
// Bisa dioverride lewat environment variable di Netlify.
const FALLBACK_URL = 'https://tzsnbgyqedoxlsrgzfjo.supabase.co';
const FALLBACK_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR6c25iZ3lxZWRveGxzcmd6ZmpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MTQzNTgsImV4cCI6MjExMjM5MDM1OH0.wUhpCj9JCR9JWc95eZnCeuVCcvCRVf1gWg4Dq2QtElQ';

const url = import.meta.env.VITE_SUPABASE_URL || FALLBACK_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || FALLBACK_ANON_KEY;

export const supabase = createClient(url, anonKey);
