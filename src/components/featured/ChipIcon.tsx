import React from 'react';
import {
  Box,
  Layers,
  Database,
  Network,
  MapPin,
  Code2,
  Zap,
  FlaskConical,
  Cpu,
  ScanEye,
  FileBarChart2,
} from 'lucide-react';
import { FeaturedChipName } from '../../data/featuredProjects';

export const PythonSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M11.91 2C6.38 2 6.75 4.39 6.75 4.39L6.76 6.87H12v.75H4.25S2 7.37 2 12.92c0 5.56 1.96 5.37 1.96 5.37h1.17v-2.58s-.06-3.08 3.03-3.08h5.21s2.91.05 2.91-2.83V4.39S16.73 2 11.91 2zm-2.47 1.77a.89.89 0 1 1 0 1.78.89.89 0 0 1 0-1.78z"
      fill="#387EB8"
    />
    <path
      d="M12.09 22c5.53 0 5.16-2.39 5.16-2.39l-.01-2.48H12v-.75h7.75s2.25.25 2.25-5.3c0-5.56-1.96-5.37-1.96-5.37h-1.17v2.58s.06 3.08-3.03 3.08H10.63s-2.91-.05-2.91 2.83v5.41s-.45 2.39 4.37 2.39zm2.47-1.77a.89.89 0 1 1 0-1.78.89.89 0 0 1 0 1.78z"
      fill="#FFE052"
    />
  </svg>
);

export const WhatsAppSvg: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 2C6.48 2 2 6.48 2 12c0 1.85.51 3.58 1.39 5.07L2 22l5.09-1.34A9.93 9.93 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2Z"
      fill="#25D366"
    />
    <path
      d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.5.7-.6.8-.1.1-.2.2-.4.1-.2-.1-.9-.3-1.7-1.1-.6-.6-1-1.2-1.2-1.4-.1-.2 0-.3.1-.4l.3-.4c.1-.1.1-.2.2-.3.1-.1 0-.2 0-.3-.1-.1-.5-1.1-.6-1.5-.2-.4-.3-.3-.5-.3h-.4c-.1 0-.4.1-.6.3-.2.2-.7.7-.7 1.7s.8 2 .9 2.1c.1.1 1.5 2.3 3.6 3.2.5.2.9.3 1.2.4.5.2 1 .1 1.3.1.4-.1 1.3-.5 1.4-1 .2-.5.2-.9.1-1-.1-.1-.2-.1-.4-.2Z"
      fill="#ffffff"
    />
  </svg>
);

export const ChipIcon: React.FC<{ name: FeaturedChipName }> = ({ name }) => {
  switch (name) {
    case 'LLM':
      return <Box size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'RAG':
      return <Layers size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'Python':
      return <PythonSvg />;
    case 'SQL':
      return <Database size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'XGBoost':
      return <Layers size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'DBSCAN':
      return <Network size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'GeoAI':
      return <MapPin size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'WhatsApp':
      return <WhatsAppSvg />;
    case 'APIs':
      return <Code2 size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'Automation':
      return <Zap size={20} strokeWidth={2} color="#1a1a1a" fill="#FFB800" aria-hidden="true" />;
    case 'Scikit-learn':
      return <FlaskConical size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'TensorFlow':
      return <Cpu size={20} strokeWidth={2} color="#FF6F00" aria-hidden="true" />;
    case 'CNN':
      return <Layers size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'Computer Vision':
      return <ScanEye size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
    case 'Data Analytics':
      return <FileBarChart2 size={20} strokeWidth={2} color="#1a1a1a" aria-hidden="true" />;
  }
};
