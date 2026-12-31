import React, { useEffect, useRef, useState } from 'react';
import { FiBarChart2, FiChevronDown, FiChevronUp, FiEye, FiRefreshCw } from 'react-icons/fi';
import { getDatabaseCapabilities } from '../lib/dbConfig';
import {
  getPendingProjectViewCount,
  recordPortfolioVisit,
  refreshPortfolioVisit,
  subscribeProjectViews,
  syncPendingProjectViews,
} from '../lib/visitTracker';

function formatSyncTime(isoString) {
  if (!isoString) return null;
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return null;
  const iso = parsed.toISOString();
  const timePart = `${iso.slice(11, 16)} UTC`;
  const todayUtc = new Date().toISOString().slice(0, 10);
  if (iso.slice(0, 10) !== todayUtc) {
    return `${iso.slice(5, 10).replace('-', '/')} ${timePart}`;
  }
  return timePart;
}

const FALLBACK_REASON_LABELS = {
  offline: 'OFFLINE',
  timeout: 'TIMEOUT',
  http_error: 'HTTP ERR',
  invalid_response: 'BAD PAYLOAD',
  unreachable: 'UNREACHABLE',
};

const VisitCounter = () => {
  const [expanded, setExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingViews, setPendingViews] = useState(() => getPendingProjectViewCount());
  const toggleBtnRef = useRef(null);
  const panelRef = useRef(null);
  const [state, setState] = useState({
    loading: true,
    count: null,
    todayCount: null,
    weekCount: null,
    dailySeries: [],
    source: 'local',
    provider: 'local',
    fallback: false,
    cached: false,
    syncedAt: null,
    latencyMs: null,
    errorReason: null,
  });

  const capabilities = getDatabaseCapabilities();

  useEffect(() => {
    let cancelled = false;

    const unsubscribeViews = subscribeProjectViews(({ pendingCount }) => {
      if (!cancelled && typeof pendingCount === 'number') {
        setPendingViews(pendingCount);
      }
    });

    recordPortfolioVisit().then((result) => {
      if (cancelled) return;
      setState({ loading: false, ...result });
      setPendingViews(getPendingProjectViewCount());
    });

    return () => {
      cancelled = true;
      unsubscribeViews();
    };
  }, []);

  useEffect(() => {
    if (!state.fallback && pendingViews === 0) return undefined;
    let cancelled = false;

    const handleOnline = () => {
      Promise.all([refreshPortfolioVisit(), syncPendingProjectViews()]).then(([result]) => {
        if (cancelled) return;
        setState({ loading: false, ...result });
        setPendingViews(getPendingProjectViewCount());
      });
    };

    window.addEventListener('online', handleOnline);
    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
    };
  }, [state.fallback, pendingViews]);

  useEffect(() => {
    if (!expanded) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        const shouldRestoreFocus =
          panelRef.current?.contains(document.activeElement) ||
          document.activeElement === document.body;
        setExpanded(false);
        if (shouldRestoreFocus) {
          toggleBtnRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expanded]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const [result] = await Promise.all([refreshPortfolioVisit(), syncPendingProjectViews()]);
      setState({ loading: false, ...result });
      setPendingViews(getPendingProjectViewCount());
    } finally {
      setRefreshing(false);
    }
  };

  if (state.source === 'disabled') {
    return null;
  }

  const isLiveDb = state.source === 'database';
  const syncTime = formatSyncTime(state.syncedAt);
  const reasonLabel = state.errorReason
    ? FALLBACK_REASON_LABELS[state.errorReason] ?? 'UNREACHABLE'
    : null;
  const badgeLabel = state.loading
    ? 'SYNCING'
    : isLiveDb
      ? state.provider === 'supabase'
        ? 'DB · SUPABASE'
        : 'DB · API'
      : state.fallback
        ? state.cached
          ? 'CACHED FALLBACK'
          : 'LOCAL FALLBACK'
        : 'LOCAL';

  const tooltip = state.loading
    ? 'Syncing portfolio visit counter'
    : isLiveDb
      ? `Live ${state.provider} visit counter`
      : state.fallback
        ? state.cached
          ? `Database ${reasonLabel?.toLowerCase() || 'unreachable'} — showing last synced snapshot`
          : `Database ${reasonLabel?.toLowerCase() || 'unreachable'} — showing local fallback counter`
        : 'Local preview counter (configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live DB)';

  const hasToday = typeof state.todayCount === 'number';
  const hasWeek = typeof state.weekCount === 'number';
  const hasSeries = Array.isArray(state.dailySeries) && state.dailySeries.length > 0;
  const maxDaily = hasSeries
    ? Math.max(1, ...state.dailySeries.map((day) => day.count))
    : 1;
  const ariaParts = [`Portfolio visits: ${state.count ?? 'loading'}`];
  if (hasToday) ariaParts.push(`today: ${state.todayCount}`);
  if (hasWeek) ariaParts.push(`last 7 days: ${state.weekCount}`);
  if (pendingViews > 0) ariaParts.push(`${pendingViews} pending project views`);

  return (
    <div style={styles.wrapper}>
      <div
        className="glass-panel mono"
        style={styles.pill}
        title={tooltip}
        aria-live="polite"
        aria-label={ariaParts.join(', ')}
      >
        <span
          style={{
            ...styles.dot,
            backgroundColor: state.loading
              ? 'var(--text-secondary)'
              : isLiveDb
                ? '#3ddc97'
                : state.fallback
                  ? '#f5b942'
                  : 'var(--accent-light)',
            boxShadow: state.loading
              ? 'none'
              : isLiveDb
                ? '0 0 8px #3ddc97'
                : '0 0 8px var(--accent)',
          }}
        />
        <FiEye size={13} style={{ color: 'var(--accent-light)' }} aria-hidden="true" />
        <span style={styles.label}>VISITS</span>
        <span style={styles.value}>
          {state.count === null ? '—' : state.count.toLocaleString('en-US')}
        </span>
        {hasToday && (
          <span style={styles.subStat}>
            TODAY {state.todayCount.toLocaleString('en-US')}
          </span>
        )}
        {hasWeek && (
          <span style={styles.subStat}>
            7D {state.weekCount.toLocaleString('en-US')}
          </span>
        )}
        {pendingViews > 0 && (
          <span style={styles.pendingBadge} title={`${pendingViews} project view(s) queued for DB sync`}>
            {pendingViews} PENDING
          </span>
        )}
        <span style={styles.mode}>{badgeLabel}</span>
        {hasSeries && (
          <button
            ref={toggleBtnRef}
            type="button"
            className="mono"
            style={styles.toggleBtn}
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-controls="visit-telemetry-panel"
            aria-label={expanded ? 'Hide 7-day visit breakdown' : 'Show 7-day visit breakdown'}
            title="Toggle 7-day UTC visit breakdown"
          >
            <FiBarChart2 size={12} aria-hidden="true" />
            {expanded ? <FiChevronUp size={12} aria-hidden="true" /> : <FiChevronDown size={12} aria-hidden="true" />}
          </button>
        )}
      </div>

      {expanded && hasSeries && (
        <div
          ref={panelRef}
          id="visit-telemetry-panel"
          className="glass-panel mono"
          style={styles.panel}
          role="region"
          aria-label="7-day UTC visit breakdown"
        >
          <div style={styles.panelHeader}>
            <span>7-DAY UTC TELEMETRY</span>
            <div style={styles.panelActions}>
              <span style={{ color: isLiveDb ? '#3ddc97' : 'var(--accent-light)' }}>
                {isLiveDb
                  ? `${state.provider.toUpperCase()} CONNECTED`
                  : state.fallback
                    ? reasonLabel
                      ? `FALLBACK · ${reasonLabel}`
                      : 'FALLBACK MODE'
                    : 'LOCAL PREVIEW'}
              </span>
              <button
                type="button"
                className="mono"
                style={{
                  ...styles.refreshBtn,
                  opacity: refreshing ? 0.6 : 1,
                  cursor: refreshing ? 'wait' : 'pointer',
                }}
                onClick={handleRefresh}
                disabled={refreshing}
                aria-busy={refreshing}
                aria-label="Re-sync visit telemetry"
                title="Re-sync visit telemetry"
              >
                <FiRefreshCw size={11} aria-hidden="true" />
                {refreshing ? '...' : 'sync'}
              </button>
            </div>
          </div>
          <div style={styles.chart} role="list" aria-label="Daily UTC visits for the last 7 days">
            {state.dailySeries.map((day, index) => {
              const isToday = index === state.dailySeries.length - 1;
              const barHeight = day.count > 0 ? Math.max(18, Math.round((day.count / maxDaily) * 100)) : 8;
              const dayLabel = `${day.date} UTC${isToday ? ' (today)' : ''}: ${day.count.toLocaleString('en-US')} ${day.count === 1 ? 'visit' : 'visits'}`;
              return (
                <div
                  key={day.date}
                  role="listitem"
                  style={styles.barCol}
                  title={dayLabel}
                  aria-label={dayLabel}
                >
                  <span style={styles.barCount}>{day.count}</span>
                  <div
                    style={{
                      ...styles.barTrack,
                      border: isToday ? '1px solid rgba(124, 136, 235, 0.45)' : '1px solid transparent',
                    }}
                  >
                    <div
                      style={{
                        ...styles.barFill,
                        height: `${barHeight}%`,
                        opacity: day.count > 0 ? 1 : 0.25,
                      }}
                    />
                  </div>
                  <span
                    style={{
                      ...styles.barDate,
                      color: isToday ? 'var(--accent-light)' : undefined,
                      opacity: isToday ? 1 : 0.75,
                    }}
                  >
                    {isToday ? 'TODAY' : day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div style={styles.panelFooter}>
            <span>
              {isLiveDb && syncTime
                ? `SYNCED ${syncTime}${typeof state.latencyMs === 'number' ? ` · ${state.latencyMs}ms` : ''}`
                : state.cached && syncTime
                  ? `CACHED ${syncTime}`
                  : 'SESSION STORAGE'}
            </span>
            <span>
              {capabilities.contactProvider !== 'none'
                ? `CONTACT DB · ${capabilities.contactProvider.toUpperCase()}`
                : 'CONTACT DB · UNSET'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    marginTop: '18px',
  },
  pill: {
    display: 'inline-flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 14px',
    fontSize: '0.75rem',
    letterSpacing: '0.06em',
    color: 'var(--text-secondary)',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
  },
  label: {
    opacity: 0.8,
  },
  value: {
    color: 'var(--text-primary)',
    fontWeight: '700',
    fontVariantNumeric: 'tabular-nums',
  },
  subStat: {
    fontSize: '0.68rem',
    paddingLeft: '8px',
    borderLeft: '1px solid var(--glass-border-hover)',
    color: 'var(--text-secondary)',
    fontVariantNumeric: 'tabular-nums',
  },
  mode: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border-hover)',
    color: 'var(--accent-light)',
  },
  pendingBadge: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid rgba(245, 185, 66, 0.45)',
    background: 'rgba(245, 185, 66, 0.12)',
    color: '#f5b942',
    fontVariantNumeric: 'tabular-nums',
  },
  toggleBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    padding: '3px 7px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border-hover)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: '0.68rem',
  },
  panel: {
    width: '100%',
    maxWidth: '380px',
    padding: '12px 14px',
    fontSize: '0.68rem',
    color: 'var(--text-secondary)',
  },
  panelHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px 12px',
    marginBottom: '10px',
    letterSpacing: '0.06em',
  },
  panelActions: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  },
  refreshBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 7px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border-hover)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: '0.62rem',
  },
  panelFooter: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '6px 10px',
    marginTop: '10px',
    paddingTop: '8px',
    borderTop: '1px solid var(--glass-border)',
    fontSize: '0.6rem',
    opacity: 0.8,
    letterSpacing: '0.05em',
  },
  chart: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
    gap: '8px',
    alignItems: 'end',
  },
  barCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
  },
  barCount: {
    fontSize: '0.62rem',
    color: 'var(--text-primary)',
    fontVariantNumeric: 'tabular-nums',
  },
  barTrack: {
    width: '100%',
    height: '44px',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '4px',
    padding: '3px',
  },
  barFill: {
    width: '100%',
    borderRadius: '2px',
    background: 'linear-gradient(180deg, var(--accent-light), var(--accent))',
    transition: 'height 0.25s ease',
  },
  barDate: {
    fontSize: '0.6rem',
    opacity: 0.75,
  },
};

export default VisitCounter;
