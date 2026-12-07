import React, { useEffect, useState } from 'react';
import { FiEye } from 'react-icons/fi';
import { recordPortfolioVisit } from '../lib/visitTracker';

const VisitCounter = () => {
  const [visits, setVisits] = useState(null);
  const [source, setSource] = useState('local');

  useEffect(() => {
    let cancelled = false;

    recordPortfolioVisit().then((result) => {
      if (cancelled) return;
      setVisits(result.count);
      setSource(result.source);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const isLiveDb = source === 'database';

  return (
    <div
      className="glass-panel mono"
      style={styles.pill}
      title={
        isLiveDb
          ? 'Live database visit counter'
          : 'Local preview counter (configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live DB)'
      }
    >
      <span
        style={{
          ...styles.dot,
          backgroundColor: isLiveDb ? '#3ddc97' : 'var(--accent-light)',
          boxShadow: isLiveDb ? '0 0 8px #3ddc97' : '0 0 8px var(--accent)',
        }}
      />
      <FiEye size={13} style={{ color: 'var(--accent-light)' }} />
      <span style={styles.label}>VISITS</span>
      <span style={styles.value}>
        {visits === null ? '—' : visits.toLocaleString('en-US')}
      </span>
      <span style={styles.mode}>{isLiveDb ? 'DB' : 'LOCAL'}</span>
    </div>
  );
};

const styles = {
  pill: {
    display: 'inline-flex',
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
  mode: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid var(--glass-border-hover)',
    color: 'var(--accent-light)',
  },
};

export default VisitCounter;
