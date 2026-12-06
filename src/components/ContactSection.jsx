import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaGithub, FaLinkedin, FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';

const InputField = ({ placeholder, type = 'text', isTextarea = false }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [value, setValue] = useState('');

  const active = isFocused || value.length > 0;

  return (
    <div style={styles.inputContainer}>
      <motion.label
        animate={{
          y: active ? -25 : 0,
          scale: active ? 0.85 : 1,
          color: active ? 'var(--accent-light)' : 'var(--text-secondary)'
        }}
        transition={{ duration: 0.2 }}
        style={styles.label}
      >
        {placeholder}
      </motion.label>
      
      {isTextarea ? (
        <textarea
          style={{ ...styles.input, minHeight: '120px', resize: 'vertical' }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setValue(e.target.value)}
          value={value}
        />
      ) : (
        <input
          type={type}
          style={styles.input}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => setValue(e.target.value)}
          value={value}
        />
      )}
      
      <motion.div 
        style={styles.underline}
        animate={{ width: isFocused ? '100%' : '0%' }}
        transition={{ duration: 0.3 }}
      />
    </div>
  );
};

const ContactSection = () => {
  return (
    <section style={styles.container} id="contact">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="glass-panel"
        style={styles.card}
      >
        <h2 style={{ marginBottom: '20px' }}>Let's Connect</h2>
        <p style={{ marginBottom: '40px', color: 'var(--text-secondary)' }}>
          Always open to discussing AI, Machine Learning, and exciting full-stack opportunities.
        </p>
        
        <form style={styles.form}>
          <InputField placeholder="Your Name" />
          <InputField placeholder="Your Email" type="email" />
          <InputField placeholder="Message" isTextarea={true} />
          
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: 'var(--accent-light)' }}
            whileTap={{ scale: 0.98 }}
            style={styles.button}
            type="button"
          >
            Send Message
          </motion.button>
        </form>

        <div style={styles.contactMeta} className="mono">
          <span style={styles.metaItem}><FaMapMarkerAlt size={14} /> Kanpur, India</span>
          <a href="tel:+919305693867" style={styles.metaItem}><FaPhone size={13} /> +91 93056 93867</a>
          <a href="mailto:mishramurli76@gmail.com" style={styles.metaItem}><FaEnvelope size={14} /> mishramurli76@gmail.com</a>
        </div>

        <div style={styles.socials}>
          <SocialIcon href="mailto:mishramurli76@gmail.com" icon={<FaEnvelope size={26} />} />
          <SocialIcon href="https://github.com/Murli333" icon={<FaGithub size={26} />} />
          <SocialIcon href="https://www.linkedin.com/in/murli-mishra-ab0705332/" icon={<FaLinkedin size={26} />} />
        </div>
      </motion.div>
    </section>
  );
};

const SocialIcon = ({ icon, href }) => (
  <motion.a 
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    whileHover={{ y: -5, color: 'var(--accent-light)', scale: 1.1 }}
    style={styles.icon}
  >
    {icon}
  </motion.a>
);

const styles = {
  container: {
    padding: '100px 10%',
    display: 'flex',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 1,
    marginBottom: '100px',
  },
  card: {
    width: '100%',
    maxWidth: '600px',
    padding: '50px',
    textAlign: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
    marginBottom: '50px',
  },
  inputContainer: {
    position: 'relative',
    width: '100%',
    textAlign: 'left',
  },
  label: {
    position: 'absolute',
    left: '16px',
    top: '16px',
    pointerEvents: 'none',
    transformOrigin: 'left top',
  },
  input: {
    width: '100%',
    padding: '16px',
    borderRadius: '8px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--glass-border)',
    color: 'var(--text-primary)',
    fontFamily: 'inherit',
    fontSize: '1rem',
    outline: 'none',
  },
  underline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: '2px',
    backgroundColor: 'var(--accent)',
    borderRadius: '0 0 8px 8px',
  },
  button: {
    padding: '16px',
    borderRadius: '8px',
    border: 'none',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '10px',
  },
  contactMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: '16px 24px',
    marginBottom: '28px',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  metaItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  },
  socials: {
    display: 'flex',
    justifyContent: 'center',
    gap: '30px',
  },
  icon: {
    color: 'var(--text-secondary)',
    transition: 'color 0.3s',
  }
};

export default ContactSection;
