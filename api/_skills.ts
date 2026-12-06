// Shared skill dictionary for the Job-Finder Agent (used by server and browser).
// canonical name -> regex aliases (matched case-insensitively on word boundaries).

export const SKILLS: Record<string, string[]> = {
  // languages
  Python: ['python'],
  SQL: ['sql'],
  Java: ['java(?!script)'],
  JavaScript: ['javascript', 'js', 'es6'],
  TypeScript: ['typescript'],
  'C++': ['c\\+\\+', 'cpp'],
  R: ['r programming', 'r language', 'rstudio'],
  Go: ['golang'],
  Scala: ['scala'],
  Bash: ['bash', 'shell scripting'],
  HTML: ['html5?'],
  CSS: ['css3?'],
  // ML / DS
  'Machine Learning': ['machine learning', 'ml'],
  'Deep Learning': ['deep learning', 'neural networks?'],
  'scikit-learn': ['scikit-?learn', 'sklearn'],
  TensorFlow: ['tensorflow', 'keras'],
  PyTorch: ['pytorch', 'torch'],
  XGBoost: ['xgboost'],
  LightGBM: ['lightgbm'],
  pandas: ['pandas'],
  NumPy: ['numpy'],
  Statistics: ['statistics', 'statistical'],
  'Feature Engineering': ['feature engineering'],
  'Time Series': ['time[- ]series', 'forecasting'],
  Clustering: ['clustering', 'dbscan', 'k-?means'],
  'Computer Vision': ['computer vision', 'opencv', 'image processing', 'object detection'],
  YOLO: ['yolo(v\\d+)?'],
  NLP: ['nlp', 'natural language processing'],
  'Geospatial Analytics': ['geospatial', 'gis', 'gps', 'telematics'],
  'Data Visualization': ['data visuali[sz]ation', 'matplotlib', 'seaborn', 'plotly'],
  'Power BI': ['power ?bi'],
  Tableau: ['tableau'],
  Excel: ['excel'],
  // GenAI
  LLM: ['llms?', 'large language models?', 'generative ai', 'genai', 'gpt', 'gemini', 'claude', 'llama'],
  RAG: ['rag', 'retrieval[- ]augmented'],
  'Prompt Engineering': ['prompt engineering', 'prompting'],
  'LLM Evaluation': ['evals?', 'llm evaluation', 'model evaluation', 'evaluation harness'],
  LangChain: ['langchain'],
  LangGraph: ['langgraph'],
  LlamaIndex: ['llamaindex', 'llama[- ]index'],
  'AI Agents': ['ai agents?', 'agentic', 'multi-agent', 'autonomous agents?'],
  'Vector Databases': ['vector (db|database|store)s?', 'pinecone', 'qdrant', 'weaviate', 'chroma(db)?', 'faiss', 'pgvector', 'milvus'],
  'Hugging Face': ['hugging ?face', 'transformers'],
  Ollama: ['ollama'],
  'Fine-tuning': ['fine[- ]?tun(e|ing)', 'lora', 'peft'],
  MCP: ['mcp', 'model context protocol'],
  // backend / data eng
  FastAPI: ['fastapi'],
  Flask: ['flask'],
  Django: ['django'],
  'Node.js': ['node\\.?js', 'express\\.?js'],
  React: ['react(\\.js)?'],
  'REST APIs': ['rest(ful)? apis?', 'restful', 'api development'],
  WebSockets: ['websockets?'],
  MySQL: ['mysql', 'mariadb'],
  PostgreSQL: ['postgres(ql)?'],
  MongoDB: ['mongo(db)?'],
  Redis: ['redis'],
  ETL: ['etl', 'data pipelines?', 'elt'],
  Spark: ['spark', 'pyspark', 'databricks'],
  Airflow: ['airflow'],
  Kafka: ['kafka'],
  Snowflake: ['snowflake'],
  // cloud / mlops
  AWS: ['aws', 'amazon web services', 'sagemaker', 'ec2'],
  Azure: ['azure'],
  GCP: ['gcp', 'google cloud', 'vertex ai', 'bigquery'],
  Docker: ['docker', 'containeri[sz]ation'],
  Kubernetes: ['kubernetes', 'k8s'],
  'CI/CD': ['ci/cd', 'github actions', 'jenkins', 'gitlab ci'],
  MLOps: ['mlops', 'mlflow', 'model deployment', 'model monitoring'],
  Git: ['git', 'github'],
  Linux: ['linux', 'unix'],
  n8n: ['n8n'],
  Supabase: ['supabase'],
  Vercel: ['vercel'],
};

const COMPILED: [string, RegExp][] = Object.entries(SKILLS).map(([name, aliases]) => [
  name,
  new RegExp(`(^|[^a-z0-9+#])(${aliases.join('|')})(?=$|[^a-z0-9+#])`, 'i'),
]);

/** Canonical skills found in a piece of text. */
export function findSkills(text: string): string[] {
  const t = ` ${text.toLowerCase()} `;
  return COMPILED.filter(([, re]) => re.test(t)).map(([name]) => name);
}

/** Rough years of experience from a resume ("3 years", "2+ yrs"); 0 when unknown. */
export function findYears(text: string): number {
  const m = [...text.matchAll(/(\d{1,2})\s*\+?\s*(years?|yrs?)\b/gi)].map((x) => parseInt(x[1], 10)).filter((n) => n < 40);
  return m.length ? Math.max(...m) : 0;
}

/** Common target roles for the role picker. */
export const ROLE_PRESETS = [
  'AI Engineer',
  'Machine Learning Engineer',
  'Data Scientist',
  'LLM Engineer',
  'Data Analyst',
  'Python Developer',
  'MLOps Engineer',
  'Computer Vision Engineer',
];
