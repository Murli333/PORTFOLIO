import {
  classifyDatabaseError,
  fetchWithTimeout,
  getAnalyticsProvider,
  getSupabaseHeaders,
  isVisitTrackingEnabled,
} from './dbConfig';

const SESSION_KEY = 'portfolio_visit_recorded';
const SESSION_DB_KEY = 'portfolio_db_visit_recorded';
const SESSION_PROJECTS_KEY = 'portfolio_viewed_projects';
const SESSION_DB_PROJECTS_KEY = 'portfolio_db_viewed_projects';
const SESSION_PENDING_DB_PROJECTS_KEY = 'portfolio_pending_db_projects';
const LOCAL_STORAGE_KEY = 'portfolio_local_visit_count';
const LOCAL_DAILY_KEY = 'portfolio_daily_visit_count';
const LOCAL_DAILY_HISTORY_KEY = 'portfolio_daily_history';
const LOCAL_CACHED_DB_SNAPSHOT_KEY = 'portfolio_cached_visit_snapshot';
const LOCAL_CACHED_PROJECT_VIEWS_KEY = 'portfolio_cached_project_views';
const LOCAL_PROJECT_VIEWS_KEY = 'portfolio_project_views';
const ROLLING_WINDOW_DAYS = 7;

let inFlightVisitPromise = null;
let inFlightPendingSyncPromise = null;
const inFlightProjectViewPromises = new Map();
const projectViewListeners = new Set();

function nowMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function createDbError(message, details = {}) {
  const err = new Error(message);
  if (typeof details.status === 'number') {
    err.status = details.status;
  }
  if (details.code) {
    err.code = details.code;
  }
  return err;
}

function parseNonNegativeNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric >= 0 ? numeric : fallback;
}

