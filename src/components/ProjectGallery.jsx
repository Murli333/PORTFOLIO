import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';

const projects = [
  {
    id: 1,
    title: 'PathForge — Career Resilience System',
    category: 'LLM & Semantic Search',
    tech: ['Python', 'Sentence-Transformers', 'FAISS', 'spaCy', 'Google Gemini', 'FastAPI', 'Pandas'],
    desc: 'Semantic job-matching engine that matches resumes against 6,520 tech listings using Sentence-Transformers & FAISS, with a spaCy skill extractor (251 skills, 21 categories), skill-gap roadmaps, Google Gemini AI-exposure resilience scores, and FastAPI endpoints.',
    span: 'col-span-2 row-span-2',
    github: 'https://github.com/Murli333',
    link: '#',
    image: '/proj1.jpg'
  },
  {
    id: 2,
    title: 'Agentic AI Chatbot Framework (Ongoing)',
    category: 'Local LLM Inference',
    tech: ['Python', 'Hugging Face Transformers', 'TinyLlama', 'PyTorch', 'Accelerate'],
    desc: 'Local conversational AI framework powered by TinyLlama-1.1B-Chat with GPU-accelerated inference via PyTorch and Accelerate for offline LLM execution.',
    span: 'col-span-1 row-span-2',
    github: 'https://github.com/Murli333',
    link: '#',
    image: '/proj3.jpg'
  },
  {
    id: 3,
    title: 'CineMatch — Movie Recommendation System',
    category: 'Recommendation Engine',
    tech: ['Python', 'Scikit-learn', 'TF-IDF', 'CountVectorizer', 'TMDB API'],
    desc: 'Content-based recommendation engine across 5,000 movies using TF-IDF, CountVectorizer, and cosine similarity with live TMDB API details and posters.',
    span: 'col-span-3 row-span-1',
    github: 'https://github.com/Murli333',
    link: 'https://share.streamlit.io/-/auth/app?redirect_uri=https%3A%2F%2Fcinematch21333.streamlit.app%2F',
    image: '/proj2.jpg'
  }
];

const TiltCard = ({ project }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 400, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 400, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    x.set((mouseX / width) - 0.5);
    y.set((mouseY / height) - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={`glass-panel bento-card ${project.span}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
    >
      <div style={styles.cardInner}>
        <div style={styles.imagePlaceholder}>
          <img src={project.image} alt={project.title} style={styles.projectImage} />
          <div style={styles.imageOverlay} />
        </div>
        
        <div style={styles.cardContent}>
          <div style={styles.cardHeader}>
            <div>
              <p style={styles.category} className="mono">{project.category}</p>
              <h3 style={styles.cardTitle}>{project.title}</h3>
            </div>
            <div style={styles.cardLinks}>
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" style={styles.iconLink}>
                  <FaGithub size={18} />
                </a>
              )}
              {project.link !== '#' && (
                <a href={project.link} target="_blank" rel="noopener noreferrer" style={styles.iconLink}>
                  <FaExternalLinkAlt size={16} />
                </a>
              )}
            </div>
          </div>
          
          <p style={styles.desc}>{project.desc}</p>
          
          <div style={styles.techStack}>
            {project.tech.map((t, i) => (
              <span key={i} style={styles.tag} className="mono">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectGallery = () => {
  return (
    <section style={styles.container} id="work">
      <motion.h2 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={styles.heading}
      >
        Projects
      </motion.h2>
      
      <div className="bento-grid" style={styles.grid}>
        {projects.map((project) => (
          <TiltCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
};

const styles = {
  container: {
    padding: '100px 10%',
    position: 'relative',
    zIndex: 1,
    perspective: "1200px"
  },
  heading: {
    marginBottom: '60px',
    fontSize: '2.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gridAutoRows: '280px',
    gap: '24px',
  },
  cardInner: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  imagePlaceholder: {
    flex: '1 1 auto',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderBottom: '1px solid var(--glass-border)',
    overflow: 'hidden',
  },
  projectImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)',
    zIndex: 1,
  },
  cardContent: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.4)',
    flex: '0 0 auto',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
  },
  category: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--accent-light)',
    marginBottom: '8px',
  },
  cardTitle: {
    fontSize: '1.25rem',
    color: 'var(--text-primary)',
  },
  cardLinks: {
    display: 'flex',
    gap: '12px',
  },
  iconLink: {
    color: 'var(--text-secondary)',
    transition: 'color 0.2s',
    cursor: 'pointer',
  },
  desc: {
    fontSize: '0.9rem',
    marginBottom: '20px',
    color: 'var(--text-secondary)',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  techStack: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  tag: {
    fontSize: '0.7rem',
    padding: '4px 8px',
    backgroundColor: 'var(--glass-bg)',
    borderRadius: '4px',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-secondary)',
  }
};

export default ProjectGallery;
