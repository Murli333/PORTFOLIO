import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Preloader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500); // slight delay after reaching 100%
          return 100;
        }
        // Random increment to simulate actual loading
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, y: '-100%' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      style={styles.container}
    >
      <div style={styles.content}>
        <div style={styles.textContainer}>
          <span style={styles.label}>LOADING AWESOMENESS</span>
          <span style={styles.percentage}>{Math.min(progress, 100)}%</span>
        </div>
        <div style={styles.barContainer}>
          <motion.div 
            style={styles.barFill}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ ease: 'linear', duration: 0.2 }}
          />
        </div>
      </div>
    </motion.div>
  );
};

const styles = {
  container: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: '#050505',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'flex-end',
    padding: '40px 10%',
  },
  content: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  textContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: '20px',
  },
  label: {
    fontSize: '1rem',
    fontWeight: '500',
    letterSpacing: '0.1em',
    color: 'var(--text-secondary)',
  },
  percentage: {
    fontSize: '6rem',
    fontWeight: '800',
    lineHeight: '0.8',
    color: '#fff',
  },
  barContainer: {
    width: '100%',
    height: '2px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    position: 'relative',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#fff',
    position: 'absolute',
    left: 0,
    top: 0,
  }
};

export default Preloader;
