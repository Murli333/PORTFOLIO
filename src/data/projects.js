export const PROJECTS = [
  {
    id: '01',
    slug: 'pathforge',
    codename: 'PATHFORGE',
    year: '2025',
    title: 'PathForge AI',
    subtitle: 'AI Career Assistant',
    category: 'AI Career Assistant · LLM & Search',
    filterTag: 'LLM & Search',
    role: 'Solo Architect · AI, FastAPI & React',
    status: { label: 'Shipped', tone: 'done' },
    outcome:
      'Deterministic scoring rules compute skill gaps, readiness, role fit, and career resilience while grounded Gemini explanations keep every figure verifiable.',
    motivation:
      "Job seekers moving into tech get scores they can't interpret, chatbots that invent facts, and auto-apply bots that put their accounts at risk.",
    novelty:
      'PathForge AI answers "what should I learn next, and will it last?" using 5,638 real job postings. It weighs skills by how the resume proves them, scores career resilience against AI\'s effect on each task, and explains everything in plain language with an AI that isn\'t allowed to invent figures. Its Job Hunter agent applies with explicit consent, checks each employer\'s password for breaches without the password leaving the device, never applies twice and never claims a submission it didn\'t make. After you apply, it takes you straight back into your learning plan.',
    desc: 'An AI career assistant that reads your resume, shows where you stand, tells you the one skill to learn next, matches you to roles that fit, and helps you apply for live jobs safely.',
    overview:
      "PathForge AI helps people moving into tech careers make better decisions. It's built on 6,520 real tech job postings (5,638 left after removing duplicates), covering 113 roles and 241 skills. Fixed, repeatable scoring rules calculate skill gaps, readiness, role fit and career resilience. Language models are used only to explain those results, and a grounding check stops them inventing figures. Results are shown in plain language, not raw scores.",
    features: [
      {
        label: 'Resume analysis',
        detail:
          'Pulls skills from a PDF or Word resume and separates skills your projects prove from skills you only list.',
      },
      {
        label: 'Learning plan',
        detail:
          'An AI agent puts missing skills in order of importance and gives you a readiness stage.',
      },
      {
        label: 'Role matching',
        detail:
          "Compares your skills with each role's requirements and also measures how close they are in meaning, using sentence-transformers and FAISS.",
      },
      {
        label: 'Career assistant',
        detail:
          'A Gemini assistant that looks up your own plan and the job data before it answers.',
      },
      {
        label: 'Job Hunter agent',
        bullets: [
          'Finds live openings and ranks them against your skills',
          'Asks your permission before each step',
          'Checks your password for an employer against known data breaches without the password leaving your device',
          'Never stores a password or submits anything without your explicit yes',
        ],
      },
      {
        label: 'Progress tracking',
        detail:
          'A profile page with skills learned, days in a row, application history and your stage over time.',
      },
      {
        label: 'Modern UI',
        detail:
          'A dark, responsive React app with 3D touch effects that can be installed on a phone.',
      },
    ],
    highlights: [
      'Designed so the code calculates every number and the language model only explains it, because a career decision depends on trustworthy figures.',
      'Built safety rules into the agent itself: per-tool permissions, single-use approvals tied to exactly what you confirmed, no duplicate applications, and no getting past logins.',
      'Wrote 115 automated tests and an engineering guide that explains every formula with worked examples.',
    ],
    metrics: [
      { value: 5638, label: 'deduped postings (6,520 raw)' },
      { value: 113, label: 'roles covered' },
      { value: 241, label: 'skills tracked' },
      { value: 115, label: 'automated tests' },
    ],
    pipeline: [
      'PDF / DOCX',
      'PyMuPDF',
      'Scoring Rules',
      'sentence-transformers',
      'FAISS',
      'Gemini',
      'Job Hunter',
      'FastAPI',
    ],
    tech: [
      'Python',
      'FastAPI',
      'Pydantic',
      'pandas',
      'sentence-transformers',
      'FAISS',
      'PyMuPDF',
      'Google Gemini',
      'SQLite',
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Jupyter',
    ],
    github: 'https://github.com/Murli333',
    link: null,
    image: '/proj1.jpg',
  },
  {
    id: '02',
    slug: 'local-agent',
    codename: 'LOCAL-AGENT',
    year: '2025',
    title: 'Agentic AI Chatbot',
    subtitle: 'Offline LLM Framework',
    category: 'Local LLM Inference',
    filterTag: 'Local LLM',
    role: 'Author · Inference & Tooling',
    status: { label: 'In progress', tone: 'wip' },
    outcome: '100% air-gapped conversational inference on local GPU hardware with zero external API calls.',
    desc: 'Local conversational AI framework powered by TinyLlama-1.1B-Chat with GPU-accelerated inference via PyTorch and Accelerate for offline LLM execution.',
    highlights: [
      'Runs TinyLlama-1.1B-Chat locally without external cloud API dependencies.',
      'GPU-accelerated token generation orchestrated with PyTorch and Hugging Face Accelerate.',
      'Modular prompt-to-response pipeline designed for offline experimentation.',
    ],
    metrics: [
      { value: 1.1, decimals: 1, suffix: 'B', label: 'model parameters' },
      { value: 100, suffix: '%', label: 'runs offline' },
    ],
    pipeline: ['prompt', 'Tokenizer', 'TinyLlama-1.1B', 'Accelerate · GPU', 'response'],
    tech: ['Python', 'Hugging Face Transformers', 'TinyLlama', 'PyTorch', 'Accelerate'],
    github: 'https://github.com/Murli333',
    link: null,
    image: '/proj3.jpg',
  },
  {
    id: '03',
    slug: 'cinematch',
    codename: 'CINEMATCH',
    year: '2024',
    title: 'CineMatch',
    subtitle: 'Movie Recommendation System',
    category: 'Recommendation Engine',
    filterTag: 'Recommendations',
    role: 'Full-Stack ML Developer',
    status: { label: 'Live', tone: 'live' },
    outcome: 'Deployed real-time cosine similarity retrieval over 5,000 films enriched with live TMDB metadata.',
    desc: 'Content-based recommendation engine across 5,000 movies using TF-IDF, CountVectorizer, and cosine similarity with live TMDB API details and posters.',
    highlights: [
      'Vectorizes metadata across a 5,000-movie catalog with CountVectorizer and TF-IDF weighting.',
      'Computes pairwise cosine similarity to surface top matching films in real time.',
      'Enriches recommendations with live TMDB posters and metadata inside a Streamlit interface.',
    ],
    metrics: [
      { value: 5000, label: 'movies in catalog' },
      { value: 1, label: 'live TMDB API feed' },
    ],
    pipeline: ['movie.meta', 'CountVectorizer', 'TF-IDF', 'cosine sim', 'TMDB posters'],
    tech: ['Python', 'Scikit-learn', 'TF-IDF', 'CountVectorizer', 'TMDB API', 'Streamlit'],
    github: 'https://github.com/Murli333',
    link: 'https://share.streamlit.io/-/auth/app?redirect_uri=https%3A%2F%2Fcinematch21333.streamlit.app%2F',
    image: '/proj2.jpg',
  },
  {
    id: '04',
    slug: 'scamlens',
    codename: 'SCAMLENS',
    year: '2026',
    title: 'ScamLens',
    subtitle: 'AI Digital Fraud Detection Assistant',
    category: 'Cybersecurity · ML & Explainable AI',
    filterTag: 'Security & ML',
    role: 'Team Build · LeanInHack',
    status: { label: 'Shipped', tone: 'done' },
    outcome:
      'Combines dual-core calibrated ML classifiers, OCR, and 16 Indian scam signal rules into a 0–100% explainable risk score with low false positives.',
    motivation:
      'Instant payment and messaging scams—fake KYC, UPI collect fraud, electricity threats, and digital arrest calls—bypass simple keyword spam filters and rely on urgency.',
    novelty:
      'Instead of black-box spam flags, ScamLens fuses TF-IDF text classification, 24-feature URL phishing detection, and versioned blocklist/allowlist heuristics into plain-language "why this is suspicious" explanations and actionable safety steps.',
    desc: 'Multimodal digital safety assistant that inspects suspicious SMS, WhatsApp messages, URLs, and screenshots to deliver a calibrated 0–100% risk score with plain-language explanations.',
    overview:
      'Built for LeanInHack, ScamLens protects users from evolving digital fraud in India by combining calibrated Machine Learning models, heuristic scam signals, structural URL inspection, and OCR screenshot extraction inside a mobile-first Streamlit interface and PWA frontend.',
    features: [
      {
        label: 'Dual-core ML engine',
        detail:
          'Pairs a TF-IDF + calibrated Logistic Regression text classifier (99.33% accuracy, 0.55% FPR) with a 24-feature Random Forest URL phishing detector (99.50% accuracy, 1.61% FPR).',
      },
      {
        label: 'Indian scam signal rules',
        detail:
          'Covers 16 threat signals including fake KYC, UPI collect fraud, digital arrest impersonation, parcel/customs threats, electricity cutoffs, and task/job scams.',
      },
      {
        label: 'Multimodal input & OCR',
        detail:
          'Handles Unicode homoglyph and Hinglish deobfuscation, lexical URL inspection, and OCR extraction for uploaded screenshots.',
      },
      {
        label: 'Explainable risk fusion',
        detail:
          'Outputs Safe (0–39%), Suspicious (40–69%), or Scam (70–100%) verdicts with plain-language reasons and next-step safety guidance.',
      },
    ],
    highlights: [
      'Subdomain-aware blocklist (40+ phishing domains) and allowlist (48 trusted domains) to avoid flagging legitimate bank OTPs or government alerts.',
      'Evaluated on 61 ground-truth tune/holdout cases alongside unit and end-to-end integration test suites.',
      'Includes both a Streamlit consumer app and a responsive mobile-first PWA frontend.',
    ],
    metrics: [
      { value: 99.33, decimals: 2, suffix: '%', label: 'text classifier accuracy' },
      { value: 99.5, decimals: 2, suffix: '%', label: 'URL phishing accuracy' },
      { value: 16, label: 'scam signal rules' },
      { value: 61, label: 'eval benchmark cases' },
    ],
    pipeline: [
      'SMS / URL / Screenshot',
      'OCR & Parser',
      'TF-IDF + RF Models',
      'Heuristic Signals',
      'Risk Fusion',
      'Streamlit UI',
    ],
    tech: [
      'Python',
      'Scikit-learn',
      'TF-IDF',
      'Logistic Regression',
      'Random Forest',
      'Tesseract OCR',
      'Pillow',
      'Streamlit',
      'PWA',
    ],
    github: 'https://github.com/Murli333/LeanInHack',
    link: null,
    image: '/scamlens.jpg',
  },
];

