export const PROJECTS = [
  {
    id: '01',
    slug: 'pathforge',
    codename: 'PATHFORGE',
    title: 'PathForge',
    subtitle: 'Career Resilience System',
    category: 'LLM & Semantic Search',
    filterTag: 'LLM & Search',
    status: { label: 'Shipped', tone: 'done' },
    desc: 'Semantic job-matching engine that matches resumes against 6,520 tech listings using Sentence-Transformers & FAISS, with a spaCy skill extractor (251 skills, 21 categories), skill-gap roadmaps, Google Gemini AI-exposure resilience scores, and FastAPI endpoints.',
    highlights: [
      'Dense vector indexing over 6,520 tech job listings using Sentence-Transformers and FAISS.',
      'Automated skill extraction across 251 curated skills grouped into 21 technical categories via spaCy.',
      'Personalized skill-gap roadmaps and AI-exposure resilience scoring served through FastAPI endpoints.',
    ],
    metrics: [
      { value: 6520, label: 'job listings indexed' },
      { value: 251, label: 'skills extracted' },
      { value: 21, label: 'skill categories' },
    ],
    pipeline: ['resume.pdf', 'spaCy', 'Sentence-Transformers', 'FAISS', 'Gemini', 'FastAPI'],
    tech: ['Python', 'Sentence-Transformers', 'FAISS', 'spaCy', 'Google Gemini', 'FastAPI', 'Pandas'],
    github: 'https://github.com/Murli333',
    link: null,
    image: '/proj1.jpg',
  },
  {
    id: '02',
    slug: 'local-agent',
    codename: 'LOCAL-AGENT',
    title: 'Agentic AI Chatbot',
    subtitle: 'Offline LLM Framework',
    category: 'Local LLM Inference',
    filterTag: 'Local LLM',
    status: { label: 'In progress', tone: 'wip' },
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
    title: 'CineMatch',
    subtitle: 'Movie Recommendation System',
    category: 'Recommendation Engine',
    filterTag: 'Recommendations',
    status: { label: 'Live', tone: 'live' },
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
];

export const PROJECT_FILTERS = ['All', ...new Set(PROJECTS.map((project) => project.filterTag))];

export const PROJECT_FILTER_COUNTS = PROJECTS.reduce(
  (counts, project) => {
    counts[project.filterTag] = (counts[project.filterTag] || 0) + 1;
    return counts;
  },
  { All: PROJECTS.length }
);

export function filterProjects(activeFilter) {
  if (!activeFilter || activeFilter === 'All') {
    return PROJECTS;
  }
  return PROJECTS.filter((project) => project.filterTag === activeFilter);
}

export function getProjectBySlug(slug) {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return PROJECTS.find((project) => project.slug === normalized) ?? null;
}
