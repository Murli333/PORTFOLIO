import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, animate } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight, FiEye, FiMaximize2, FiSearch, FiTrendingUp, FiX } from 'react-icons/fi';
import {
  PROJECTS,
  PROJECT_FILTERS,
  PROJECT_FILTER_COUNTS,
  filterProjects,
  getProjectBySlug,
  normalizeProjectFilter,
  normalizeProjectSort,
  sortProjects,
} from '../data/projects';
import { fetchProjectViewCounts, recordProjectView } from '../lib/visitTracker';
import ProjectModal from './ProjectModal';
import './ProjectGallery.css';

function readGalleryStateFromUrl() {
  if (typeof window === 'undefined') {
    return { category: 'All', query: '', sort: 'featured', projectSlug: null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    category: normalizeProjectFilter(params.get('category')),
    query: params.get('q') ?? '',
    sort: normalizeProjectSort(params.get('sort')),
    projectSlug: params.get('project'),
  };
}

function writeGalleryStateToUrl({ category, query, sort, projectSlug }) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);

  if (category && category !== 'All') {
    url.searchParams.set('category', category);
  } else {
    url.searchParams.delete('category');
  }

  const cleanQuery = query.trim();
  if (cleanQuery) {
    url.searchParams.set('q', cleanQuery);
  } else {
    url.searchParams.delete('q');
  }

  if (sort && sort !== 'featured') {
    url.searchParams.set('sort', sort);
  } else {
    url.searchParams.delete('sort');
  }

  if (projectSlug) {
    url.searchParams.set('project', projectSlug);
  } else {
    url.searchParams.delete('project');
  }

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl !== currentUrl) {
    window.history.replaceState(null, '', nextUrl);
  }
}

const Counter = ({ value, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);

  const formatted = decimals
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString('en-US');

  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
};

