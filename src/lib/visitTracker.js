import {
  fetchWithTimeout,
  getCustomEndpointConfig,
  getSupabaseConfig,
  getSupabaseHeaders,
  isVisitTrackingEnabled,
} from './dbConfig';

const SESSION_KEY = 'portfolio_visit_recorded';
const LOCAL_STORAGE_KEY = 'portfolio_local_visit_count';
const LOCAL_PROJECT_VIEWS_KEY = 'portfolio_project_views';

function readStorage(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function getProviderConfig() {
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

async function trackWithSupabase({ url, key }, alreadyCounted) {
  const headers = getSupabaseHeaders(key);

  if (!alreadyCounted) {
    const res = await fetchWithTimeout(`${url}/rest/v1/rpc/increment_portfolio_visits`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    });

    if (!res.ok) {
      throw new Error(`Supabase RPC failed with status ${res.status}`);
    }

    const count = await res.json();
    return { count: Number(count), source: 'database', provider: 'supabase', fallback: false };
  }

  const res = await fetchWithTimeout(`${url}/rest/v1/portfolio_metrics?id=eq.main&select=visit_count`, {
    headers,
  });

  if (!res.ok) {
    throw new Error(`Supabase query failed with status ${res.status}`);
  }

  const rows = await res.json();
  const count = rows?.[0]?.visit_count ?? 0;
  return { count: Number(count), source: 'database', provider: 'supabase', fallback: false };
}

async function trackWithCustomEndpoint({ url }, alreadyCounted) {
  const res = await fetchWithTimeout(url, {
    method: alreadyCounted ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`Analytics endpoint failed with status ${res.status}`);
  }

  const data = await res.json();
  const count = data?.visits ?? data?.visit_count ?? data?.count ?? 0;
  return { count: Number(count), source: 'database', provider: 'custom', fallback: false };
}

function trackLocally(alreadyCounted, fallback = false) {
  const raw = readStorage(window.localStorage, LOCAL_STORAGE_KEY);
  const current = Number.parseInt(raw || '0', 10) || 0;
  const next = alreadyCounted ? Math.max(current, 1) : current + 1;
  writeStorage(window.localStorage, LOCAL_STORAGE_KEY, String(next));
  return { count: next, source: 'local', provider: 'local', fallback };
}

function readLocalProjectViews() {
  const raw = readStorage(window.localStorage, LOCAL_PROJECT_VIEWS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function recordProjectViewLocally(projectId, fallback = false) {
  const views = readLocalProjectViews();
  const nextCount = (Number(views[projectId]) || 0) + 1;
  views[projectId] = nextCount;
  writeStorage(window.localStorage, LOCAL_PROJECT_VIEWS_KEY, JSON.stringify(views));
  return { count: nextCount, source: 'local', provider: 'local', fallback };
}

/**
 * Record (once per browser session) and return the portfolio visit count.
 * Falls back cleanly to local storage when database credentials are missing or unreachable.
 */
export async function recordPortfolioVisit() {
  if (!isVisitTrackingEnabled()) {
    return { count: null, source: 'disabled', provider: 'none', fallback: false };
  }

  const alreadyCounted = readStorage(window.sessionStorage, SESSION_KEY) === '1';
  const config = getProviderConfig();

  try {
    let result;
    if (config.type === 'supabase') {
      result = await trackWithSupabase(config, alreadyCounted);
    } else if (config.type === 'custom') {
      result = await trackWithCustomEndpoint(config, alreadyCounted);
    } else {
      result = trackLocally(alreadyCounted, false);
    }

    if (!alreadyCounted) {
      writeStorage(window.sessionStorage, SESSION_KEY, '1');
    }

    return result;
  } catch {
    const fallbackResult = trackLocally(alreadyCounted, config.type !== 'local');
    if (!alreadyCounted) {
      writeStorage(window.sessionStorage, SESSION_KEY, '1');
    }
    return fallbackResult;
  }
}

/**
 * Increment and return the inspection count for a specific project case study.
 * Uses Supabase RPC when configured and falls back to localStorage otherwise.
 */
export async function recordProjectView(projectId) {
  if (!projectId || !isVisitTrackingEnabled()) {
    return { count: null, source: 'disabled', provider: 'none', fallback: false };
  }

  const supabase = getSupabaseConfig();
  if (!supabase) {
    return recordProjectViewLocally(projectId, false);
  }

  try {
    const res = await fetchWithTimeout(`${supabase.url}/rest/v1/rpc/increment_project_view`, {
      method: 'POST',
      headers: getSupabaseHeaders(supabase.key),
      body: JSON.stringify({ target_project_id: projectId }),
    });

    if (!res.ok) {
      throw new Error(`Supabase project view RPC failed with status ${res.status}`);
    }

    const count = await res.json();
    return { count: Number(count), source: 'database', provider: 'supabase', fallback: false };
  } catch {
    return recordProjectViewLocally(projectId, true);
  }
}

/**
 * Load stored project view counts (from Supabase when configured, else localStorage).
 */
export async function fetchProjectViewCounts() {
  if (!isVisitTrackingEnabled()) return {};

  const supabase = getSupabaseConfig();
  if (!supabase) {
    return readLocalProjectViews();
  }

  try {
    const res = await fetchWithTimeout(
      `${supabase.url}/rest/v1/portfolio_project_views?select=project_id,view_count`,
      { headers: getSupabaseHeaders(supabase.key) }
    );

    if (!res.ok) {
      throw new Error(`Supabase project views query failed with status ${res.status}`);
    }

    const rows = await res.json();
    return rows.reduce((acc, row) => {
      if (row?.project_id) {
        acc[row.project_id] = Number(row.view_count) || 0;
      }
      return acc;
    }, {});
  } catch {
    return readLocalProjectViews();
  }
}
