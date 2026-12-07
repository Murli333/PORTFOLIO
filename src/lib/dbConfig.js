/**
 * Read and validate Supabase configuration from Vite environment variables.
 * Returns null if credentials are missing or still set to placeholder values.
 */
export function getSupabaseConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

  const isConfigured =
    Boolean(url && key) &&
    !url.includes('your-project-ref') &&
    !key.includes('your-supabase-anon-key');

  return isConfigured ? { url, key } : null;
}

export function getSupabaseHeaders(key, extra = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}
