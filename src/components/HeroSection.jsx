import React from 'react';
import { motion } from 'framer-motion';
import { FaGithub, FaFileAlt } from 'react-icons/fa';

const HeroSection = () => {
  return (
    <section style={styles.container}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={styles.content}
      >
        <div style={styles.topRow}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            style={styles.badge}
          >
            <span style={styles.badgeDot}></span>
            <span className="mono" style={{ fontSize: '0.8rem' }}>KANPUR, INDIA • B.TECH CS (AI) &apos;28</span>
          </motion.div>
        </div>

        <div style={styles.heroGrid}>
          <div style={styles.textContent}>
            <motion.h1 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={styles.title}
            >
              Building practical <br/> 
              <span style={styles.highlight}>AI &amp; LLM Solutions</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              style={styles.subtitle}
            >
              I&apos;m Murlidhar Mishra, a B.Tech Computer Science (AI) student (CGPA 8.39, Expected 2028) focused on software development, machine learning, NLP, and LLM-based applications that solve real-world problems.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              style={styles.buttonGroup}
            >
              <a href="#work" style={styles.primaryButton}>
                Explore Work
              </a>
              <a href="/Murlidhar_Mishra_Resume.docx" download="Murlidhar_Mishra_Resume.docx" style={styles.secondaryButton}>
                <FaFileAlt /> Resume
              </a>
              <a href="https://github.com/Murli333" target="_blank" rel="noopener noreferrer" style={styles.iconButton}>
                <FaGithub size={20} />
              </a>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.5, type: 'spring' }}
            style={styles.imageWrapper}
          >
            <div style={styles.imageGlow} />
            <img 
              src="/profile.jpg" 
              alt="Murlidhar Mishra" 
              style={styles.profileImage} 
            />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    padding: '120px 10% 0',
    position: 'relative',
    zIndex: 1,
  },
  content: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  topRow: {
    marginBottom: '40px',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    padding: '8px 16px',
    backgroundColor: 'var(--glass-bg)',
    border: '1px solid var(--glass-border)',
    borderRadius: '20px',
    color: 'var(--text-secondary)',
    backdropFilter: 'blur(10px)',
  },
  badgeDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#10b981', 
    borderRadius: '50%',
    boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
  },
  heroGrid: {
    display: 'flex',
    gap: '60px',
    alignItems: 'center',
    flexWrap: 'wrap-reverse',
  },
  textContent: {
    flex: '1 1 500px',
  },
  title: {
    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
    marginBottom: '24px',
    color: 'var(--text-primary)',
    letterSpacing: '-0.04em',
  },
  highlight: {
    color: 'transparent',
    backgroundImage: 'linear-gradient(90deg, var(--accent), var(--accent-light))',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
  },
  subtitle: {
    fontSize: '1.2rem',
    marginBottom: '40px',
    maxWidth: '540px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
  },
  buttonGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
  },
  primaryButton: {
    padding: '14px 28px',
    fontSize: '1rem',
    fontWeight: '500',
    color: '#fff',
    backgroundColor: 'var(--accent)',
    border: '1px solid var(--accent)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    textDecoration: 'none',
    boxShadow: '0 4px 15px var(--accent-glow)',
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 28px',
    fontSize: '1rem',
    fontWeight: '500',
    color: 'var(--text-primary)',
    backgroundColor: 'var(--glass-bg)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    textDecoration: 'none',
  },
  iconButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    color: 'var(--text-primary)',
    backgroundColor: 'var(--glass-bg)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  imageWrapper: {
    flex: '1 1 300px',
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageGlow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
    zIndex: -1,
  },
  profileImage: {
    width: '100%',
    maxWidth: '350px',
    aspectRatio: '3/4',
    objectFit: 'cover',
    borderRadius: '24px',
    border: '1px solid var(--glass-border)',
    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
    filter: 'grayscale(20%) contrast(1.1)',
  }
};

export default HeroSection;
