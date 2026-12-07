// Reads only public client-side Vite environment variables.
// Never place secret service keys or passwords in frontend files.
const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const SUPABASE_CONFIG = {
  url: rawUrl.replace(/\/+$/, ''),
  anonKey: rawAnonKey,
  isConfigured: Boolean(rawUrl && rawAnonKey),
};
