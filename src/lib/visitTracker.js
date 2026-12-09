import {
  fetchWithTimeout,
  getAnalyticsProvider,
  getSupabaseHeaders,
  isVisitTrackingEnabled,
} from './dbConfig';

const SESSION_KEY = 'portfolio_visit_recorded';
const SESSION_PROJECTS_KEY = 'portfolio_viewed_projects';
const LOCAL_STORAGE_KEY = 'portfolio_local_visit_count';
const LOCAL_DAILY_KEY = 'portfolio_daily_visit_count';
const LOCAL_PROJECT_VIEWS_KEY = 'portfolio_project_views';

function getTodayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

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

function readJsonStorage(storage, key, fallbackValue) {
  const raw = readStorage(storage, key);
  if (!raw) return fallbackValue;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallbackValue;
  } catch {
    return fallbackValue;
  }
}

function getSessionViewedProjects() {
  const parsed = readJsonStorage(window.sessionStorage, SESSION_PROJECTS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

function markProjectViewedInSession(projectId) {
  const viewed = getSessionViewedProjects();
  if (!viewed.includes(projectId)) {
    writeStorage(window.sessionStorage, SESSION_PROJECTS_KEY, JSON.stringify([...viewed, projectId]));
  }
}

function normalizeViewCountMap(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  return Object.entries(input).reduce((acc, [key, value]) => {
    const numeric = Number(value);
    if (key && Number.isFinite(numeric) && numeric >= 0) {
      acc[key] = numeric;
    }
    return acc;
  }, {});
}

async function fetchSupabaseTodayVisits({ url, key }) {
  try {
    const today = getTodayUtcDate();
    const res = await fetchWithTimeout(
      `${url}/rest/v1/portfolio_daily_visits?visit_date=eq.${today}&select=visit_count`,
      { headers: getSupabaseHeaders(key) }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    const value = rows?.[0]?.visit_count;
    return value === undefined || value === null ? 0 : Number(value);
  } catch {
    return null;
  }
}

async function trackWithSupabase({ url, key }, alreadyCounted) {
  const headers = getSupabaseHeaders(key);
  let totalCount;

  if (!alreadyCounted) {
    const res = await fetchWithTimeout(`${url}/rest/v1/rpc/increment_portfolio_visits`, {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    });

    if (!res.ok) {
      throw new Error(`Supabase RPC failed with status ${res.status}`);
    }

    totalCount = Number(await res.json());
  } else {
    const res = await fetchWithTimeout(
      `${url}/rest/v1/portfolio_metrics?id=eq.main&select=visit_count`,
      { headers }
    );

    if (!res.ok) {
      throw new Error(`Supabase query failed with status ${res.status}`);
    }

    const rows = await res.json();
    totalCount = Number(rows?.[0]?.visit_count ?? 0);
  }

  const todayCount = await fetchSupabaseTodayVisits({ url, key });
  return {
    count: totalCount,
    todayCount,
    source: 'database',
    provider: 'supabase',
    fallback: false,
  };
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
  const rawToday = data?.today ?? data?.todayVisits ?? data?.today_count;
  const todayCount = rawToday === undefined || rawToday === null ? null : Number(rawToday);

  return {
    count: Number(count),
    todayCount: Number.isFinite(todayCount) ? todayCount : null,
    source: 'database',
    provider: 'custom',
    fallback: false,
  };
}

function trackLocally(alreadyCounted, fallback = false) {
  const raw = readStorage(window.localStorage, LOCAL_STORAGE_KEY);
  const current = Number.parseInt(raw || '0', 10) || 0;
  const next = alreadyCounted ? Math.max(current, 1) : current + 1;
  writeStorage(window.localStorage, LOCAL_STORAGE_KEY, String(next));

  const today = getTodayUtcDate();
  const storedDaily = readJsonStorage(window.localStorage, LOCAL_DAILY_KEY, null);
  const currentDaily = storedDaily?.date === today ? Number(storedDaily.count) || 0 : 0;
  const nextDaily = alreadyCounted ? Math.max(currentDaily, 1) : currentDaily + 1;
  writeStorage(
    window.localStorage,
    LOCAL_DAILY_KEY,
    JSON.stringify({ date: today, count: nextDaily })
  );

  return {
    count: next,
    todayCount: nextDaily,
    source: 'local',
    provider: 'local',
    fallback,
  };
}

function readLocalProjectViews() {
  return normalizeViewCountMap(readJsonStorage(window.localStorage, LOCAL_PROJECT_VIEWS_KEY, {}));
}

function recordProjectViewLocally(projectId, fallback = false, increment = true) {
  const views = readLocalProjectViews();
  const currentCount = Number(views[projectId]) || 0;
  const nextCount = increment ? currentCount + 1 : currentCount;
  if (increment) {
    views[projectId] = nextCount;
    writeStorage(window.localStorage, LOCAL_PROJECT_VIEWS_KEY, JSON.stringify(views));
  }
  return { count: nextCount, source: 'local', provider: 'local', fallback };
}

/**
 * Record (once per browser session) and return total + today's portfolio visit counts.
 * Falls back cleanly to local storage when database credentials are missing or unreachable.
 */
export async function recordPortfolioVisit() {
  if (!isVisitTrackingEnabled()) {
    return { count: null, todayCount: null, source: 'disabled', provider: 'none', fallback: false };
  }

  const alreadyCounted = readStorage(window.sessionStorage, SESSION_KEY) === '1';
  const config = getAnalyticsProvider();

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
 * Increment (at most once per browser session) and return the view count for a project.
 * Uses Supabase RPC or custom analytics endpoint when configured, else localStorage.
 */
export async function recordProjectView(projectId) {
  if (!projectId || !isVisitTrackingEnabled()) {
    return { count: null, source: 'disabled', provider: 'none', fallback: false };
  }

  const alreadyViewed = getSessionViewedProjects().includes(projectId);
  const config = getAnalyticsProvider();

  if (alreadyViewed) {
    const counts = await fetchProjectViewCounts();
    return {
      count: counts[projectId] ?? null,
      source: config.type === 'local' ? 'local' : 'database',
      provider: config.type,
      fallback: false,
      deduplicated: true,
    };
  }

  if (config.type === 'local') {
    markProjectViewedInSession(projectId);
    return recordProjectViewLocally(projectId, false, true);
  }

  try {
    let count;
    if (config.type === 'supabase') {
      const res = await fetchWithTimeout(`${config.url}/rest/v1/rpc/increment_project_view`, {
        method: 'POST',
        headers: getSupabaseHeaders(config.key),
        body: JSON.stringify({ target_project_id: projectId }),
      });
      if (!res.ok) {
        throw new Error(`Supabase project view RPC failed with status ${res.status}`);
      }
      count = Number(await res.json());
    } else {
      const separator = config.url.includes('?') ? '&' : '?';
      const res = await fetchWithTimeout(
        `${config.url}${separator}project=${encodeURIComponent(projectId)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        }
      );
      if (!res.ok) {
        throw new Error(`Custom project view endpoint failed with status ${res.status}`);
      }
      const data = await res.json();
      count = Number(data?.count ?? data?.view_count ?? data?.views ?? 0);
    }

    markProjectViewedInSession(projectId);
    return { count, source: 'database', provider: config.type, fallback: false };
  } catch {
    markProjectViewedInSession(projectId);
    return recordProjectViewLocally(projectId, true, true);
  }
}

/**
 * Load stored project view counts from Supabase, custom endpoint, or localStorage.
 */
export async function fetchProjectViewCounts() {
  if (!isVisitTrackingEnabled()) return {};

  const config = getAnalyticsProvider();
  if (config.type === 'local') {
    return readLocalProjectViews();
  }

  try {
    if (config.type === 'supabase') {
      const res = await fetchWithTimeout(
        `${config.url}/rest/v1/portfolio_project_views?select=project_id,view_count`,
        { headers: getSupabaseHeaders(config.key) }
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
    }

    const separator = config.url.includes('?') ? '&' : '?';
    const res = await fetchWithTimeout(`${config.url}${separator}scope=projects`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Custom project views query failed with status ${res.status}`);
    }
    const data = await res.json();
    return normalizeViewCountMap(data?.projects ?? data);
  } catch {
    return readLocalProjectViews();
  }
}