function getUtcDateOffset(daysAgo = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function getStorage(type) {
  if (typeof window === 'undefined') return null;
  try {
    return window[type] ?? null;
  } catch {
    return null;
  }
}

function readStorage(storage, key) {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage, key, value) {
  if (!storage) return;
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

function readSessionStringArray(key) {
  const parsed = readJsonStorage(getStorage('sessionStorage'), key, []);
  return Array.isArray(parsed) ? parsed : [];
}

function addToSessionStringArray(key, value) {
  const list = readSessionStringArray(key);
  if (!list.includes(value)) {
    writeStorage(getStorage('sessionStorage'), key, JSON.stringify([...list, value]));
  }
}

function removeFromSessionStringArray(key, value) {
  const list = readSessionStringArray(key);
  if (list.includes(value)) {
    writeStorage(
      getStorage('sessionStorage'),
      key,
      JSON.stringify(list.filter((item) => item !== value))
    );
  }
}

function normalizeViewCountMap(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  return Object.entries(input).reduce((acc, [key, value]) => {
    const numeric = parseNonNegativeNumber(value);
    if (key && numeric !== null) {
      acc[key] = numeric;
    }
    return acc;
  }, {});
}

function buildSevenDaySeries(dailyMap) {
  const series = [];
  let weekCount = 0;

  for (let offset = ROLLING_WINDOW_DAYS - 1; offset >= 0; offset -= 1) {
    const date = getUtcDateOffset(offset);
    const count = parseNonNegativeNumber(dailyMap?.[date], 0);
    weekCount += count;
    series.push({
      date,
      label: date.slice(5).replace('-', '/'),
      count,
    });
  }

  return {
    dailySeries: series,
    todayCount: series[series.length - 1]?.count ?? 0,
    weekCount,
  };
}

function normalizeCustomDailySeries(dailyInput) {
  if (!Array.isArray(dailyInput) || dailyInput.length === 0) return [];
  const dailyMap = dailyInput.reduce((acc, item) => {
    if (typeof item?.date === 'string') {
      const count = parseNonNegativeNumber(item?.count ?? item?.visit_count);
      if (count !== null) {
        acc[item.date.slice(0, 10)] = count;
      }
    }
    return acc;
  }, {});
  return Object.keys(dailyMap).length > 0 ? buildSevenDaySeries(dailyMap).dailySeries : [];
}

async function fetchSupabaseDailySummary({ url, key }) {
  try {
    const windowStart = getUtcDateOffset(ROLLING_WINDOW_DAYS - 1);
    const res = await fetchWithTimeout(
      `${url}/rest/v1/portfolio_daily_visits?visit_date=gte.${windowStart}&select=visit_date,visit_count`,
      { headers: getSupabaseHeaders(key) }
    );
    if (!res.ok) return { todayCount: null, weekCount: null, dailySeries: [] };

    const rows = await res.json();
    if (!Array.isArray(rows)) return { todayCount: null, weekCount: null, dailySeries: [] };

    const dailyMap = rows.reduce((acc, row) => {
      if (typeof row?.visit_date === 'string' && row.visit_date.length >= 10) {
        acc[row.visit_date.slice(0, 10)] = parseNonNegativeNumber(row.visit_count, 0);
      }
      return acc;
    }, {});

    return buildSevenDaySeries(dailyMap);
  } catch {
    return { todayCount: null, weekCount: null, dailySeries: [] };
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
      throw createDbError(`Supabase RPC failed with status ${res.status}`, { status: res.status });
    }

    totalCount = parseNonNegativeNumber(await res.json());
    if (totalCount === null) {
      throw createDbError('Supabase returned an invalid visit count', { code: 'INVALID_RESPONSE' });
    }

    const { todayCount, weekCount, dailySeries } = await fetchSupabaseDailySummary({ url, key });
    return {
      count: totalCount,
      todayCount,
      weekCount,
      dailySeries,
      source: 'database',
      provider: 'supabase',
      fallback: false,
    };
  }

  const [metricsRes, dailySummary] = await Promise.all([
    fetchWithTimeout(`${url}/rest/v1/portfolio_metrics?id=eq.main&select=visit_count`, { headers }),
    fetchSupabaseDailySummary({ url, key }),
  ]);

  if (!metricsRes.ok) {
    throw createDbError(`Supabase query failed with status ${metricsRes.status}`, {
      status: metricsRes.status,
    });
  }

  const rows = await metricsRes.json();
  if (!Array.isArray(rows)) {
    throw createDbError('Supabase returned an invalid metrics payload', {
      code: 'INVALID_RESPONSE',
    });
  }
  totalCount = parseNonNegativeNumber(rows[0]?.visit_count);
  if (totalCount === null) {
    throw createDbError('Supabase returned an invalid visit count', { code: 'INVALID_RESPONSE' });
  }

  return {
    count: totalCount,
    todayCount: dailySummary.todayCount,
    weekCount: dailySummary.weekCount,
    dailySeries: dailySummary.dailySeries,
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
    throw createDbError(`Analytics endpoint failed with status ${res.status}`, { status: res.status });
  }

  const data = await res.json();
  const count = parseNonNegativeNumber(data?.visits ?? data?.visit_count ?? data?.count);
  if (count === null) {
    throw createDbError('Analytics endpoint returned an invalid visit count', {
      code: 'INVALID_RESPONSE',
    });
  }

  const dailySeries = normalizeCustomDailySeries(data?.daily);
  const derivedTodayCount =
    dailySeries.length > 0 ? dailySeries[dailySeries.length - 1].count : null;
  const derivedWeekCount =
    dailySeries.length > 0
      ? dailySeries.reduce((sum, day) => sum + day.count, 0)
      : null;
  const todayCount =
    parseNonNegativeNumber(data?.today ?? data?.todayVisits ?? data?.today_count) ??
    derivedTodayCount;
  const weekCount =
    parseNonNegativeNumber(data?.week ?? data?.weekVisits ?? data?.week_count) ??
    derivedWeekCount;

  return {
    count,
    todayCount,
    weekCount,
    dailySeries,
    source: 'database',
    provider: 'custom',
    fallback: false,
  };
}

function trackLocally(alreadyCounted, fallback = false) {
  const local = getStorage('localStorage');
  const raw = readStorage(local, LOCAL_STORAGE_KEY);
  const current = Number.parseInt(raw || '0', 10) || 0;
  const next = alreadyCounted ? Math.max(current, 1) : current + 1;
  writeStorage(local, LOCAL_STORAGE_KEY, String(next));

  const today = getUtcDateOffset(0);
  const windowStart = getUtcDateOffset(ROLLING_WINDOW_DAYS - 1);
  const storedDaily = readJsonStorage(local, LOCAL_DAILY_KEY, null);
  const rawHistory = normalizeViewCountMap(
    readJsonStorage(local, LOCAL_DAILY_HISTORY_KEY, {})
  );

  const prunedHistory = Object.entries(rawHistory).reduce((acc, [dateKey, val]) => {
    if (dateKey >= windowStart && dateKey <= today) {
      acc[dateKey] = val;
    }
    return acc;
  }, {});

  const legacyToday = storedDaily?.date === today ? Number(storedDaily.count) || 0 : 0;
  const currentDaily = prunedHistory[today] ?? legacyToday;
  const nextDaily = alreadyCounted ? Math.max(currentDaily, 1) : currentDaily + 1;
  prunedHistory[today] = nextDaily;

  writeStorage(local, LOCAL_DAILY_KEY, JSON.stringify({ date: today, count: nextDaily }));
  writeStorage(local, LOCAL_DAILY_HISTORY_KEY, JSON.stringify(prunedHistory));

  const { dailySeries, weekCount } = buildSevenDaySeries(prunedHistory);

  return {
    count: next,
    todayCount: nextDaily,
    weekCount,
    dailySeries,
    source: 'local',
    provider: 'local',
    fallback,
  };
}

function readLocalProjectViews() {
  return normalizeViewCountMap(
    readJsonStorage(getStorage('localStorage'), LOCAL_PROJECT_VIEWS_KEY, {})
  );
}

function readCachedProjectViews() {
  return normalizeViewCountMap(
    readJsonStorage(getStorage('localStorage'), LOCAL_CACHED_PROJECT_VIEWS_KEY, {})
  );
}

function writeCachedProjectViews(viewMap) {
  const normalized = normalizeViewCountMap(viewMap);
  writeStorage(getStorage('localStorage'), LOCAL_CACHED_PROJECT_VIEWS_KEY, JSON.stringify(normalized));
}

function mergeProjectViewMaps(primary, secondary) {
  const merged = { ...primary };
  Object.entries(secondary).forEach(([key, value]) => {
    merged[key] = Math.max(merged[key] ?? 0, value);
  });
  return merged;
}

function readCachedDbSnapshot() {
  const cached = readJsonStorage(getStorage('localStorage'), LOCAL_CACHED_DB_SNAPSHOT_KEY, null);
  if (!cached || typeof cached !== 'object') return null;
  const count = parseNonNegativeNumber(cached.count);
  if (count === null) return null;

  const normalizedSeries = normalizeCustomDailySeries(cached.dailySeries);
  const hasSeries = normalizedSeries.length > 0;
  const todayCount = hasSeries
    ? normalizedSeries[normalizedSeries.length - 1].count
    : parseNonNegativeNumber(cached.todayCount);
  const weekCount = hasSeries
    ? normalizedSeries.reduce((sum, day) => sum + day.count, 0)
    : parseNonNegativeNumber(cached.weekCount);

  return {
    count,
    todayCount,
    weekCount,
    dailySeries: normalizedSeries,
    syncedAt: typeof cached.syncedAt === 'string' ? cached.syncedAt : null,
  };
}

function writeCachedDbSnapshot(result) {
  const count = parseNonNegativeNumber(result?.count);
  if (count === null) return;
  writeStorage(
    getStorage('localStorage'),
    LOCAL_CACHED_DB_SNAPSHOT_KEY,
    JSON.stringify({
      count,
      todayCount: parseNonNegativeNumber(result.todayCount),
      weekCount: parseNonNegativeNumber(result.weekCount),
      dailySeries: Array.isArray(result.dailySeries) ? result.dailySeries : [],
      syncedAt: result.syncedAt ?? null,
    })
  );
}

function recordProjectViewLocally(projectId, fallback = false, increment = true) {
  const views = readLocalProjectViews();
  const currentCount = Number(views[projectId]) || 0;
  const nextCount = increment ? currentCount + 1 : currentCount;
  if (increment) {
    views[projectId] = nextCount;
    writeStorage(getStorage('localStorage'), LOCAL_PROJECT_VIEWS_KEY, JSON.stringify(views));
  }
  return { count: nextCount, source: 'local', provider: 'local', fallback };
}

/**
 * Record (once per browser session) and return total, today's, and 7-day portfolio visit counts.
 * Falls back cleanly to local storage when database credentials are missing or unreachable.
 */
export async function recordPortfolioVisit() {
  if (!isVisitTrackingEnabled()) {
    return {
      count: null,
      todayCount: null,
      weekCount: null,
      dailySeries: [],
      source: 'disabled',
      provider: 'none',
      fallback: false,
      cached: false,
      syncedAt: null,
      latencyMs: null,
      errorReason: null,
    };
  }

  if (inFlightVisitPromise) {
    return inFlightVisitPromise;
  }

  inFlightVisitPromise = (async () => {
    const session = getStorage('sessionStorage');
    const alreadyLocalCounted = readStorage(session, SESSION_KEY) === '1';
    const alreadyDbCounted = readStorage(session, SESSION_DB_KEY) === '1';
    const config = getAnalyticsProvider();
    const startedAt = nowMs();

    try {
      let result;
      if (config.type === 'supabase') {
        result = await trackWithSupabase(config, alreadyDbCounted);
      } else if (config.type === 'custom') {
        result = await trackWithCustomEndpoint(config, alreadyDbCounted);
      } else {
        result = {
          ...trackLocally(alreadyLocalCounted, false),
          cached: false,
          syncedAt: null,
          latencyMs: null,
          errorReason: null,
        };
      }

      if (!alreadyLocalCounted) {
        writeStorage(session, SESSION_KEY, '1');
      }

      if (config.type !== 'local') {
        if (!alreadyDbCounted) {
          writeStorage(session, SESSION_DB_KEY, '1');
        }
        const syncedResult = {
          ...result,
          cached: false,
          syncedAt: new Date().toISOString(),
          latencyMs: Math.max(0, Math.round(nowMs() - startedAt)),
          errorReason: null,
        };
        writeCachedDbSnapshot(syncedResult);
        return syncedResult;
      }

      return result;
    } catch (error) {
      const errorReason = config.type !== 'local' ? classifyDatabaseError(error) : null;
      const fallbackResult = trackLocally(alreadyLocalCounted, config.type !== 'local');
      if (!alreadyLocalCounted) {
        writeStorage(session, SESSION_KEY, '1');
      }

      const cached = readCachedDbSnapshot();
      if (cached) {
        return {
          ...fallbackResult,
          count: Math.max(cached.count, fallbackResult.count),
          todayCount: cached.todayCount ?? fallbackResult.todayCount,
          weekCount: cached.weekCount ?? fallbackResult.weekCount,
          dailySeries: cached.dailySeries.length ? cached.dailySeries : fallbackResult.dailySeries,
          cached: true,
          syncedAt: cached.syncedAt,
          latencyMs: null,
          errorReason,
        };
      }

      return {
        ...fallbackResult,
        cached: false,
        syncedAt: null,
        latencyMs: null,
        errorReason,
      };
    } finally {
      inFlightVisitPromise = null;
    }
  })();

  return inFlightVisitPromise;
}

/**
 * Re-fetch latest portfolio visit telemetry without double-counting an active session.
 */
export async function refreshPortfolioVisit() {
  return recordPortfolioVisit();
}

async function sendProjectViewIncrement(config, projectId) {
  let count;
  if (config.type === 'supabase') {
    const res = await fetchWithTimeout(`${config.url}/rest/v1/rpc/increment_project_view`, {
      method: 'POST',
      headers: getSupabaseHeaders(config.key),
      body: JSON.stringify({ target_project_id: projectId }),
    });
    if (!res.ok) {
      throw createDbError(`Supabase project view RPC failed with status ${res.status}`, {
        status: res.status,
      });
    }
    count = parseNonNegativeNumber(await res.json());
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
      throw createDbError(`Custom project view endpoint failed with status ${res.status}`, {
        status: res.status,
      });
    }
    const data = await res.json();
    count = parseNonNegativeNumber(data?.count ?? data?.view_count ?? data?.views);
  }

  if (count === null) {
    throw createDbError('Invalid project view count returned', { code: 'INVALID_RESPONSE' });
  }

  addToSessionStringArray(SESSION_PROJECTS_KEY, projectId);
  addToSessionStringArray(SESSION_DB_PROJECTS_KEY, projectId);
  removeFromSessionStringArray(SESSION_PENDING_DB_PROJECTS_KEY, projectId);
  writeCachedProjectViews({
    ...readCachedProjectViews(),
    [projectId]: count,
  });

  return count;
}

