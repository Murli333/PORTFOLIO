const DEFAULT_TIMEOUT_MS = 5000;

function readEnvValue(envKey) {
  const raw = import.meta.env[envKey];
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function isValidHttpUrl(value) {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidRelativeApiPath(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');
}

function isServiceRoleKey(key) {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3 || typeof atob !== 'function') return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    return payload?.role === 'service_role';
  } catch {
    return false;
  }
}

/**
 * Read and validate Supabase configuration from Vite environment variables.
 * Returns null if credentials are missing or still set to placeholder values.
 */
export function getSupabaseConfig() {
  const rawUrl = readEnvValue('VITE_SUPABASE_URL');
  const url = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  const key = readEnvValue('VITE_SUPABASE_ANON_KEY');

  const isConfigured =
    Boolean(url && key) &&
    isValidHttpUrl(url) &&
    !/\s/.test(key) &&
    !isServiceRoleKey(key) &&
    !url.includes('your-project-ref') &&
    !key.includes('your-supabase-anon-key') &&
    !key.includes('your_supabase_anon_key') &&
    !key.includes('your-publishable-key');

  return isConfigured ? { url, key } : null;
}

/**
 * Read and validate an optional custom REST endpoint from Vite env vars.
 * Supports full http(s) URLs as well as same-origin relative API paths (e.g. /api/visits).
 */
export function getCustomEndpointConfig(envKey) {
  const raw = readEnvValue(envKey).replace(/\/+$/, '');
  if (!raw || raw.includes('your-api.example.com')) {
    return null;
  }
  if (!isValidHttpUrl(raw) && !isValidRelativeApiPath(raw)) {
    return null;
  }
  return raw;
}

export function isVisitTrackingEnabled() {
  const flag = readEnvValue('VITE_ENABLE_VISIT_TRACKING').toLowerCase();
  return flag !== 'false' && flag !== '0';
}

export function getDbTimeoutMs() {
  const raw = Number.parseInt(readEnvValue('VITE_DB_TIMEOUT_MS'), 10);
  if (Number.isFinite(raw) && raw >= 500 && raw <= 30000) {
    return raw;
  }
  return DEFAULT_TIMEOUT_MS;
}

export function getSupabaseHeaders(key, extra = {}) {
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    ...extra,
  };

  // Legacy anon keys are JWTs; newer sb_publishable_ keys only use the apikey header.
  if (!key.startsWith('sb_')) {
    headers.Authorization = `Bearer ${key}`;
  }

  return headers;
}

/**
 * Resolve the active analytics backend from environment configuration.
 * Precedence: Supabase REST/RPC -> custom analytics endpoint -> local fallback.
 */
export function getAnalyticsProvider() {
  const supabase = getSupabaseConfig();
  if (supabase) {
    return { type: 'supabase', ...supabase };
  }

  const customEndpoint = getCustomEndpointConfig('VITE_ANALYTICS_ENDPOINT');
  if (customEndpoint) {
    return { type: 'custom', url: customEndpoint };
  }

  return { type: 'local' };
}

/**
 * Summarize the active analytics configuration without exposing credentials.
 */
export function getAnalyticsStatus() {
  const provider = getAnalyticsProvider();
  return {
    enabled: isVisitTrackingEnabled(),
    provider: provider.type,
    configured: provider.type !== 'local',
    timeoutMs: getDbTimeoutMs(),
  };
}

/**
 * Report configured database capabilities across analytics and contact forms without exposing secrets.
 */
export function getDatabaseCapabilities() {
  const supabase = getSupabaseConfig();
  const customAnalytics = getCustomEndpointConfig('VITE_ANALYTICS_ENDPOINT');
  const customContact = getCustomEndpointConfig('VITE_CONTACT_ENDPOINT');

  return {
    hasSupabase: Boolean(supabase),
    hasCustomAnalytics: Boolean(customAnalytics),
    hasCustomContact: Boolean(customContact),
    analyticsConfigured: Boolean(supabase || customAnalytics),
    visitTrackingEnabled: isVisitTrackingEnabled(),
    timeoutMs: getDbTimeoutMs(),
    analyticsProvider: supabase ? 'supabase' : customAnalytics ? 'custom' : 'local',
    contactProvider: supabase ? 'supabase' : customContact ? 'custom' : 'none',
  };
}

/**
 * Map a failed database fetch or response into a safe, non-secret diagnostic code.
 */
export function classifyDatabaseError(error) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'offline';
  }
  if (error?.message === 'Network offline') {
    return 'offline';
  }
  if (error?.name === 'AbortError') {
    return 'timeout';
  }
  if (typeof error?.status === 'number') {
    return 'http_error';
  }
  if (error?.code === 'INVALID_RESPONSE') {
    return 'invalid_response';
  }
  return 'unreachable';
}

/**
 * Fetch wrapper with an explicit timeout and offline guard so DB calls fail cleanly.
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = getDbTimeoutMs()) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('Network offline');
  }

  const controller = new AbortController();
  const timerId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timerId);
  }
}