const ProjectCase = ({
  project,
  index,
  viewCount,
  activeQuery,
  onToggleTech,
  onInspect,
}) => {
  const figRef = useRef(null);
  const flipped = index % 2 === 1;
  const normalizedQuery = activeQuery.trim().toLowerCase();

  const handleMove = (e) => {
    if (e.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = figRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;

    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    el.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const el = figRef.current;
    if (!el) return;
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '50%');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <motion.article
      layout
      className={`pc-case ${flipped ? 'pc-case--flip' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="pc-index" aria-hidden="true">
        <span className="pc-index-num">{project.id}</span>
        <span className="pc-index-code mono">{project.codename}</span>
      </div>

      <div className="pc-body">
        <div className="pc-meta mono">
          <span className="pc-category">
            {project.category}
            {project.year ? ` · ${project.year}` : ''}
          </span>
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
          <span className="pc-pipeline-label mono">// pipeline</span>
          <ol>
            {project.pipeline.map((step, i) => (
              <li
                key={step}
                className="mono"
                style={{ '--i': i, '--n': project.pipeline.length }}
              >
                {step}
              </li>
            ))}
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
        onPointerLeave={handleLeave}
        onPointerCancel={handleLeave}
      >
        <button
          type="button"
          className="pc-figure-trigger"
          onClick={() => onInspect(project)}
          aria-label={`Inspect ${project.title} case study`}
        >
          <div className="pc-frame">
            <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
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
            <span className="pc-figure-views" title="Case study views">
              <FiEye size={11} aria-hidden="true" /> {viewCount.toLocaleString('en-US')}
            </span>
          )}
          <span>{project.title.toLowerCase().replace(/\s+/g, '_')}</span>
        </figcaption>
      </figure>
    </motion.article>
  );
};

const ProjectGallery = () => {
  const initialUrlState = readGalleryStateFromUrl();
  const [activeFilter, setActiveFilter] = useState(initialUrlState.category);
  const [searchQuery, setSearchQuery] = useState(initialUrlState.query);
  const [sortBy, setSortBy] = useState(initialUrlState.sort);
  const [selectedProject, setSelectedProject] = useState(() =>
    getProjectBySlug(initialUrlState.projectSlug)
  );
  const [viewCounts, setViewCounts] = useState({});
  const searchInputRef = useRef(null);
  const initialSlugRef = useRef(initialUrlState.projectSlug);

  const trackProjectView = useCallback((slug) => {
    recordProjectView(slug).then((result) => {
      if (typeof result?.count === 'number') {
        setViewCounts((prev) => ({
          ...prev,
          [slug]: result.count,
        }));
      }
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchProjectViewCounts().then((counts) => {
      if (!cancelled) {
        setViewCounts(counts);
      }
    });

    const initialProject = getProjectBySlug(initialSlugRef.current);
    if (initialProject) {
      trackProjectView(initialProject.slug);
    }

    const handlePopState = () => {
      const nextState = readGalleryStateFromUrl();
      setActiveFilter(nextState.category);
      setSearchQuery(nextState.query);
      setSortBy(nextState.sort);
      const nextProject = getProjectBySlug(nextState.projectSlug);
      setSelectedProject(nextProject);
      if (nextProject) {
        trackProjectView(nextProject.slug);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      cancelled = true;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [trackProjectView]);

  useEffect(() => {
    writeGalleryStateToUrl({
      category: activeFilter,
      query: searchQuery,
      sort: sortBy,
      projectSlug: selectedProject?.slug ?? null,
    });
  }, [activeFilter, searchQuery, sortBy, selectedProject]);

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || selectedProject) return;
      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [selectedProject]);

  const filteredProjects = filterProjects(activeFilter, searchQuery);
  const visibleProjects = sortProjects(filteredProjects, sortBy, viewCounts);
  const totalProjectViews = Object.values(viewCounts).reduce(
    (sum, count) => sum + (Number(count) || 0),
    0
  );
  const hasActiveFilters =
    activeFilter !== 'All' || searchQuery.trim().length > 0 || sortBy !== 'featured';
  const selectedIndex = selectedProject
    ? visibleProjects.findIndex((item) => item.slug === selectedProject.slug)
    : -1;

  const handleToggleTech = (techName) => {
    setSearchQuery((prev) =>
      prev.trim().toLowerCase() === techName.toLowerCase() ? '' : techName
    );
  };

  const handleResetFilters = () => {
    setActiveFilter('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleInspectProject = (project) => {
    setSelectedProject(project);
    trackProjectView(project.slug);
  };

  const handleCloseProject = () => {
    setSelectedProject(null);
  };

  const handleSelectTechFromModal = (techName) => {
    handleToggleTech(techName);
    handleCloseProject();
  };

  const handleSelectCategoryFromModal = (filterTag) => {
    setActiveFilter(filterTag);
    handleCloseProject();
  };

  const handleStepProject = (direction) => {
    if (visibleProjects.length < 2 || selectedIndex < 0) return;
    const nextIndex =
      (selectedIndex + direction + visibleProjects.length) % visibleProjects.length;
    handleInspectProject(visibleProjects[nextIndex]);
  };

  return (
    <section className="pc-section" id="work">
      <motion.header
        className="pc-header"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <p className="pc-eyebrow mono">
          <span className="pc-dot" /> index of builds —{' '}
          {String(visibleProjects.length).padStart(2, '0')} of{' '}
          {String(PROJECTS.length).padStart(2, '0')} entries
          {totalProjectViews > 0 && (
            <span className="pc-eyebrow-views">
              · {totalProjectViews.toLocaleString('en-US')} reads
            </span>
          )}
        </p>
        <h2 className="pc-heading">
          Selected <em>work</em>
        </h2>
        <p className="pc-lede">
          Systems I designed end-to-end, from raw data to a working interface.
          Each one starts with a question and ends in a pipeline.
        </p>

        <div className="pc-filters" role="group" aria-label="Filter projects by category">
          {PROJECT_FILTERS.map((filterName) => {
            const isActive = activeFilter === filterName;
            const count = PROJECT_FILTER_COUNTS[filterName] ?? 0;
            return (
              <button
                key={filterName}
                type="button"
                className={`pc-filter-btn mono ${isActive ? 'pc-filter-btn--active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filterName)}
              >
                <span>{filterName}</span>
                <span className="pc-filter-count">{String(count).padStart(2, '0')}</span>
              </button>
            );
          })}
        </div>

        <div className="pc-toolbar">
          <div className="pc-search">
            <FiSearch size={14} className="pc-search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  e.stopPropagation();
                  setSearchQuery('');
                }
              }}
              placeholder="Filter by keyword or tech (e.g. FAISS, PyTorch)..."
              aria-label="Filter projects by keyword or technology"
              aria-keyshortcuts="/"
              className="pc-search-input mono"
            />
            {searchQuery ? (
              <button
                type="button"
                className="pc-search-clear mono"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search filter"
              >
                <FiX size={13} aria-hidden="true" />
              </button>
            ) : (
              <kbd className="pc-search-kbd mono" aria-hidden="true" title="Press / to search">
                /
              </kbd>
            )}
          </div>

          <div className="pc-sort" role="group" aria-label="Sort projects">
            <button
              type="button"
              className={`pc-sort-btn mono ${sortBy === 'featured' ? 'pc-sort-btn--active' : ''}`}
              aria-pressed={sortBy === 'featured'}
              onClick={() => setSortBy('featured')}
            >
              featured
            </button>
            <button
              type="button"
              className={`pc-sort-btn mono ${sortBy === 'views' ? 'pc-sort-btn--active' : ''}`}
              aria-pressed={sortBy === 'views'}
              onClick={() => setSortBy('views')}
            >
              <FiTrendingUp size={12} aria-hidden="true" /> most viewed
            </button>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="pc-reset-btn mono"
              onClick={handleResetFilters}
            >
              <FiX size={12} aria-hidden="true" /> reset
            </button>
          )}
        </div>

        <p className="pc-sr-only" aria-live="polite">
          Showing {visibleProjects.length} of {PROJECTS.length} projects.
        </p>
      </motion.header>

      {visibleProjects.length > 0 ? (
        <div className="pc-list">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, i) => (
              <ProjectCase
                key={project.id}
                project={project}
                index={i}
                viewCount={viewCounts[project.slug]}
                activeQuery={searchQuery}
                onToggleTech={handleToggleTech}
                onInspect={handleInspectProject}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="pc-empty glass-panel" role="status">
          <p className="mono">
            No builds match the current filter{searchQuery ? ` “${searchQuery.trim()}”` : ''}.
          </p>
          <button type="button" className="pc-btn mono" onClick={handleResetFilters}>
            reset filters
          </button>
        </div>
      )}

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            viewCount={viewCounts[selectedProject.slug]}
            activeQuery={searchQuery}
            currentIndex={selectedIndex >= 0 ? selectedIndex + 1 : null}
            totalCount={visibleProjects.length}
            canNavigate={visibleProjects.length > 1 && selectedIndex >= 0}
            onSelectTech={handleSelectTechFromModal}
            onSelectCategory={handleSelectCategoryFromModal}
            onPrev={() => handleStepProject(-1)}
            onNext={() => handleStepProject(1)}
            onClose={handleCloseProject}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default ProjectGallery;
