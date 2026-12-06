import { ExperimentItem, SkillCategory, CapabilityItem } from '../types/portfolio';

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

// "Lab" = what I'm building next. Status is shown honestly.
export const EXPERIMENTS_DATA: ExperimentItem[] = [
  {
    id: "lab-01",
    number: "01",
    title: "ASK FEROS",
    category: "RAG CHAT ASSISTANT",
    year: "BUILDING",
    note: "answers only from my real career data",
    rotation: "-rotate-2"
  },
  {
    id: "lab-02",
    number: "02",
    title: "SQL ANALYST AGENT",
    category: "NATURAL LANGUAGE → SQL",
    year: "PLANNED",
    note: "ask a database in plain English",
    rotation: "rotate-1"
  },
  {
    id: "lab-03",
    number: "03",
    title: "FLEETSENSE",
    category: "AGENT ON SYNTHETIC GPS DATA",
    year: "PLANNED",
    note: "where will vehicle 12 be at 9am?",
    rotation: "-rotate-1"
  },
  {
    id: "lab-04",
    number: "04",
    title: "WAITER CALL VISION",
    category: "YOLO · RESTAURANT CCTV",
    year: "PLANNED",
    note: "spot tables waiting for service",
    rotation: "rotate-2"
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
      "RAG",
      "LLM Evaluation"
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
      "Node.js / Express · WebSockets"
    ]
  },
  {
    categoryName: "WEB & TOOLS",
    accentColor: "border-crayon-cyan bg-crayon-cyan/20",
    skills: [
      "HTML · CSS",
      "React · TypeScript (learning)",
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
