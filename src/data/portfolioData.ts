import { SkillCategory, CapabilityItem } from '../types/portfolio';

// All content here must stay true and defensible in an interview.
// Never add metrics, clients or tools that are not real.

export const CAPABILITIES_DATA: CapabilityItem[] = [
  {
    number: "01",
    title: "EXTRACT",
    tagline: "LLM intent classification & structured JSON extraction from messy messages",
    accentColor: "bg-crayon-yellow text-ink border-ink",
    rotation: "-rotate-1"
  },
  {
    number: "02",
    title: "PREDICT",
    tagline: "Spatiotemporal ML on GPS data: DBSCAN hubs, XGBoost / LightGBM",
    accentColor: "bg-crayon-mint text-ink border-ink",
    rotation: "rotate-2"
  },
  {
    number: "03",
    title: "AUTOMATE",
    tagline: "WhatsApp workflows, ticket logging & document generation",
    accentColor: "bg-crayon-pink text-ink border-ink",
    rotation: "-rotate-2"
  },
  {
    number: "04",
    title: "EVALUATE",
    tagline: "Eval harnesses, fuzzy entity resolution & robust JSON parsing",
    accentColor: "bg-crayon-cyan text-ink border-ink",
    rotation: "rotate-1"
  }
];


export const SKILLS_DATA: SkillCategory[] = [
  {
    categoryName: "LLM & GENAI",
    accentColor: "border-crayon-yellow bg-crayon-yellowLight/50",
    skills: [
      "LLM Integration",
      "Ollama · Qwen2.5",
      "Structured JSON Extraction",
      "Intent Classification",
      "RAG · Pinecone",
      "LangChain · LangGraph Agents",
      "LLM Evaluation · Token Tracking"
    ]
  },
  {
    categoryName: "MACHINE LEARNING",
    accentColor: "border-crayon-mint bg-crayon-mint/20",
    skills: [
      "scikit-learn",
      "XGBoost · LightGBM",
      "DBSCAN Clustering",
      "Feature Engineering",
      "TensorFlow (MobileNetV2)",
      "Geospatial Analytics"
    ]
  },
  {
    categoryName: "DATA & BACKEND",
    accentColor: "border-crayon-pink bg-crayon-pinkSoft/50",
    skills: [
      "Python",
      "SQL · MySQL",
      "pandas · NumPy",
      "ETL Pipelines",
      "Flask",
      "Node.js / Express · WebSockets",
      "FastAPI · Docker"
    ]
  },
  {
    categoryName: "WEB & TOOLS",
    accentColor: "border-crayon-cyan bg-crayon-cyan/20",
    skills: [
      "HTML · CSS",
      "TypeScript",
      "Tailwind CSS",
      "Git & GitHub",
      "Vercel",
      "Jupyter"
    ]
  }
];

export const CONTACT_DATA = {
  eyebrow: "LET'S TALK",
  heading: "Hiring for AI/ML, or have a messy data problem?",
  body: "I build AI systems that turn unstructured, real-world data into working products. Open to full-time AI/ML roles (India, UAE or remote) and selected freelance work.",
  email: "muhammadferosfazal@gmail.com",
  location: "KOZHIKODE, INDIA (UTC+5:30)",
  availability: "OPEN TO NEW OPPORTUNITIES",
  socials: [
    { name: "GITHUB", url: "https://github.com/Nseconds" },
    { name: "LINKEDIN", url: "https://www.linkedin.com/in/mhd-feros" }
  ]
};

