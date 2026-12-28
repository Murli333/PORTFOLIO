import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiCheck, FiChevronLeft, FiChevronRight, FiEye, FiLink, FiX } from 'react-icons/fi';
import { buildProjectShareUrl, copyTextToClipboard } from '../data/projects';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('aria-hidden') && el.offsetParent !== null
  );
}

const ProjectModal = ({
  project,
  viewCount,
  activeFilter = 'All',
  activeQuery = '',
  currentIndex = null,
  totalCount = 0,
  canNavigate = false,
  onSelectTech,
  onSelectCategory,
  onPrev,
  onNext,
  onFirst,
  onLast,
  onClose,
}) => {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const copyTimerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const handlersRef = useRef({ onPrev, onNext, onFirst, onLast, onClose, canNavigate });
  handlersRef.current = { onPrev, onNext, onFirst, onLast, onClose, canNavigate };

  useEffect(() => {
    setCopied(false);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (dialogRef.current && dialogRef.current.scrollTop > 0) {
      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      dialogRef.current.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [project.slug]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      const {
        onPrev: prevFn,
        onNext: nextFn,
        onFirst: firstFn,
        onLast: lastFn,
        onClose: closeFn,
        canNavigate: nav,
      } = handlersRef.current;

      if (e.key === 'Escape') {
        closeFn?.();
        return;
      }

      if (nav && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevFn?.();
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextFn?.();
          return;
        }
        if (e.key === 'Home') {
          e.preventDefault();
          firstFn?.();
          return;
        }
        if (e.key === 'End') {
          e.preventDefault();
          lastFn?.();
          return;
        }
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, []);

  const formattedViews =
    typeof viewCount === 'number' ? viewCount.toLocaleString('en-US') : '—';
  const showPosition = typeof currentIndex === 'number' && totalCount > 1;
  const normalizedQuery = activeQuery.trim().toLowerCase();

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(buildProjectShareUrl(project.slug));
    if (!ok) return;
    setCopied(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleTouchStart = (e) => {
    if (!canNavigate || e.touches.length !== 1) {
      swipeStartRef.current = null;
      return;
    }
    if (e.target?.closest?.('a, button, input, textarea, select')) {
      swipeStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || !canNavigate || e.changedTouches.length !== 1) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY) * 1.5) return;
    if (deltaX < 0) {
      onNext?.();
    } else {
      onPrev?.();
    }
  };

  return (
    <motion.div
      className="pc-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        className="pc-modal glass-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pc-modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          swipeStartRef.current = null;
        }}
      >
        <div className="pc-modal-topbar">
          <div className="pc-modal-id mono">
            <span>FIG.{project.id}</span>
            <span>/</span>
            <span>{project.codename}</span>
            {project.year && (
              <>
                <span>/</span>
                <span>{project.year}</span>
              </>
            )}
            <span className="pc-modal-views">
              <FiEye size={12} aria-hidden="true" /> {formattedViews} views
            </span>
          </div>
          <div className="pc-modal-controls">
            {canNavigate && (
              <div className="pc-modal-nav" role="group" aria-label="Browse projects">
                <button
                  type="button"
                  className="pc-modal-nav-btn mono"
                  onClick={onPrev}
                  aria-label="Previous project"
                  title="Previous project (←)"
                >
                  <FiChevronLeft size={15} aria-hidden="true" /> prev
                </button>
                {showPosition && (
                  <span className="pc-modal-pos mono" aria-live="polite">
                    {String(currentIndex).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
                  </span>
                )}
                <button
                  type="button"
                  className="pc-modal-nav-btn mono"
                  onClick={onNext}
                  aria-label="Next project"
                  title="Next project (→)"
                >
                  next <FiChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
            <button
              type="button"
              className={`pc-modal-copy mono ${copied ? 'pc-modal-copy--done' : ''}`}
              onClick={handleCopyLink}
              aria-label={`Copy direct link to ${project.title}`}
            >
              {copied ? <FiCheck size={14} aria-hidden="true" /> : <FiLink size={14} aria-hidden="true" />}
              {copied ? 'copied' : 'link'}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="pc-modal-close mono"
              onClick={onClose}
              aria-label={`Close ${project.title} details`}
            >
              <FiX size={16} aria-hidden="true" /> esc
            </button>
          </div>
        </div>

        <div className="pc-modal-grid">
          <div className="pc-modal-media">
            <div className="pc-frame">
              <img src={project.image} alt={`${project.title} preview`} />
              <div className="pc-scan" />
              <span className="pc-corner pc-corner--tl" />
              <span className="pc-corner pc-corner--tr" />
              <span className="pc-corner pc-corner--bl" />
              <span className="pc-corner pc-corner--br" />
            </div>

            <dl className="pc-metrics pc-modal-metrics">
              {project.metrics.map((m) => (
                <div key={m.label} className="pc-metric">
                  <dt className="mono">{m.label}</dt>
                  <dd>
                    {m.decimals ? m.value.toFixed(m.decimals) : m.value.toLocaleString('en-US')}
                    {m.suffix || ''}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pc-modal-content">
            <div className="pc-meta mono">
              <div className="pc-meta-group">
                {onSelectCategory && project.filterTag ? (
                  <button
                    type="button"
                    className={`pc-category-btn mono ${activeFilter === project.filterTag ? 'pc-category-btn--active' : ''}`}
                    aria-pressed={activeFilter === project.filterTag}
                    onClick={() => onSelectCategory(project.filterTag)}
                    title={
                      activeFilter === project.filterTag
                        ? `Show all projects (clear ${project.filterTag} filter)`
                        : `Filter projects by ${project.filterTag}`
                    }
                    aria-label={
                      activeFilter === project.filterTag
                        ? `Clear ${project.filterTag} filter`
                        : `Filter projects by ${project.filterTag}`
                    }
                  >
                    {project.category}
                  </button>
                ) : (
                  <span className="pc-category">{project.category}</span>
                )}
                {project.role && <span className="pc-modal-role">{project.role}</span>}
              </div>
              <span className={`pc-status pc-status--${project.status.tone}`}>
                <i /> {project.status.label}
              </span>
            </div>

            <h3 id="pc-modal-title" className="pc-modal-title">
              {project.title}
              <span className="pc-subtitle">{project.subtitle}</span>
            </h3>

            <p className="pc-desc">{project.overview || project.desc}</p>

            {project.outcome && (
              <div className="pc-modal-outcome">
                <span className="pc-pipeline-label mono">outcome</span>
                <p>{project.outcome}</p>
              </div>
            )}

            {(project.motivation || project.novelty) && (
              <div className="pc-modal-rationale">
                <span className="pc-pipeline-label mono">motivation &amp; novelty</span>
                {project.motivation && (
                  <p className="pc-modal-rationale-item">
                    <strong className="mono">Motivation:</strong> {project.motivation}
                  </p>
                )}
                {project.novelty && (
                  <p className="pc-modal-rationale-item">
                    <strong className="mono">Novelty:</strong> {project.novelty}
                  </p>
                )}
              </div>
            )}

            {project.features?.length > 0 && (
              <div className="pc-modal-features">
                <span className="pc-pipeline-label mono">key features</span>
                <ul className="pc-modal-feature-list">
                  {project.features.map((feat) => (
                    <li key={feat.label} className="pc-modal-feature-item">
                      <strong>{feat.label}:</strong>{' '}
                      {feat.detail && <span>{feat.detail}</span>}
                      {feat.bullets?.length > 0 && (
                        <ul className="pc-modal-sublist">
                          {feat.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {project.highlights?.length > 0 && (
              <div className="pc-modal-notes">
                <span className="pc-pipeline-label mono">highlights</span>
                <ul>
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pc-pipeline" aria-label="System pipeline">
              <span className="pc-pipeline-label mono">pipeline</span>
              <ol>
                {project.pipeline.map((step) => {
                  const isSelected = normalizedQuery === step.toLowerCase();
                  return (
                    <li
                      key={step}
                      className={`mono ${isSelected ? 'pc-pipeline-item--active' : ''}`}
                    >
                      {onSelectTech ? (
                        <button
                          type="button"
                          className="pc-pipeline-btn mono"
                          aria-pressed={isSelected}
                          onClick={() => onSelectTech(step)}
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
            <span className="pc-sr-only" role="status" aria-live="polite">
              {copied ? `Direct link to ${project.title} copied to clipboard.` : ''}
            </span>

            <div className="pc-modal-stack">
              <span className="pc-pipeline-label mono">stack</span>
              <div className="pc-modal-tags" role="group" aria-label={`Filter projects by ${project.title} technologies`}>
                {project.tech.map((item) => {
                  const isSelected = normalizedQuery === item.toLowerCase();
                  return onSelectTech ? (
                    <button
                      key={item}
                      type="button"
                      className={`pc-tag pc-tag--btn mono ${isSelected ? 'pc-tag--active' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectTech(item)}
                      title={`Filter projects by ${item}`}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={item} className="pc-tag mono">
                      {item}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="pc-actions">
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
      </motion.div>
    </motion.div>
  );
};

export default ProjectModal;
