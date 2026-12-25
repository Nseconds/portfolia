import {
  siPython, siMysql, siPandas, siNumpy, siScikitlearn, siTensorflow, siOpencv,
  siPytorch, siFlask, siStreamlit, siNodedotjs, siExpress, siTypescript,
  siTailwindcss, siVite, siGit, siGithub, siVercel, siOllama, siJupyter,
  siHuggingface, siClaude, siGooglegemini, siWhatsapp, siLeaflet,
  siN8n, siLangchain, siDocker, siFastapi, siGithubactions, } from 'simple-icons';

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
  { name: 'n8n', group: 'ai', usedIn: 'Job-Hunt Copilot, Waiter Call Vision alerts and reports', ...i(siN8n) },
  { name: 'LangChain', group: 'ai', usedIn: 'Service Copilot: tools, documents, embeddings', ...i(siLangchain) },
  { name: 'LangGraph', group: 'ai', usedIn: 'Service Copilot agent graph (route, RAG, tools)', mono: 'LG', hex: '1C3C3C' },
  { name: 'Pinecone', group: 'ai', usedIn: 'Vector database for the Service Copilot', mono: 'PC', hex: '1B17F5' },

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
  { name: 'Power BI', group: 'ml', usedIn: 'Netflix and Delivery Late-Risk reports', mono: 'BI', hex: 'C99A06' },

  // Build & ship
  { name: 'Flask', group: 'build', usedIn: 'Tomato & house-price web apps', ...i(siFlask) },
  { name: 'Node.js', group: 'build', usedIn: 'SynoHub REST backend', ...i(siNodedotjs) },
  { name: 'Express', group: 'build', usedIn: 'SynoHub ticket & auth APIs', ...i(siExpress) },
  { name: 'TypeScript', group: 'build', usedIn: 'SQL Analyst Agent, Virtual Feros API', ...i(siTypescript) },
  { name: 'Tailwind', group: 'build', usedIn: 'This site, SynoHub UI', ...i(siTailwindcss) },
  { name: 'Vite', group: 'build', usedIn: 'This site', ...i(siVite) },
  { name: 'Git', group: 'build', usedIn: 'Every project', ...i(siGit) },
  { name: 'GitHub', group: 'build', usedIn: 'github.com/Nseconds', ...i(siGithub) },
  { name: 'Vercel', group: 'build', usedIn: 'Hosts this portfolio + Virtual Feros API', ...i(siVercel) },
  { name: 'FastAPI', group: 'build', usedIn: 'Service Copilot and JARVIS APIs', ...i(siFastapi) },
  { name: 'Docker', group: 'build', usedIn: 'Service Copilot image, built and started in CI', ...i(siDocker) },
  { name: 'AWS', group: 'build', usedIn: 'Lambda, ECR, API Gateway, S3 for AI services', mono: 'AWS', hex: 'E68A00' },
  { name: 'GitHub Actions', group: 'build', usedIn: 'CI: tests + Docker build for Waiter Call Vision', ...i(siGithubactions) },
];

export const TOOL_GROUPS: { id: 'all' | ToolGroup; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'ai', label: 'AI & LLM' },
  { id: 'ml', label: 'ML & DATA' },
  { id: 'build', label: 'BUILD & SHIP' },
];
