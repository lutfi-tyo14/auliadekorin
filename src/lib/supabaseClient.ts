import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { normalizeSupabaseUrl } from '../utils/crmLogic';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

const RAW_SUPABASE_URL =
  env.NEXT_PUBLIC_SUPABASE_URL ??
  env.VITE_SUPABASE_URL ??
  (typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_URL : undefined) ??
  '';

const RAW_SUPABASE_ANON_KEY =
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  env.VITE_SUPABASE_ANON_KEY ??
  (typeof process !== 'undefined' ? process.env?.NEXT_PUBLIC_SUPABASE_ANON_KEY : undefined) ??
  '';

export const SUPABASE_URL = normalizeSupabaseUrl(RAW_SUPABASE_URL);
export const SUPABASE_ANON_KEY = RAW_SUPABASE_ANON_KEY.trim();

export const isSupabaseConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  !SUPABASE_URL.includes('YOUR_SUPABASE') &&
  !SUPABASE_URL.includes('your-project-ref') &&
  !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE') &&
  !SUPABASE_ANON_KEY.includes('your-supabase-anon-key');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
