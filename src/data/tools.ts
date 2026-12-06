import {
  siPython, siMysql, siPandas, siNumpy, siScikitlearn, siTensorflow, siOpencv,
  siPytorch, siFlask, siStreamlit, siNodedotjs, siExpress, siReact, siTypescript,
  siTailwindcss, siVite, siGit, siGithub, siVercel, siOllama, siJupyter,
  siHuggingface, siClaude, siGooglegemini, siWhatsapp, siLeaflet,
  siN8n, siLangchain, siDocker, siSupabase, siFastapi, siPostgresql,
  siGooglecloud, siKubernetes, siGithubactions, siMlflow,
} from 'simple-icons';

// Only tools Feros has really used. Each one says where, so an interviewer
// can ask about it and get a real answer.

export type ToolGroup = 'ai' | 'ml' | 'build';

export interface Tool {
  name: string;
  group: ToolGroup;
  usedIn: string;
  path?: string;   // simple-icons SVG path (24x24)
  hex?: string;    // brand colour
  mono?: string;   // fallback letters when no icon exists
  learning?: boolean;
}

const i = (icon: { path: string; hex: string }) => ({ path: icon.path, hex: icon.hex });

export const TOOLS: Tool[] = [
  // AI & LLM
  { name: 'Ollama', group: 'ai', usedIn: 'Runs Qwen2.5-3B locally for SynoHub', ...i(siOllama) },
  { name: 'Claude', group: 'ai', usedIn: 'Daily AI pair-builder for code & research', ...i(siClaude) },
  { name: 'ChatGPT', group: 'ai', usedIn: 'Daily AI assistant', mono: 'GPT', hex: '10A37F' },
  { name: 'Gemini', group: 'ai', usedIn: 'Daily AI assistant', ...i(siGooglegemini) },
  { name: 'Hugging Face', group: 'ai', usedIn: 'Models & Transformers (video summarization)', ...i(siHuggingface) },
  { name: 'Higgsfield', group: 'ai', usedIn: 'AI video generation', mono: 'HF', hex: '7C3AED' },
  { name: 'WhatsApp', group: 'ai', usedIn: 'AI workflow automation at Synosys', ...i(siWhatsapp) },
  { name: 'n8n', group: 'ai', usedIn: 'AI workflow automation: on my build list', learning: true, ...i(siN8n) },
  { name: 'LangChain', group: 'ai', usedIn: 'LLM apps & RAG pipelines: on my build list', learning: true, ...i(siLangchain) },
  { name: 'LangGraph', group: 'ai', usedIn: 'Stateful AI agents: on my build list', learning: true, mono: 'LG', hex: '1C3C3C' },

  // ML & data
  { name: 'Python', group: 'ml', usedIn: 'Fleet ETL, eval harness, every ML project', ...i(siPython) },
  { name: 'MySQL', group: 'ml', usedIn: 'SynoHub entity resolution, 6.7M+ GPS rows', ...i(siMysql) },
  { name: 'pandas', group: 'ml', usedIn: 'Fleet feature engineering', ...i(siPandas) },
  { name: 'NumPy', group: 'ml', usedIn: 'Fleet pipeline & ML prep', ...i(siNumpy) },
  { name: 'scikit-learn', group: 'ml', usedIn: 'DBSCAN hubs, attrition model', ...i(siScikitlearn) },
  { name: 'TensorFlow', group: 'ml', usedIn: 'MobileNetV2 tomato-leaf classifier', ...i(siTensorflow) },
  { name: 'PyTorch', group: 'ml', usedIn: 'AI video summarization (YOLO, Whisper)', ...i(siPytorch) },
  { name: 'OpenCV', group: 'ml', usedIn: 'Image preprocessing for plant disease', ...i(siOpencv) },
  { name: 'Leaflet', group: 'ml', usedIn: '11 Folium/Leaflet fleet maps', ...i(siLeaflet) },
  { name: 'Jupyter', group: 'ml', usedIn: 'Experiments & EDA', ...i(siJupyter) },
  { name: 'Streamlit', group: 'ml', usedIn: 'Attrition dashboard', ...i(siStreamlit) },
  { name: 'Power BI', group: 'ml', usedIn: 'BI dashboards: next on my build list', mono: 'BI', hex: 'C99A06', learning: true },
  { name: 'Tableau', group: 'ml', usedIn: 'Data storytelling: next on my build list', mono: 'TB', hex: 'E97627', learning: true },

  // Build & ship
  { name: 'Flask', group: 'build', usedIn: 'Tomato & house-price web apps', ...i(siFlask) },
  { name: 'Node.js', group: 'build', usedIn: 'SynoHub REST backend', ...i(siNodedotjs) },
  { name: 'Express', group: 'build', usedIn: 'SynoHub ticket & auth APIs', ...i(siExpress) },
  { name: 'React', group: 'build', usedIn: 'SynoHub dashboard, this site', learning: true, ...i(siReact) },
  { name: 'TypeScript', group: 'build', usedIn: 'This site', learning: true, ...i(siTypescript) },
  { name: 'Tailwind', group: 'build', usedIn: 'This site, SynoHub UI', ...i(siTailwindcss) },
  { name: 'Vite', group: 'build', usedIn: 'This site', ...i(siVite) },
  { name: 'Git', group: 'build', usedIn: 'Every project', ...i(siGit) },
  { name: 'GitHub', group: 'build', usedIn: 'github.com/Nseconds', ...i(siGithub) },
  { name: 'Vercel', group: 'build', usedIn: 'Hosts this portfolio + Virtual Feros API', ...i(siVercel) },
  { name: 'Supabase', group: 'build', usedIn: 'Database for upcoming demos', learning: true, ...i(siSupabase) },
  { name: 'FastAPI', group: 'build', usedIn: 'Python APIs for agent demos: on my build list', learning: true, ...i(siFastapi) },
  { name: 'PostgreSQL', group: 'build', usedIn: 'SQL agent demo: on my build list', learning: true, ...i(siPostgresql) },
  { name: 'Docker', group: 'build', usedIn: 'Packaging AI services: on my build list', learning: true, ...i(siDocker) },
  { name: 'AWS', group: 'build', usedIn: 'Cloud deployment of AI services: on my build list', learning: true, mono: 'AWS', hex: 'E68A00' },
  { name: 'Google Cloud', group: 'build', usedIn: 'Cloud AI & hosting: on my build list', learning: true, ...i(siGooglecloud) },
  { name: 'Kubernetes', group: 'build', usedIn: 'Scaling containers: on my build list', learning: true, ...i(siKubernetes) },
  { name: 'GitHub Actions', group: 'build', usedIn: 'CI/CD for every project: on my build list', learning: true, ...i(siGithubactions) },
  { name: 'MLflow', group: 'ml', usedIn: 'Experiment tracking & MLOps: on my build list', learning: true, ...i(siMlflow) },
];

export const TOOL_GROUPS: { id: 'all' | ToolGroup; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'ai', label: 'AI & LLM' },
  { id: 'ml', label: 'ML & DATA' },
  { id: 'build', label: 'BUILD & SHIP' },
];
