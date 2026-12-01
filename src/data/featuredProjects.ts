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
    tab: 'AI × DATABASE',
    tabColor: '#FFE55C',
    tintA: '#FDE6EC',
    tintB: '#FBD9E4',
    title: 'Conversational Database AI (SynoHub)',
    desc: 'Natural language interface to query, analyze, and visualize business data using LLMs and RAG.',
    chips: ['LLM', 'RAG', 'Python', 'SQL'],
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
    desc: 'Location and vehicle intelligence from 6.7M+ GPS records with movement and presence prediction.',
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
    desc: 'Business automation on WhatsApp for enquiries, quotations, and workflow operations.',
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
    desc: 'A machine learning model to predict house prices using real-world housing data.',
    chips: ['Python', 'Scikit-learn', 'XGBoost'],
    visual: 'price-chart',
    hasDivider: true,
    sparkColor: '#1a1a1a',
    href: '#',
    image: findProjectImage('house-price-prediction'),
  },
  {
    id: 'tomato-disease-detection',
    tab: 'COMPUTER VISION',
    tabColor: '#C8EFB4',
    tintA: '#E3F5DC',
    tintB: '#D4EFCB',
    title: 'Tomato Disease Detection',
    desc: 'Computer vision model to identify and classify tomato leaf diseases from images.',
    chips: ['TensorFlow', 'CNN', 'Computer Vision'],
    visual: 'tomato-detect',
    hasDivider: true,
    sparkColor: '#1a1a1a',
    href: '#',
    image: findProjectImage('tomato-disease-detection'),
  },
  {
    id: 'employee-attrition-prediction',
    tab: 'HR × ANALYTICS',
    tabColor: '#FBCFDC',
    tintA: '#FDE7EE',
    tintB: '#FAD9E5',
    title: 'Employee Attrition Prediction',
    desc: 'ML model to predict employee attrition and identify key factors driving turnover.',
    chips: ['Python', 'XGBoost', 'Data Analytics'],
    visual: 'attrition-laptop',
    hasDivider: false,
    sparkColor: '#1a1a1a',
    href: '#',
    image: findProjectImage('employee-attrition-prediction'),
  },
];
