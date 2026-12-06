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
  "React · TypeScript (learning)": "SynoHub dashboard, this portfolio",
  "Tailwind CSS": "This portfolio",
  "Git & GitHub": "github.com/Nseconds",
  "Vercel": "Hosts this site",
  "Jupyter": "Experiments & EDA",
};
