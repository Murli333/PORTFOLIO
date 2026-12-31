import React, { useState, useEffect } from 'react';
import Canvas3D from './components/Canvas3D';
import HeroSection from './components/HeroSection';
import ProjectGallery from './components/ProjectGallery';
import ExperienceTimeline from './components/ExperienceTimeline';
import ContactSection from './components/ContactSection';
import Preloader from './components/Preloader';
import VisitCounter from './components/VisitCounter';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';

function App() {
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  
  // Parallax effects tied to overall page scroll (0 to 1)
  // Shift the hero down slightly as you scroll away
  const yHero = useTransform(scrollYProgress, [0, 1], [0, 500]);
  const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  // Make the 3D canvas dive deeper into the screen as you scroll
  const zCanvas = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const yCanvas = useTransform(scrollYProgress, [0, 1], [0, 200]);

  useEffect(() => {
    // Add mobile gradient background class dynamically if mobile
    const checkMobile = () => {
      const bg = document.getElementById('mobile-bg');
      if (
        window.innerWidth <= 768 ||
        (typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      ) {
        if (bg) bg.style.display = 'block';
      } else {
        if (bg) bg.style.display = 'none';
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <>
      <div id="mobile-bg" className="mobile-gradient-bg"></div>

      <AnimatePresence>
        {loading && <Preloader onComplete={() => setLoading(false)} />}
      </AnimatePresence>
      
      {!loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <motion.div style={{ y: yCanvas, z: zCanvas, position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}>
            <Canvas3D />
          </motion.div>
          
          <header style={styles.nav}>
            <motion.div 
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="glass-panel"
              style={styles.navInner}
            >
              <div style={styles.navProfile}>
                <span className="mono" style={{ fontWeight: '700', fontSize: '1rem', letterSpacing: '0.05em' }}>M.MISHRA</span>
              </div>
              <nav aria-label="Primary navigation" style={styles.navLinks}>
                <a href="#work" style={styles.link} className="mono">/work</a>
                <a href="#experience" style={styles.link} className="mono">/skills</a>
                <a href="#contact" style={styles.link} className="mono">/contact</a>
              </nav>
            </motion.div>
          </header>

          <main>
            <motion.div style={{ y: yHero, opacity: opacityHero }}>
              <HeroSection />
            </motion.div>
            
            <ProjectGallery />
            <ExperienceTimeline />
            <ContactSection />
          </main>
          
          <footer style={styles.footer}>
            <p className="mono" style={{ fontSize: '0.85rem' }}>
              &copy; {new Date().getFullYear()} Murlidhar Mishra. 
              <br/>
              Built with React Three Fiber & Framer Motion.
            </p>
            <VisitCounter />
          </footer>
        </motion.div>
      )}
    </>
  );
}

const styles = {
  nav: {
    position: 'fixed',
    top: '20px',
    left: '0',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    zIndex: 100,
    padding: '0 20px',
  },
  navInner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: '1200px',
    padding: '16px 32px',
    borderBottom: '1px solid var(--glass-border)',
  },
  navProfile: {
    display: 'flex',
    alignItems: 'center',
  },
  navLinks: {
    display: 'flex',
    gap: '32px',
    alignItems: 'center',
  },
  link: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    transition: 'color 0.3s',
  },
  footer: {
    textAlign: 'center',
    padding: '60px 20px',
    color: 'var(--text-secondary)',
    position: 'relative',
    zIndex: 1,
    borderTop: '1px solid var(--glass-border)',
    backgroundColor: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(10px)',
  }
};

export default App;
