import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiCheck, FiEye, FiLink, FiMaximize2 } from 'react-icons/fi';
import { buildProjectShareUrl, copyTextToClipboard } from '../data/projects';

const formatMetricValue = (num, decimals) =>
  decimals ? num.toFixed(decimals) : Math.round(num).toLocaleString('en-US');

const Counter = ({ value, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const hasAnimatedRef = useRef(false);
  const [display, setDisplay] = useState(value);
  const targetText = `${formatMetricValue(value, decimals)}${suffix}`;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
      prefersReducedMotion ||
      typeof IntersectionObserver === 'undefined' ||
      typeof window.requestAnimationFrame !== 'function' ||
      hasAnimatedRef.current
    ) {
      setDisplay(value);
      return undefined;
    }

    if (!inView) return undefined;
    hasAnimatedRef.current = true;

    let active = true;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (active) setDisplay(v);
      },
      onComplete: () => {
        if (active) setDisplay(value);
      },
    });

    const safetyTimer = window.setTimeout(() => {
      controls.stop();
      if (active) setDisplay(value);
    }, 1500);

    return () => {
      active = false;
      controls.stop();
      window.clearTimeout(safetyTimer);
    };
  }, [inView, value]);

  return (
    <span
      ref={ref}
      aria-label={targetText}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {formatMetricValue(display, decimals)}
      {suffix}
    </span>
  );
};

const ProjectCard = ({
  project,
  index,
  viewCount,
  activeFilter,
  activeQuery,
  onToggleCategory,
  onToggleTech,
  onInspect,
}) => {
  const figRef = useRef(null);
  const rafRef = useRef(null);
  const copyTimerRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const flipped = index % 2 === 1;
  const normalizedQuery = activeQuery.trim().toLowerCase();
  const isCategoryFiltered = activeFilter === project.filterTag;

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const resetTilt = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = figRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  const handleMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const { clientX, clientY } = e;
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = figRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;

      const px = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (clientY - r.top) / r.height));
      el.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(2)}%`);
      el.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
    });
  };

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(buildProjectShareUrl(project.slug));
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.article
      layout
      className={`pc-case ${flipped ? 'pc-case--flip' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="pc-index" aria-hidden="true">
        <span className="pc-index-num">{project.id}</span>
        <span className="pc-index-code mono">{project.codename}</span>
      </div>

      <div className="pc-body">
        <div className="pc-meta mono">
          <div className="pc-meta-group">
            {onToggleCategory && project.filterTag ? (
              <button
                type="button"
                className={`pc-category-btn mono ${isCategoryFiltered ? 'pc-category-btn--active' : ''}`}
                aria-pressed={isCategoryFiltered}
                onClick={() => onToggleCategory(project.filterTag)}
                title={
                  isCategoryFiltered
                    ? `Show all projects (clear ${project.filterTag} filter)`
                    : `Filter projects by ${project.filterTag}`
                }
              >
                {project.category}
                {project.year ? ` · ${project.year}` : ''}
              </button>
            ) : (
              <span className="pc-category">
                {project.category}
                {project.year ? ` · ${project.year}` : ''}
              </span>
            )}
          </div>
          <span className={`pc-status pc-status--${project.status.tone}`}>
            <i /> {project.status.label}
          </span>
        </div>

        <h3 className="pc-title">
          {project.title}
          <span className="pc-subtitle">{project.subtitle}</span>
        </h3>

        <p className="pc-desc">{project.desc}</p>

        <dl className="pc-metrics">
          {project.metrics.map((m) => (
            <div key={m.label} className="pc-metric">
              <dt className="mono">{m.label}</dt>
              <dd>
                <Counter value={m.value} decimals={m.decimals} suffix={m.suffix} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="pc-pipeline" aria-label="System pipeline">
          <span className="pc-pipeline-label mono">pipeline</span>
          <ol>
            {project.pipeline.map((step, i) => {
              const isSelected = normalizedQuery === step.toLowerCase();
              return (
                <li
                  key={step}
                  className={`mono ${isSelected ? 'pc-pipeline-item--active' : ''}`}
                  style={{ '--i': i, '--n': project.pipeline.length }}
                >
                  {onToggleTech ? (
                    <button
                      type="button"
                      className="pc-pipeline-btn mono"
                      aria-pressed={isSelected}
                      onClick={() => onToggleTech(step)}
                      title={`Filter projects by ${step}`}
                    >
                      {step}
                    </button>
                  ) : (
                    step
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pc-footer">
          <div className="pc-stack mono" role="group" aria-label={`Filter by ${project.title} technologies`}>
            <span className="pc-stack-label">stack:</span>
            <div className="pc-stack-list">
              {project.tech.map((item) => {
                const isSelected = normalizedQuery === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    className={`pc-stack-chip mono ${isSelected ? 'pc-stack-chip--active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => onToggleTech(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="pc-actions">
            <button
              type="button"
              className="pc-btn mono"
              onClick={() => onInspect(project)}
            >
              <FiMaximize2 size={13} aria-hidden="true" /> case study
            </button>
            <button
              type="button"
              className={`pc-btn mono ${copied ? 'pc-btn--copied' : ''}`}
              onClick={handleCopyLink}
              aria-label={`Copy direct link to ${project.title}`}
            >
              {copied ? <FiCheck size={13} aria-hidden="true" /> : <FiLink size={13} aria-hidden="true" />}
              {copied ? 'copied' : 'link'}
            </button>
            <span className="pc-sr-only" role="status" aria-live="polite">
              {copied ? `Direct link to ${project.title} copied to clipboard.` : ''}
            </span>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="pc-btn mono"
              >
                <FaGithub size={14} aria-hidden="true" /> source
              </a>
            )}
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="pc-btn pc-btn--solid mono"
              >
                live demo <FiArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <figure
        className="pc-figure"
        ref={figRef}
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
      >
        <button
          type="button"
          className="pc-figure-trigger"
          onClick={() => onInspect(project)}
          onBlur={resetTilt}
          aria-label={`Inspect ${project.title} case study`}
        >
          <div className="pc-frame">
            <img src={project.image} alt={`${project.title} preview`} loading="lazy" decoding="async" />
            <div className="pc-scan" />
            <div className="pc-spot" />
            <span className="pc-frame-badge mono">
              <FiMaximize2 size={11} aria-hidden="true" /> inspect
            </span>
            <span className="pc-corner pc-corner--tl" />
            <span className="pc-corner pc-corner--tr" />
            <span className="pc-corner pc-corner--bl" />
            <span className="pc-corner pc-corner--br" />
          </div>
        </button>
        <figcaption className="mono">
          <span>FIG.{project.id}</span>
          <span className="pc-rule" />
          {typeof viewCount === 'number' && viewCount > 0 && (
            <span
              className="pc-figure-views"
              title="Case study views"
              aria-label={`${viewCount.toLocaleString('en-US')} case study ${viewCount === 1 ? 'view' : 'views'}`}
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              <FiEye size={11} aria-hidden="true" /> {viewCount.toLocaleString('en-US')}
            </span>
          )}
          <span>{project.title.toLowerCase().replace(/\s+/g, '_')}</span>
        </figcaption>
      </figure>
    </motion.article>
  );
};

export default ProjectCard;
