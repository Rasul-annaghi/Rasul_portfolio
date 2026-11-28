export type SkillCategory = string;

export const ADMIN_EMAIL = 'rasulannaghi@gmail.com';

export const BLUEPRINT_LIMITS = {
  profile: {
    name: 80,
    role: 140,
    heroIntro: 420,
    aboutBio: 2000,
    location: 120,
    university: 160,
    focus: 160,
    longTermInterest: 160,
    languages: 160,
    contactHeadline: 160,
    email: 120,
    url: 300,
    photoUrl: 1000,
    cvUrl: 400,
    githubUsername: 39,
    maxFeaturedRepos: 6,
    maxRepoName: 100,
  },
  project: {
    title: 140,
    summary: 360,
    description: 3000,
    role: 120,
    year: 30,
    imageUrl: 1000,
    url: 400,
    maxTags: 10,
    maxHighlights: 8,
    maxArrayItem: 160,
  },
  certificate: {
    title: 160,
    issuer: 120,
    category: 80,
    date: 40,
    imageUrl: 1000,
    url: 400,
  },
  achievement: {
    title: 160,
    organization: 140,
    date: 40,
    result: 80,
    description: 1000,
  },
  experience: {
    role: 160,
    organization: 140,
    period: 60,
    location: 120,
    description: 1200,
    maxBullets: 8,
    maxBulletLength: 300,
  },
  skillGroup: {
    category: 80,
    maxItems: 20,
    maxItemLength: 160,
  },
  contact: {
    name: 120,
    email: 160,
    minMessage: 10,
    maxMessage: 3000,
  },
} as const;

export interface SiteProfile {
  id: string;
  name: string;
  role: string;
  heroIntro: string;
  aboutBio: string;
  location: string;
  university: string;
  focus: string;
  longTermInterest: string;
  languages: string;
  contactHeadline: string;
  photoUrl: string;
  cvUrl: string;
  email: string;
  githubUrl: string;
  githubUsername: string;
  featuredRepoNames: string[];
  linkedinUrl: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  role: string;
  year: string;
  imageUrl: string;
  tags: string[];
  highlights: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  order: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  date: string;
  imageUrl: string;
  credentialUrl: string;
  isPlaceholder: boolean;
  order: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  result: string;
  description: string;
  isPlaceholder: boolean;
  order: number;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string;
  bullets: string[];
  isPlaceholder: boolean;
  order: number;
}

export interface SkillGroupItem {
  id: string;
  category: SkillCategory;
  items: string[];
  order: number;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read';
  createdAtMs: number;
}

export interface ContactFormInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    email?: string;
    message?: string;
  };
}
