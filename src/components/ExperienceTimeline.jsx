import React from 'react';
import { motion } from 'framer-motion';

const skills = {
  Languages: ['Python', 'C++', 'JavaScript', 'HTML', 'CSS'],
  'LLM & Generative AI': [
    'LangChain',
    'Hugging Face Transformers',
    'Google Gemini API',
    'Sentence-Transformers',
    'Text Embeddings',
    'FAISS Vector Search',
    'TinyLlama',
    'Prompt Engineering',
    'Agentic AI Workflows'
  ],
  'ML & Data Science': ['PyTorch', 'Scikit-learn', 'TensorFlow', 'NumPy', 'Pandas', 'Matplotlib', 'NLP (NLTK, spaCy)', 'TF-IDF', 'FAISS'],
  'Web & Backend': ['Node.js', 'Express.js', 'MongoDB', 'FastAPI', 'REST APIs'],
  'Core CS': ['DBMS', 'Data Structures & Algorithms', 'OOP'],
  'Tools & Platforms': ['Git', 'GitHub', 'VS Code', 'Jupyter Notebook', 'Streamlit', 'Google Colab']
};

const stats = [
  { label: 'LeetCode Problems Solved', value: '800+', link: 'https://leetcode.com/u/Murli_mishra111/' },
  { label: 'LeetCode Global Ranking', value: 'Top 37%', link: 'https://leetcode.com/u/Murli_mishra111/' },
  { label: 'HackerRank (Python, Problem Solving, C++)', value: '4★', link: 'https://www.hackerrank.com/profile/ai1b_111' }
];

const certifications = [
  {
    issuer: 'Coursera',
    title: 'Supervised Machine Learning; Advanced Learning Algorithms; Unsupervised Learning, Recommenders & Reinforcement Learning'
  },
  {
    issuer: 'AWS Academy Graduate',
    title: 'Machine Learning Foundations (AWS Badge)',
    link: 'https://www.credly.com/badges/76723196-b7b3-497f-80d2-dfe27420d09b/public_url'
  },
  {
    issuer: 'HackerRank',
    title: 'Python (Basic)',
    link: 'https://www.hackerrank.com/profile/ai1b_111'
  },
  {
    issuer: 'Udemy',
    title: 'C Programming',
    link: 'https://ude.my/UC-5ed4c7ef-8f6c-4df4-8a94-4458a0da1c67'
  }
];

const ExperienceTimeline = () => {
  return (
    <section style={styles.container} id="experience">
      <div style={styles.grid}>
        
        {/* Skills Section */}
        <div style={styles.skillsCol}>
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={styles.heading}
          >
            Technical Arsenal
          </motion.h2>

          <div style={styles.skillsWrapper}>
            {Object.entries(skills).map(([category, items], idx) => (
              <div key={idx} style={styles.skillGroup}>
                <h4 style={styles.skillGroupTitle} className="mono">{category}</h4>
                <div style={styles.tagsContainer}>
                  {items.map((skill, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      whileHover={{ y: -2, borderColor: 'var(--accent)' }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.03 }}
                      className="glass-panel"
                      style={styles.tag}
                    >
                      {skill}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements Section */}
        <div style={styles.statsCol}>
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={styles.heading}
          >
            Achievements
          </motion.h2>
          
          <div style={styles.statsGrid}>
            {stats.map((stat, i) => {
              const isLink = !!stat.link;
              
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={isLink ? { x: -5, borderColor: 'var(--accent)' } : {}}
                  className="glass-panel"
                  style={{ ...styles.statCard, ...(isLink ? { cursor: 'pointer' } : {}) }}
                  onClick={() => isLink && window.open(stat.link, '_blank', 'noopener,noreferrer')}
                >
                  <div style={styles.statValue} className="mono">{stat.value}</div>
                  <div style={styles.statLabel}>
                    {stat.label} {isLink && '↗'}
                  </div>
                </motion.div>
              );
            })}
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-panel"
              style={{ ...styles.statCard, ...styles.eduCard }}
            >
              <div style={styles.eduLabel} className="mono">EDUCATION</div>
              <h3 style={styles.eduTitle}>B.Tech, Computer Science (AI)</h3>
              <p style={styles.eduSchool}>Pranveer Singh Institute of Technology</p>
              <p style={styles.eduMeta} className="mono">Expected 2028 | CGPA: 8.39</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="glass-panel"
              style={styles.certCard}
            >
              <div style={styles.eduLabel} className="mono">CERTIFICATIONS &amp; COURSEWORK</div>
              <ul style={styles.certList}>
                {certifications.map((cert, i) => (
                  <li key={i} style={styles.certItem}>
                    <span className="mono" style={styles.certIssuer}>{cert.issuer}:</span>{' '}
                    {cert.link ? (
                      <a href={cert.link} target="_blank" rel="noopener noreferrer" style={styles.certLink}>
                        {cert.title} ↗
                      </a>
                    ) : cert.title}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  );
};

const styles = {
  container: {
    padding: '100px 10%',
    position: 'relative',
    zIndex: 1,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '60px',
  },
  heading: {
    marginBottom: '40px',
    fontSize: '2rem',
  },
  skillsCol: {
    display: 'flex',
    flexDirection: 'column',
  },
  skillsWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
  },
  skillGroupTitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tagsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  tag: {
    padding: '8px 16px',
    fontSize: '0.9rem',
    fontWeight: '500',
    backgroundColor: 'rgba(255,255,255,0.03)',
    cursor: 'default',
  },
  statsCol: {
    display: 'flex',
    flexDirection: 'column',
  },
  statsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  statCard: {
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: '3rem',
    color: 'var(--text-primary)',
    marginBottom: '8px',
  },
  statLabel: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
  },
  eduCard: {
    background: 'linear-gradient(135deg, rgba(94,106,210,0.1), rgba(255,255,255,0.02))',
    border: '1px solid rgba(94,106,210,0.3)',
  },
  eduLabel: {
    fontSize: '0.75rem',
    color: 'var(--accent-light)',
    marginBottom: '12px',
  },
  eduTitle: {
    fontSize: '1.25rem',
    marginBottom: '8px',
  },
  eduSchool: {
    color: 'var(--text-secondary)',
    marginBottom: '12px',
  },
  eduMeta: {
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.5)',
  },
  certCard: {
    padding: '28px 30px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  certList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  certItem: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
  },
  certLink: {
    color: 'var(--text-secondary)',
    textDecoration: 'underline',
    textUnderlineOffset: '3px',
  },
  certIssuer: {
    color: 'var(--text-primary)',
    fontSize: '0.85rem',
  }
};

export default ExperienceTimeline;
