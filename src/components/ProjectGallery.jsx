import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { FaGithub } from 'react-icons/fa';
import { FiArrowUpRight } from 'react-icons/fi';
import './ProjectGallery.css';

const projects = [
  {
    id: '01',
    codename: 'PATHFORGE',
    title: 'PathForge',
    subtitle: 'Career Resilience System',
    category: 'LLM & Semantic Search',
    status: { label: 'Shipped', tone: 'done' },
    desc: 'Semantic job-matching engine that matches resumes against 6,520 tech listings using Sentence-Transformers & FAISS, with a spaCy skill extractor (251 skills, 21 categories), skill-gap roadmaps, Google Gemini AI-exposure resilience scores, and FastAPI endpoints.',
    metrics: [
      { value: 6520, label: 'job listings indexed' },
      { value: 251, label: 'skills extracted' },
      { value: 21, label: 'skill categories' }
    ],
    pipeline: ['resume.pdf', 'spaCy', 'Sentence-Transformers', 'FAISS', 'Gemini', 'FastAPI'],
    tech: ['Python', 'Sentence-Transformers', 'FAISS', 'spaCy', 'Google Gemini', 'FastAPI', 'Pandas'],
    github: 'https://github.com/Murli333',
    link: null,
    image: '/proj1.jpg'
  },
  {
    id: '02',
    codename: 'LOCAL-AGENT',
    title: 'Agentic AI Chatbot',
    subtitle: 'Offline LLM Framework',
    category: 'Local LLM Inference',
    status: { label: 'In progress', tone: 'wip' },
    desc: 'Local conversational AI framework powered by TinyLlama-1.1B-Chat with GPU-accelerated inference via PyTorch and Accelerate for offline LLM execution.',
    metrics: [
      { value: 1.1, decimals: 1, suffix: 'B', label: 'model parameters' },
      { value: 100, suffix: '%', label: 'runs offline' }
    ],
    pipeline: ['prompt', 'Tokenizer', 'TinyLlama-1.1B', 'Accelerate · GPU', 'response'],
    tech: ['Python', 'Hugging Face Transformers', 'TinyLlama', 'PyTorch', 'Accelerate'],
    github: 'https://github.com/Murli333',
    link: null,
    image: '/proj3.jpg'
  },
  {
    id: '03',
    codename: 'CINEMATCH',
    title: 'CineMatch',
    subtitle: 'Movie Recommendation System',
    category: 'Recommendation Engine',
    status: { label: 'Live', tone: 'live' },
    desc: 'Content-based recommendation engine across 5,000 movies using TF-IDF, CountVectorizer, and cosine similarity with live TMDB API details and posters.',
    metrics: [
      { value: 5000, label: 'movies in catalog' },
      { value: 1, label: 'live TMDB API feed' }
    ],
    pipeline: ['movie.meta', 'CountVectorizer', 'TF-IDF', 'cosine sim', 'TMDB posters'],
    tech: ['Python', 'Scikit-learn', 'TF-IDF', 'CountVectorizer', 'TMDB API', 'Streamlit'],
    github: 'https://github.com/Murli333',
    link: 'https://share.streamlit.io/-/auth/app?redirect_uri=https%3A%2F%2Fcinematch21333.streamlit.app%2F',
    image: '/proj2.jpg'
  }
];

const Counter = ({ value, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v)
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

const ProjectCase = ({ project, index }) => {
  const figRef = useRef(null);
  const flipped = index % 2 === 1;

  const handleMove = (e) => {
    const el = figRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <motion.article
      className={`pc-case ${flipped ? 'pc-case--flip' : ''}`}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="pc-index" aria-hidden="true">
        <span className="pc-index-num">{project.id}</span>
        <span className="pc-index-code mono">{project.codename}</span>
      </div>

      <div className="pc-body">
        <div className="pc-meta mono">
          <span className="pc-category">{project.category}</span>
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
          <p className="pc-stack mono">
            <span>stack:</span> {project.tech.join(' / ')}
          </p>
          <div className="pc-actions">
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="pc-btn mono">
                <FaGithub size={14} /> source
              </a>
            )}
            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer" className="pc-btn pc-btn--solid mono">
                live demo <FiArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>

      <figure className="pc-figure" ref={figRef} onMouseMove={handleMove}>
        <div className="pc-frame">
          <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
          <div className="pc-scan" />
          <div className="pc-spot" />
          <span className="pc-corner pc-corner--tl" />
          <span className="pc-corner pc-corner--tr" />
          <span className="pc-corner pc-corner--bl" />
          <span className="pc-corner pc-corner--br" />
        </div>
        <figcaption className="mono">
          <span>FIG.{project.id}</span>
          <span className="pc-rule" />
          <span>{project.title.toLowerCase().replace(/\s+/g, '_')}</span>
        </figcaption>
      </figure>
    </motion.article>
  );
};

const ProjectGallery = () => {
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
          <span className="pc-dot" /> index of builds — {String(projects.length).padStart(2, '0')} entries
        </p>
        <h2 className="pc-heading">
          Selected <em>work</em>
        </h2>
        <p className="pc-lede">
          Systems I designed end-to-end, from raw data to a working interface.
          Each one starts with a question and ends in a pipeline.
        </p>
      </motion.header>

      <div className="pc-list">
        {projects.map((project, i) => (
          <ProjectCase key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
};

export default ProjectGallery;
