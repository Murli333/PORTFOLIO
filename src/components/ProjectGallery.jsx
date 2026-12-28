import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiSearch, FiTrendingUp, FiX } from 'react-icons/fi';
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
import {
  fetchProjectViewCounts,
  recordProjectView,
  subscribeProjectViews,
  syncPendingProjectViews,
} from '../lib/visitTracker';
import ProjectCard from './ProjectCard';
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

const ProjectGallery = () => {
  const [initialUrlState] = useState(readGalleryStateFromUrl);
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

    const unsubscribeViews = subscribeProjectViews(({ counts, replace }) => {
      if (cancelled || !counts) return;
      setViewCounts((prev) => (replace ? counts : { ...prev, ...counts }));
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

    const handleOnline = () => {
      syncPendingProjectViews().then((counts) => {
        if (!cancelled) {
          setViewCounts(counts);
        }
      });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('online', handleOnline);
    return () => {
      cancelled = true;
      unsubscribeViews();
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('online', handleOnline);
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

  const handleToggleCategory = (filterTag) => {
    setActiveFilter((prev) => (prev === filterTag && filterTag !== 'All' ? 'All' : filterTag));
  };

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
    handleToggleCategory(filterTag);
    handleCloseProject();
  };

  const handleStepProject = (direction) => {
    if (visibleProjects.length < 2 || selectedIndex < 0) return;
    const nextIndex =
      (selectedIndex + direction + visibleProjects.length) % visibleProjects.length;
    handleInspectProject(visibleProjects[nextIndex]);
  };

  const handleJumpProject = (targetIndex) => {
    if (visibleProjects.length < 2 || selectedIndex < 0) return;
    const clampedIndex = Math.min(Math.max(targetIndex, 0), visibleProjects.length - 1);
    if (clampedIndex !== selectedIndex) {
      handleInspectProject(visibleProjects[clampedIndex]);
    }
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
                onClick={() => handleToggleCategory(filterName)}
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
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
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

        {hasActiveFilters && (
          <div className="pc-active-filters" role="group" aria-label="Active project filters">
            {activeFilter !== 'All' && (
              <button
                type="button"
                className="pc-active-chip mono"
                onClick={() => setActiveFilter('All')}
                aria-label={`Remove category filter ${activeFilter}`}
              >
                <span className="pc-active-chip-label">category:</span>
                <span>{activeFilter}</span>
                <FiX size={11} aria-hidden="true" />
              </button>
            )}
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                className="pc-active-chip mono"
                onClick={() => setSearchQuery('')}
                aria-label={`Remove search filter ${searchQuery.trim()}`}
              >
                <span className="pc-active-chip-label">query:</span>
                <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                <FiX size={11} aria-hidden="true" />
              </button>
            )}
            {sortBy !== 'featured' && (
              <button
                type="button"
                className="pc-active-chip mono"
                onClick={() => setSortBy('featured')}
                aria-label="Reset sort order to featured"
              >
                <span className="pc-active-chip-label">sort:</span>
                <span>most viewed</span>
                <FiX size={11} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <p className="pc-sr-only" aria-live="polite">
          Showing {visibleProjects.length} of {PROJECTS.length} projects
          {activeFilter !== 'All' ? ` in ${activeFilter}` : ''}
          {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ''}
          {sortBy === 'views' ? ', sorted by most viewed' : ''}.
        </p>
      </motion.header>

      {visibleProjects.length > 0 ? (
        <div className="pc-list">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i}
                viewCount={viewCounts[project.slug]}
                activeFilter={activeFilter}
                activeQuery={searchQuery}
                onToggleCategory={handleToggleCategory}
                onToggleTech={handleToggleTech}
                onInspect={handleInspectProject}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="pc-empty glass-panel" role="status">
          <p className="mono">
            No builds match{' '}
            {activeFilter !== 'All' && searchQuery.trim()
              ? `category “${activeFilter}” and query “${searchQuery.trim()}”`
              : activeFilter !== 'All'
                ? `category “${activeFilter}”`
                : searchQuery.trim()
                  ? `query “${searchQuery.trim()}”`
                  : 'the current filter'}
            .
          </p>
          <div className="pc-actions">
            {activeFilter !== 'All' && searchQuery.trim().length > 0 && (
              <button
                type="button"
                className="pc-btn mono"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
              >
                clear search
              </button>
            )}
            <button type="button" className="pc-btn mono" onClick={handleResetFilters}>
              reset filters
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            viewCount={viewCounts[selectedProject.slug]}
            activeFilter={activeFilter}
            activeQuery={searchQuery}
            currentIndex={selectedIndex >= 0 ? selectedIndex + 1 : null}
            totalCount={visibleProjects.length}
            canNavigate={visibleProjects.length > 1 && selectedIndex >= 0}
            onSelectTech={handleSelectTechFromModal}
            onSelectCategory={handleSelectCategoryFromModal}
            onPrev={() => handleStepProject(-1)}
            onNext={() => handleStepProject(1)}
            onFirst={() => handleJumpProject(0)}
            onLast={() => handleJumpProject(visibleProjects.length - 1)}
            onClose={handleCloseProject}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default ProjectGallery;
