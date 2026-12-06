import React from 'react';
import {
  BrainCircuit, Braces, Tags, FileSearch, ClipboardCheck, Trees, ChartScatter, Wrench,
  MapPinned, Workflow, Sparkles, Brain, Database, Code2, LucideIcon,
} from 'lucide-react';
import {
  siOllama, siScikitlearn, siTensorflow, siPython, siMysql, siPandas, siFlask, siNodedotjs,
  siHtml5, siReact, siTailwindcss, siGithub, siVercel, siJupyter,
} from 'simple-icons';

type Brand = { path: string; hex: string };
const brand = (b: Brand) => ({ brand: b });
const icon = (I: LucideIcon) => ({ lucide: I });

// One small picture per skill: brand logo where one exists, otherwise a matching symbol.
export const SKILL_ICONS: Record<string, { brand?: Brand; lucide?: LucideIcon }> = {
  'LLM Integration': icon(BrainCircuit),
  'Ollama · Qwen2.5': brand(siOllama),
  'Structured JSON Extraction': icon(Braces),
  'Intent Classification': icon(Tags),
  RAG: icon(FileSearch),
  'LLM Evaluation': icon(ClipboardCheck),
  'scikit-learn': brand(siScikitlearn),
  'XGBoost · LightGBM': icon(Trees),
  'DBSCAN Clustering': icon(ChartScatter),
  'Feature Engineering': icon(Wrench),
  'TensorFlow (MobileNetV2)': brand(siTensorflow),
  'Geospatial Analytics': icon(MapPinned),
  Python: brand(siPython),
  'SQL · MySQL': brand(siMysql),
  'pandas · NumPy': brand(siPandas),
  'ETL Pipelines': icon(Workflow),
  Flask: brand(siFlask),
  'Node.js / Express · WebSockets': brand(siNodedotjs),
  'HTML · CSS': brand(siHtml5),
  'React · TypeScript (learning)': brand(siReact),
  'Tailwind CSS': brand(siTailwindcss),
  'Git & GitHub': brand(siGithub),
  Vercel: brand(siVercel),
  Jupyter: brand(siJupyter),
};

export const CATEGORY_ICONS: LucideIcon[] = [Sparkles, Brain, Database, Code2];

export const SkillIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-4 h-4' }) => {
  const s = SKILL_ICONS[name];
  if (!s) return null;
  if (s.lucide) {
    const I = s.lucide;
    return <I className={className} aria-hidden="true" />;
  }
  const hex = s.brand!.hex;
  const dark = parseInt(hex, 16) < 0x303030;
  return (
    <svg viewBox="0 0 24 24" className={className} fill={dark ? '#181511' : `#${hex}`} aria-hidden="true">
      <path d={s.brand!.path} />
    </svg>
  );
};
