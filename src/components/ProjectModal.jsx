import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiEye, FiX } from 'react-icons/fi';

const ProjectModal = ({ project, viewCount, onClose }) => {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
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
  }, [onClose]);

  const formattedViews =
    typeof viewCount === 'number' ? viewCount.toLocaleString('en-US') : '—';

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
        className="pc-modal glass-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pc-modal-title"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pc-modal-topbar">
          <div className="pc-modal-id mono">
            <span>FIG.{project.id}</span>
            <span>/</span>
            <span>{project.codename}</span>
            <span className="pc-modal-views">
              <FiEye size={12} aria-hidden="true" /> {formattedViews} views
            </span>
          </div>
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
              <span className="pc-category">{project.category}</span>
              <span className={`pc-status pc-status--${project.status.tone}`}>
                <i /> {project.status.label}
              </span>
            </div>

            <h3 id="pc-modal-title" className="pc-modal-title">
              {project.title}
              <span className="pc-subtitle">{project.subtitle}</span>
            </h3>

            <p className="pc-desc">{project.desc}</p>

            {project.highlights?.length > 0 && (
              <div className="pc-modal-notes">
                <span className="pc-pipeline-label mono">// architecture notes</span>
                <ul>
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pc-pipeline" aria-label="System pipeline">
              <span className="pc-pipeline-label mono">// pipeline</span>
              <ol>
                {project.pipeline.map((step) => (
                  <li key={step} className="mono">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="pc-modal-stack">
              <span className="pc-pipeline-label mono">// stack</span>
              <div className="pc-modal-tags">
                {project.tech.map((item) => (
                  <span key={item} className="pc-tag mono">
                    {item}
                  </span>
                ))}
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