/**
 * Increment (at most once per browser session) and return the view count for a project.
 * Uses Supabase RPC or custom analytics endpoint when configured, else localStorage.
 */
export async function recordProjectView(projectId) {
  if (!projectId || !isVisitTrackingEnabled()) {
    return { count: null, source: 'disabled', provider: 'none', fallback: false };
  }

  if (inFlightProjectViewPromises.has(projectId)) {
    return inFlightProjectViewPromises.get(projectId);
  }

  const run = (async () => {
    try {
      const config = getAnalyticsProvider();
      const alreadyLocalViewed = readSessionStringArray(SESSION_PROJECTS_KEY).includes(projectId);
      const alreadyDbViewed = readSessionStringArray(SESSION_DB_PROJECTS_KEY).includes(projectId);

      if (config.type === 'local') {
        addToSessionStringArray(SESSION_PROJECTS_KEY, projectId);
        return recordProjectViewLocally(projectId, false, !alreadyLocalViewed);
      }

      if (alreadyDbViewed) {
        const counts = await fetchProjectViewCounts();
        notifyProjectViewListeners(counts, getPendingProjectViewCount(), true);
        return {
          count: counts[projectId] ?? null,
          source: 'database',
          provider: config.type,
          fallback: false,
          deduplicated: true,
        };
      }

      try {
        const count = await sendProjectViewIncrement(config, projectId);
        notifyProjectViewListeners(
          { [projectId]: count },
          getPendingProjectViewCount(),
          false
        );
        return { count, source: 'database', provider: config.type, fallback: false };
      } catch {
        addToSessionStringArray(SESSION_PROJECTS_KEY, projectId);
        addToSessionStringArray(SESSION_PENDING_DB_PROJECTS_KEY, projectId);
        const localResult = recordProjectViewLocally(projectId, true, !alreadyLocalViewed);
        const cached = readCachedProjectViews();
        const resolvedCount = Math.max(cached[projectId] ?? 0, localResult.count);
        notifyProjectViewListeners(
          { [projectId]: resolvedCount },
          getPendingProjectViewCount(),
          false
        );
        return {
          ...localResult,
          count: resolvedCount,
        };
      }
    } finally {
      inFlightProjectViewPromises.delete(projectId);
    }
  })();

  inFlightProjectViewPromises.set(projectId, run);
  return run;
}