export const PROJECT_FILTERS = ['All', ...new Set(PROJECTS.map((project) => project.filterTag))];

export const PROJECT_FILTER_COUNTS = PROJECTS.reduce(
  (counts, project) => {
    counts[project.filterTag] = (counts[project.filterTag] || 0) + 1;
    return counts;
  },
  { All: PROJECTS.length }
);

/**
 * Filter projects by category tag and optional keyword/tech search query.
 */
export function filterProjects(activeFilter, query = '') {
  const byCategory =
    !activeFilter || activeFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.filterTag === activeFilter);

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return byCategory;
  }

  return byCategory.filter((project) => {
    const featureFields = (project.features ?? []).flatMap((item) => [
      item.label,
      item.detail,
      ...(item.bullets ?? []),
    ]);
    const searchableFields = [
      project.title,
      project.subtitle,
      project.codename,
      project.category,
      project.role,
      project.year,
      project.desc,
      project.overview,
      project.outcome,
      project.motivation,
      project.novelty,
      ...featureFields,
      ...(project.highlights ?? []),
      ...project.tech,
      ...project.pipeline,
    ];
    return searchableFields.some(
      (field) => typeof field === 'string' && field.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function normalizeProjectFilter(value) {
  if (!value) return 'All';
  const normalized = value.trim().toLowerCase();
  return PROJECT_FILTERS.find((item) => item.toLowerCase() === normalized) ?? 'All';
}

export function normalizeProjectSort(value) {
  return value === 'views' ? 'views' : 'featured';
}

/**
 * Order filtered projects by catalog sequence ('featured') or tracked view count ('views').
 */
export function sortProjects(projects, sortBy = 'featured', viewCounts = {}) {
  if (sortBy !== 'views') {
    return projects;
  }

  return [...projects].sort((a, b) => {
    const diff = (viewCounts[b.slug] || 0) - (viewCounts[a.slug] || 0);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

export function getProjectBySlug(slug) {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return PROJECTS.find((project) => project.slug === normalized) ?? null;
}

export function buildProjectShareUrl(slug) {
  if (typeof window === 'undefined') {
    return `?project=${encodeURIComponent(slug)}#work`;
  }
  return `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(slug)}#work`;
}

export async function copyTextToClipboard(text) {
  if (typeof window === 'undefined' || !text) return false;
  let textarea = null;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    if (textarea?.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}
