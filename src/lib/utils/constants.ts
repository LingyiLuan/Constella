// ===========================================
// Application Constants
// ===========================================

import type { UserClass, SignalStatus, ArtifactStatus } from '@/types';

// -------------------------------------------
// User Classes
// -------------------------------------------

export const USER_CLASSES: { value: UserClass; label: string; description: string }[] = [
  {
    value: 'Backend Architect',
    label: 'Backend Architect',
    description: 'APIs, databases, system design, cloud infrastructure',
  },
  {
    value: 'Frontend Engineer',
    label: 'Frontend Engineer',
    description: 'UI development, React, Vue, web applications',
  },
  {
    value: 'AI Researcher',
    label: 'AI Researcher',
    description: 'Machine learning, deep learning, neural networks',
  },
  {
    value: 'Data Scientist',
    label: 'Data Scientist',
    description: 'Data analysis, ML models, statistics, visualization',
  },
  {
    value: 'DevOps Engineer',
    label: 'DevOps Engineer',
    description: 'CI/CD, infrastructure, Kubernetes, automation',
  },
  {
    value: 'Mobile Developer',
    label: 'Mobile Developer',
    description: 'iOS, Android, React Native, Flutter',
  },
  {
    value: 'Indie Hacker',
    label: 'Indie Hacker',
    description: 'Building solo products, startups, side projects',
  },
  {
    value: 'Product Designer',
    label: 'Product Designer',
    description: 'UX/UI design, user research, prototyping',
  },
  {
    value: 'Engineering Manager',
    label: 'Engineering Manager',
    description: 'Technical leadership, team management',
  },
  {
    value: 'Student',
    label: 'Student',
    description: 'Currently learning, bootcamp, university',
  },
];

// -------------------------------------------
// Signal Statuses
// -------------------------------------------

export const SIGNAL_STATUSES: {
  value: SignalStatus;
  label: string;
  description: string;
  color: string;
  emoji: string;
}[] = [
  {
    value: 'OPEN_PROTOCOL',
    label: 'Open Protocol',
    description: 'Open to connecting, coffee chats, making new friends',
    color: '#22C55E',
    emoji: '🟢',
  },
  {
    value: 'BETA_MODE',
    label: 'Beta Mode',
    description: 'Learning new tech, transitioning, seeking advice',
    color: '#EAB308',
    emoji: '🟡',
  },
  {
    value: 'UPLINK',
    label: 'Uplink',
    description: 'Senior developer, willing to provide mentorship',
    color: '#A855F7',
    emoji: '🟣',
  },
];

// -------------------------------------------
// Artifact Statuses
// -------------------------------------------

export const ARTIFACT_STATUSES: {
  value: ArtifactStatus;
  label: string;
  emoji: string;
}[] = [
  { value: 'LIVE', label: 'Live', emoji: '🚀' },
  { value: 'BUILDING', label: 'Building', emoji: '🛠️' },
  { value: 'CONCEPT', label: 'Concept', emoji: '💡' },
];

// -------------------------------------------
// Tech Stack Options
// -------------------------------------------

export const TECH_STACK_OPTIONS: { value: string; category: string }[] = [
  // Languages
  { value: 'JavaScript', category: 'Languages' },
  { value: 'TypeScript', category: 'Languages' },
  { value: 'Python', category: 'Languages' },
  { value: 'Go', category: 'Languages' },
  { value: 'Rust', category: 'Languages' },
  { value: 'Java', category: 'Languages' },
  { value: 'C++', category: 'Languages' },
  { value: 'Swift', category: 'Languages' },
  { value: 'Kotlin', category: 'Languages' },
  { value: 'Ruby', category: 'Languages' },
  { value: 'PHP', category: 'Languages' },

  // Frontend
  { value: 'React', category: 'Frontend' },
  { value: 'Vue', category: 'Frontend' },
  { value: 'Angular', category: 'Frontend' },
  { value: 'Svelte', category: 'Frontend' },
  { value: 'Next.js', category: 'Frontend' },
  { value: 'Tailwind CSS', category: 'Frontend' },

  // Backend
  { value: 'Node.js', category: 'Backend' },
  { value: 'Django', category: 'Backend' },
  { value: 'FastAPI', category: 'Backend' },
  { value: 'Express', category: 'Backend' },
  { value: 'Spring', category: 'Backend' },
  { value: 'Rails', category: 'Backend' },
  { value: 'GraphQL', category: 'Backend' },

  // AI/ML
  { value: 'TensorFlow', category: 'AI/ML' },
  { value: 'PyTorch', category: 'AI/ML' },
  { value: 'OpenAI', category: 'AI/ML' },
  { value: 'LangChain', category: 'AI/ML' },
  { value: 'Hugging Face', category: 'AI/ML' },
  { value: 'scikit-learn', category: 'AI/ML' },

  // Data
  { value: 'PostgreSQL', category: 'Data' },
  { value: 'MongoDB', category: 'Data' },
  { value: 'Redis', category: 'Data' },
  { value: 'Elasticsearch', category: 'Data' },
  { value: 'Supabase', category: 'Data' },
  { value: 'Firebase', category: 'Data' },

  // Cloud/DevOps
  { value: 'AWS', category: 'Cloud' },
  { value: 'GCP', category: 'Cloud' },
  { value: 'Azure', category: 'Cloud' },
  { value: 'Docker', category: 'DevOps' },
  { value: 'Kubernetes', category: 'DevOps' },
  { value: 'Terraform', category: 'DevOps' },
  { value: 'Vercel', category: 'Cloud' },

  // Mobile
  { value: 'React Native', category: 'Mobile' },
  { value: 'Flutter', category: 'Mobile' },
  { value: 'iOS', category: 'Mobile' },
  { value: 'Android', category: 'Mobile' },
];

// -------------------------------------------
// Color Mappings
// -------------------------------------------

// Map tech categories to node colors on globe
export const TECH_CATEGORY_COLORS: Record<string, string> = {
  backend: '#00D9FF',    // Cyan
  ai: '#A855F7',         // Purple/Magenta
  frontend: '#F59E0B',   // Amber
  leadership: '#E2E8F0', // Silver
  default: '#6366F1',    // Indigo
};

// Map user class to primary color
export function getClassColor(userClass: UserClass): string {
  const mapping: Record<UserClass, string> = {
    'Backend Architect': '#00D9FF',
    'Frontend Engineer': '#F59E0B',
    'AI Researcher': '#A855F7',
    'Data Scientist': '#A855F7',
    'DevOps Engineer': '#00D9FF',
    'Mobile Developer': '#F59E0B',
    'Indie Hacker': '#22C55E',
    'Product Designer': '#F59E0B',
    'Engineering Manager': '#E2E8F0',
    'Student': '#6366F1',
  };
  return mapping[userClass] || '#6366F1';
}

// Map signal status to color
export function getSignalColor(signal: SignalStatus): string {
  const mapping: Record<SignalStatus, string> = {
    OPEN_PROTOCOL: '#22C55E',
    BETA_MODE: '#EAB308',
    UPLINK: '#A855F7',
  };
  return mapping[signal];
}
