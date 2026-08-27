/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_URL_KEY = 'supabase_project_url';
const STORAGE_KEY_KEY = 'supabase_anon_key';

export interface SupabaseConfig {
  url: string;
  key: string;
}

export function getStoredSupabaseConfig(): SupabaseConfig {
  const url = localStorage.getItem(STORAGE_URL_KEY) || import.meta.env.VITE_SUPABASE_URL || '';
  const key = localStorage.getItem(STORAGE_KEY_KEY) || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  return { url, key };
}

export function saveSupabaseConfig(url: string, key: string) {
  localStorage.setItem(STORAGE_URL_KEY, url.trim());
  localStorage.setItem(STORAGE_KEY_KEY, key.trim());
  // Reset cached client
  cachedClient = null;
}

let cachedClient: SupabaseClient | null = null;
let cachedConfig: SupabaseConfig = { url: '', key: '' };

export function getSupabaseClient(): SupabaseClient | null {
  const { url, key } = getStoredSupabaseConfig();
  if (!url || !key) {
    cachedClient = null;
    return null;
  }
  if (cachedClient && cachedConfig.url === url && cachedConfig.key === key) {
    return cachedClient;
  }
  try {
    cachedClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    cachedConfig = { url, key };
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}