// Where each skill was used, shown when a visitor hovers or taps a skill.
export const SKILL_USAGE: Record<string, string> = {
  "LLM Integration": "SynoHub: Ollama via OpenAI-compatible APIs",
  "Ollama · Qwen2.5": "Local Qwen2.5-3B-Instruct powering SynoHub",
  "Structured JSON Extraction": "Customer, plate, description, quantity, assignee",
  "Intent Classification": "Create/update ticket, missing info, greeting",
  "RAG": "RAG chatbot for domain Q&A",
  "LLM Evaluation": "Python eval harness for extraction scenarios",
  "scikit-learn": "DBSCAN hubs, attrition model",
  "XGBoost · LightGBM": "Multi-class vehicle-presence models, Top-1/Top-5",
  "DBSCAN Clustering": "Stopping hubs from GPS lat/long",
  "Feature Engineering": "Hour, weekday, dwell time, visits, stays",
  "TensorFlow (MobileNetV2)": "11-class tomato-leaf disease classifier",
  "Geospatial Analytics": "11 Folium/Leaflet maps over UAE fleet data",
  "Python": "Every ML project + eval harness",
  "SQL · MySQL": "Fuzzy entity resolution, 6.7M+ GPS records",
  "pandas · NumPy": "Fleet ETL & feature pipeline",
  "ETL Pipelines": "Traccar GPS: extract, clean, dedupe, round",
  "Flask": "Tomato & house-price apps",
  "Node.js / Express · WebSockets": "SynoHub REST APIs + real-time sync",
  "HTML · CSS": "Web foundations",
  "TypeScript": "SQL Analyst Agent, Virtual Feros API",
  "RAG · Pinecone": "Virtual Feros RAG; Service Copilot on Pinecone",
  "LangChain · LangGraph Agents": "Service Copilot: route, grade, rewrite, tools",
  "LLM Evaluation · Token Tracking": "Eval sets with Recall@1/MRR; tokens and cost per answer",
  "FastAPI · Docker": "Service Copilot and JARVIS APIs, Docker image in CI",
  "Tailwind CSS": "This portfolio",
  "Git & GitHub": "github.com/Nseconds",
  "Vercel": "Hosts this site",
  "Jupyter": "Experiments & EDA",
};

// Builder journey: real milestones, newest last.
export const JOURNEY_DATA = [
  { when: "2024", title: "Learning by building", body: "IBM Data Science certificate, plus hands-on projects: plant-disease vision, house prices, HR attrition." },
  { when: "JAN 2025", title: "ML Intern, Scanntek", body: "AI video summarization combining Whisper, YOLO and NLP." },
  { when: "MAY 2025", title: "Data Science Apprentice, Tinos", body: "Data analysis and ML workflows in a production team." },
  { when: "JUN 2025 →", title: "AI/ML Engineer, Synosys", body: "LLM ticketing (SynoHub), fleet ML on 6.7M+ GPS records, WhatsApp & document automation." },
  { when: "ON THE SIDE", title: "E-commerce & SaaS ventures", body: "Building and shipping my own small products to learn the business side." },
  { when: "NEXT", title: "My own AI startup", body: "The long game: turn messy real-world operations into AI products people pay for." },
];

// What broke, and what I built because of it. All from real work.
export const LESSONS_DATA = [
  { broke: "A 3B local LLM kept returning broken JSON.", fixed: "Built brace-depth JSON sanitization and a Python eval harness to catch regressions before they ship." },
  { broke: "The same customer was typed 10 different ways in messages.", fixed: "Designed multi-stage fuzzy entity resolution with candidate scoring, and asks the user when unsure." },
  { broke: "Presence prediction hit thousands of location classes and memory limits.", fixed: "Learned high-cardinality handling, Top-5 evaluation and time-based validation instead of random splits." },
];

// Certificates, courses, workshops and events. Feros adds new ones here.
// Only real items with real dates. "link" can point to the certificate.
export const CERTIFICATES_DATA: { title: string; issuer: string; date: string; kind: 'certificate' | 'workshop' | 'event' | 'course'; link?: string }[] = [
  { title: 'Building Products with AI (workshop)', issuer: 'Offenso Tech School · Palarivattam, Kochi', date: 'Nov 2026', kind: 'workshop', link: '/certificates/offenso-building-products-with-ai.html' },
  { title: 'IBM Data Science Professional Certificate', issuer: 'IBM · Coursera', date: 'Jul 2024 – Feb 2025', kind: 'certificate' },
];
