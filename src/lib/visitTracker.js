import { getSupabaseConfig, getSupabaseHeaders } from './dbConfig';

const SESSION_KEY = 'portfolio_visit_recorded';
const LOCAL_STORAGE_KEY = 'portfolio_local_visit_count';

function getProviderConfig() {
  const supabase = getSupabaseConfig();
  if (supabase) {
    return { type: 'supabase', ...supabase };
  }

  const customEndpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT?.trim().replace(/\/+$/, '');
  if (customEndpoint) {
    return { type: 'custom', url: customEndpoint };
  }

  return { type: 'local' };
}

async function trackWithSupabase({ url, key }, alreadyCounted) {
  const headers = getSupabaseHeaders(key);

  if (!alreadyCounted) {
    const res = await fetch(`${url}/rest/v1/rpc/increment_portfolio_visits`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    });

    if (!res.ok) {
      throw new Error(`Supabase RPC failed with status ${res.status}`);
    }

    const count = await res.json();
    return { count: Number(count), source: 'database' };
  }

  const res = await fetch(`${url}/rest/v1/portfolio_metrics?id=eq.main&select=visit_count`, {
    headers,
  });

  if (!res.ok) {
    throw new Error(`Supabase query failed with status ${res.status}`);
  }

  const rows = await res.json();
  const count = rows?.[0]?.visit_count ?? 0;
  return { count: Number(count), source: 'database' };
}

async function trackWithCustomEndpoint({ url }, alreadyCounted) {
  const res = await fetch(url, {
    method: alreadyCounted ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Analytics endpoint failed with status ${res.status}`);
  }

  const data = await res.json();
  const count = data?.visits ?? data?.visit_count ?? data?.count ?? 0;
  return { count: Number(count), source: 'database' };
}

function trackLocally(alreadyCounted) {
  const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
  const current = Number.parseInt(raw || '0', 10) || 0;
  const next = alreadyCounted ? Math.max(current, 1) : current + 1;
  window.localStorage.setItem(LOCAL_STORAGE_KEY, String(next));
  return { count: next, source: 'local' };
}

/**
 * Record (once per browser session) and return the portfolio visit count.
 * Falls back cleanly to local storage when database credentials are not configured.
 */
export async function recordPortfolioVisit() {
  const alreadyCounted = window.sessionStorage.getItem(SESSION_KEY) === '1';
  const config = getProviderConfig();

  try {
    let result;
    if (config.type === 'supabase') {
      result = await trackWithSupabase(config, alreadyCounted);
    } else if (config.type === 'custom') {
      result = await trackWithCustomEndpoint(config, alreadyCounted);
    } else {
      result = trackLocally(alreadyCounted);
    }

    if (!alreadyCounted) {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    }

    return result;
  } catch {
    const fallback = trackLocally(alreadyCounted);
    if (!alreadyCounted) {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    }
    return fallback;
  }
}