function notifyProjectViewListeners(
  counts,
  pendingCount = getPendingProjectViewCount(),
  replace = true
) {
  projectViewListeners.forEach((listener) => {
    try {
      listener({ counts, pendingCount, replace });
    } catch {
      // Keep remaining listeners isolated from callback errors.
    }
  });
}

/**
 * Return the number of project case-study views queued for database sync in this session.
 */
export function getPendingProjectViewCount() {
  return readSessionStringArray(SESSION_PENDING_DB_PROJECTS_KEY).length;
}

/**
 * Subscribe to project-view count updates triggered by DB syncs or reconnect flushes.
 */
export function subscribeProjectViews(listener) {
  if (typeof listener !== 'function') return () => {};
  projectViewListeners.add(listener);
  return () => {
    projectViewListeners.delete(listener);
  };
}

/**
 * Flush any project views recorded during an offline or transient-error fallback
 * once database connectivity is restored, then return refreshed project view counts.
 */
export async function syncPendingProjectViews() {
  if (!isVisitTrackingEnabled()) return {};
  const config = getAnalyticsProvider();
  if (config.type === 'local') {
    const localViews = readLocalProjectViews();
    notifyProjectViewListeners(localViews, 0, true);
    return localViews;
  }

  if (inFlightPendingSyncPromise) {
    return inFlightPendingSyncPromise;
  }

  inFlightPendingSyncPromise = (async () => {
    try {
      const pending = readSessionStringArray(SESSION_PENDING_DB_PROJECTS_KEY);
      const synced = readSessionStringArray(SESSION_DB_PROJECTS_KEY);

      for (const projectId of pending) {
        if (typeof projectId !== 'string' || !projectId.trim() || synced.includes(projectId)) {
          removeFromSessionStringArray(SESSION_PENDING_DB_PROJECTS_KEY, projectId);
          continue;
        }
        try {
          await sendProjectViewIncrement(config, projectId);
        } catch {
          // Keep remaining pending views queued for the next sync attempt.
          break;
        }
      }

      const counts = await fetchProjectViewCounts();
      notifyProjectViewListeners(counts, getPendingProjectViewCount(), true);
      return counts;
    } finally {
      inFlightPendingSyncPromise = null;
    }
  })();

  return inFlightPendingSyncPromise;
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
      if (!Array.isArray(rows)) {
        throw createDbError('Supabase returned an invalid project views payload', {
          code: 'INVALID_RESPONSE',
        });
      }
      const map = rows.reduce((acc, row) => {
        const count = parseNonNegativeNumber(row?.view_count);
        if (typeof row?.project_id === 'string' && row.project_id && count !== null) {
          acc[row.project_id] = count;
        }
        return acc;
      }, {});
      writeCachedProjectViews(map);
      return map;
    }

    const separator = config.url.includes('?') ? '&' : '?';
    const res = await fetchWithTimeout(`${config.url}${separator}scope=projects`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`Custom project views query failed with status ${res.status}`);
    }
    const data = await res.json();
    const map = normalizeViewCountMap(data?.projects ?? data);
    writeCachedProjectViews(map);
    return map;
  } catch {
    return mergeProjectViewMaps(readCachedProjectViews(), readLocalProjectViews());
  }
}
