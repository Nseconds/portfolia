export type FeaturedVisualKind =
  | 'synohub-laptop'
  | 'fleet-laptop'
  | 'whatsapp-phone'
  | 'price-chart'
  | 'tomato-detect'
  | 'attrition-laptop';

export type FeaturedChipName =
  | 'LLM'
  | 'RAG'
  | 'Python'
  | 'SQL'
  | 'XGBoost'
  | 'DBSCAN'
  | 'GeoAI'
  | 'WhatsApp'
  | 'APIs'
  | 'Automation'
  | 'Scikit-learn'
  | 'TensorFlow'
  | 'CNN'
  | 'Computer Vision'
  | 'Data Analytics';

export interface FeaturedProject {
  id: string;
  tab: string;
  tabColor: string;
  tintA: string;
  tintB: string;
  title: string;
  desc: string;
  chips: FeaturedChipName[];
  visual: FeaturedVisualKind;
  hasDivider?: boolean;
  sparkColor: string;
  href: string;
  image?: string;
}

const projectImages = import.meta.glob('../assets/projects/*.png', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function findProjectImage(id: string): string | undefined {
  const match = Object.entries(projectImages).find(([path]) =>
    path.endsWith(`/${id}.png`)
  );
  return match?.[1];
}

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'synohub',
    tab: 'LLM × OPERATIONS',
    tabColor: '#FFE55C',
    tintA: '#FDE6EC',
    tintB: '#FBD9E4',
    title: 'SynoHub: Messages → Service Tickets',
    desc: 'Local LLM (Qwen2.5-3B on Ollama) reads unstructured service requests, extracts structured JSON, matches the right customer with fuzzy entity resolution and logs the ticket. Built at Synosys for a Dubai fleet business.',
    chips: ['LLM', 'Python', 'SQL', 'APIs'],
    visual: 'synohub-laptop',
    hasDivider: false,
    sparkColor: '#FF2E7E',
    href: '#',
    image: findProjectImage('synohub'),
  },
  {
    id: 'fleet-intelligence',
    tab: 'FLEET × ANALYTICS',
    tabColor: '#D4E6FA',
    tintA: '#E4EEFB',
    tintB: '#D6E6F8',
    title: 'Fleet Intelligence',
    desc: 'Python/MySQL ETL over 6.7M+ GPS records from 360+ vehicles, DBSCAN stopping hubs, 11 geospatial maps and prototype XGBoost/LightGBM presence models (Top-1/Top-5 evaluation).',
    chips: ['Python', 'XGBoost', 'DBSCAN', 'GeoAI'],
    visual: 'fleet-laptop',
    hasDivider: true,
    sparkColor: '#1a1a1a',
    href: '#',
    image: findProjectImage('fleet-intelligence'),
  },
  {
    id: 'whatsapp-automation',
    tab: 'AUTOMATION × BUSINESS',
    tabColor: '#FBC8DA',
    tintA: '#FFF4D6',
    tintB: '#FFEFC2',
    title: 'AI-Powered WhatsApp Automation',
    desc: 'Turns WhatsApp conversations into validated business actions: intent understanding, information extraction, automated replies and quotation documents from DOCX templates.',
    chips: ['WhatsApp', 'APIs', 'Python', 'Automation'],
    visual: 'whatsapp-phone',
    hasDivider: false,
    sparkColor: '#1a1a1a',
    href: '#',
    image: findProjectImage('whatsapp-automation'),
  },
  {
    id: 'house-price-prediction',
    tab: 'ML × PREDICTION',
    tabColor: '#E2D7F8',
    tintA: '#EEE7FB',
    tintB: '#E3D8F7',
    title: 'House Price Prediction',
    desc: 'Learning project: regression model on Bengaluru housing data, served with Flask.',
    chips: ['Python', 'Scikit-learn'],
    visual: 'price-chart',
    hasDivider: true,
    sparkColor: '#1a1a1a',
    href: 'https://github.com/Nseconds/Bengaluru-house-prices-',
    image: findProjectImage('house-price-prediction'),
  },
  {
    id: 'tomato-disease-detection',
    tab: 'COMPUTER VISION',
    tabColor: '#C8EFB4',
    tintA: '#E3F5DC',
    tintB: '#D4EFCB',
    title: 'Tomato Disease Detection',
    desc: 'Fine-tuned MobileNetV2 on 11 tomato-leaf disease classes, with OpenCV preprocessing and a Flask web app.',
    chips: ['TensorFlow', 'CNN', 'Computer Vision'],
    visual: 'tomato-detect',
    hasDivider: true,
    sparkColor: '#1a1a1a',
    href: 'https://github.com/Nseconds/Tomato-Leaf-Disease-Detection-',
    image: findProjectImage('tomato-disease-detection'),
  },
  {
    id: 'employee-attrition-prediction',
    tab: 'HR × ANALYTICS',
    tabColor: '#FBCFDC',
    tintA: '#FDE7EE',
    tintB: '#FAD9E5',
    title: 'Employee Attrition Prediction',
    desc: 'Random Forest attrition model inside an interactive Streamlit dashboard.',
    chips: ['Python', 'Scikit-learn', 'Data Analytics'],
    visual: 'attrition-laptop',
    hasDivider: false,
    sparkColor: '#1a1a1a',
    href: 'https://github.com/Nseconds/employee_attrition_analysis',
    image: findProjectImage('employee-attrition-prediction'),
  },
];
