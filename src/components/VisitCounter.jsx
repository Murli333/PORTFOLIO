import React, { useEffect, useState } from 'react';
import { FiEye } from 'react-icons/fi';
import { recordPortfolioVisit } from '../lib/visitTracker';

const VisitCounter = () => {
  const [state, setState] = useState({
    loading: true,
    count: null,
    todayCount: null,
    weekCount: null,
    source: 'local',
    provider: 'local',
    fallback: false,
  });

  useEffect(() => {
    let cancelled = false;

    recordPortfolioVisit().then((result) => {
      if (cancelled) return;
      setState({ loading: false, ...result });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.source === 'disabled') {
    return null;
  }

  const isLiveDb = state.source === 'database';
  const badgeLabel = state.loading
    ? 'SYNCING'
    : isLiveDb
      ? state.provider === 'supabase'
        ? 'DB · SUPABASE'
        : 'DB · API'
      : state.fallback
        ? 'LOCAL FALLBACK'
        : 'LOCAL';

  const tooltip = state.loading
    ? 'Syncing portfolio visit counter'
    : isLiveDb
      ? `Live ${state.provider} visit counter`
      : state.fallback
        ? 'Database unreachable — showing local fallback counter'
        : 'Local preview counter (configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live DB)';

  const hasToday = typeof state.todayCount === 'number';
  const hasWeek = typeof state.weekCount === 'number';
  const ariaParts = [`Portfolio visits: ${state.count ?? 'loading'}`];
  if (hasToday) ariaParts.push(`today: ${state.todayCount}`);
  if (hasWeek) ariaParts.push(`last 7 days: ${state.weekCount}`);

  return (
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
      <span style={styles.mode}>{badgeLabel}</span>
    </div>
  );
};

const styles = {
  pill: {
    display: 'inline-flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 14px',
    marginTop: '18px',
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
  },
  subStat: {
    fontSize: '0.68rem',
    paddingLeft: '8px',
    borderLeft: '1px solid var(--glass-border-hover)',
    color: 'var(--text-secondary)',
  },
  mode: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border-hover)',
    color: 'var(--accent-light)',
  },
};

export default VisitCounter;
