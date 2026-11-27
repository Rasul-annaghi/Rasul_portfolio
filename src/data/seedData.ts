import type {
  AchievementItem,
  CertificateItem,
  ExperienceItem,
  ProjectItem,
  SiteProfile,
  SkillGroupItem,
} from '../types/portfolio';

export const SEED_PROFILE: SiteProfile = {
  id: 'main',
  name: 'Rasul',
  role: 'Computer Engineering Student & Full-Stack Developer',
  heroIntro:
    'Backend-focused full-stack developer studying Computer Engineering at Baku Higher Oil School (BHOS), Azerbaijan. Building dependable web applications with a long-term focus on AI engineering and entrepreneurship.',
  aboutBio:
    'I am a Computer Engineering student at Baku Higher Oil School (BHOS) in Azerbaijan, focused on building complete, structured web applications from database schema to user interface.\n\nMy core strength sits on the backend—designing authentication flows, PostgreSQL data models, storage pipelines, and serverless edge functions—paired with clean, responsive React frontends. Over the long term, I am working toward AI engineering and entrepreneurship.',
  location: 'Baku, Azerbaijan',
  university: 'Baku Higher Oil School (BHOS)',
  focus: 'Full-Stack, Backend-Focused',
  longTermInterest: 'AI Engineering & Entrepreneurship',
  email: 'rasulannaghi@gmail.com',
  githubUrl: 'https://github.com/Rasul-annaghi',
  githubUsername: 'Rasul-annaghi',
  featuredRepoNames: [],
  linkedinUrl: '',
};

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'car-garage-manager',
    title: 'Car Garage Manager',
    summary:
      'Full-stack vehicle management platform featuring authentication, search and filtering, analytics dashboards, maintenance schedules with email reminders, and an interactive 3D Porsche showroom.',
    description:
      'Car Garage Manager is a full-stack application designed to organize personal vehicle fleets, track maintenance histories, and inspect cars in an interactive 3D environment.\n\nThe backend handles user authentication, structured PostgreSQL vehicle and maintenance records, storage, and scheduled email reminder edge functions. On the frontend, users can search and filter their garage, review service costs and intervals on a Recharts dashboard, and explore a 3D Porsche showroom built with React Three Fiber.',
    role: 'Full-Stack Developer',
    year: '2026',
    imageUrl: '/src/assets/images/project_car_garage_1795779762574.jpg',
    tags: [
      'React',
      'Supabase',
      'PostgreSQL',
      'Recharts',
      'React Three Fiber',
      'Edge Functions',
    ],
    highlights: [
      'End-to-end authentication, relational PostgreSQL schema, and storage backed by Supabase',
      'Fast multi-criteria search and filtering across garage inventory and service records',
      'Interactive analytics dashboard built with Recharts for maintenance tracking',
      'Automated email reminder workflow for upcoming maintenance milestones',
      'Interactive 3D Porsche showroom rendered with React Three Fiber',
    ],
    liveUrl: '',
    githubUrl: '',
    order: 0,
  },
  {
    id: 'spherex-sky-explorer',
    title: 'SPHEREx Sky Explorer',
    summary:
      'Built for the NASA Space Apps 2026 hackathon as part of a five-person team, where I architected and implemented the frontend interface.',
    description:
      'SPHEREx Sky Explorer was developed during the NASA Space Apps 2026 hackathon by a five-person multidisciplinary team.\n\nI led the frontend engineering—translating astronomical survey concepts and team data outputs into a clear, responsive web interface built with React, Vite, and Tailwind CSS so users could smoothly browse and inspect sky exploration views during judging and demos.',
    role: 'Frontend Developer (5-Person Team)',
    year: '2026',
    imageUrl: '/src/assets/images/project_spherex_sky_1795779764082.jpg',
    tags: ['React', 'Vite', 'Tailwind CSS', 'NASA Space Apps 2026'],
    highlights: [
      'Collaborated within a 5-person team under hackathon time constraints for NASA Space Apps 2026',
      'Owned the full frontend implementation, component architecture, and responsive layout',
      'Integrated team data views into a clear, fast-loading interface',
    ],
    liveUrl: '',
    githubUrl: '',
    order: 1,
  },
  {
    id: 'personal-portfolio',
    title: 'Personal Portfolio',
    summary:
      'A calm, typography-led personal portfolio backed by a live database and an authenticated admin edit mode—zero hardcoded content.',
    description:
      'Designed as an enduring home for my engineering work, this portfolio separates presentation from data completely. Every section—from hero copy and biography to projects, certificates, timelines, and skill groups—is stored in a live database with a clean repository layer ready to migrate across providers.\n\nSigning in with the authorized administrator account unlocks inline editing, creation, deletion, ordering controls, image uploads, and a private contact inbox without exposing any admin chrome to visitors.',
    role: 'Design & Full-Stack Engineering',
    year: '2026',
    imageUrl: '/src/assets/images/project_portfolio_editorial_1795779764204.jpg',
    tags: ['React', 'Vite', 'Tailwind CSS', 'Firebase', 'TypeScript'],
    highlights: [
      'Database-driven content architecture with swappable repository layer',
      'Google authentication restricted strictly to a single verified administrator email',
      'Full add, edit, delete, reorder, and image upload controls in admin mode',
      'Validated visitor contact form with isolated private inbox storage',
    ],
    liveUrl: '',
    githubUrl: '',
    order: 2,
  },
];

export const SEED_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-placeholder-1',
    title: 'Placeholder Certificate 01 — Replace via Admin',
    issuer: 'Placeholder Issuer A',
    category: 'Backend',
    date: 'Placeholder Date',
    imageUrl: '/src/assets/images/cert_placeholder_card_1795779764271.jpg',
    credentialUrl: '',
    isPlaceholder: true,
    order: 0,
  },
  {
    id: 'cert-placeholder-2',
    title: 'Placeholder Certificate 02 — Replace via Admin',
    issuer: 'Placeholder Issuer B',
    category: 'Frontend',
    date: 'Placeholder Date',
    imageUrl: '/src/assets/images/cert_placeholder_card_1795779764271.jpg',
    credentialUrl: '',
    isPlaceholder: true,
    order: 1,
  },
  {
    id: 'cert-placeholder-3',
    title: 'Placeholder Certificate 03 — Replace via Admin',
    issuer: 'Placeholder Issuer C',
    category: 'Cloud & Systems',
    date: 'Placeholder Date',
    imageUrl: '/src/assets/images/cert_placeholder_card_1795779764271.jpg',
    credentialUrl: '',
    isPlaceholder: true,
    order: 2,
  },
];

export const SEED_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-placeholder-1',
    title: 'Placeholder Achievement or Hackathon 01',
    organization: 'Placeholder Organization — Replace via Admin',
    date: 'Placeholder Date',
    description:
      'Placeholder entry. Sign in as admin to replace this with a real hackathon, competition result, or academic milestone.',
    isPlaceholder: true,
    order: 0,
  },
  {
    id: 'ach-placeholder-2',
    title: 'Placeholder Achievement or Hackathon 02',
    organization: 'Placeholder Organization — Replace via Admin',
    date: 'Placeholder Date',
    description:
      'Placeholder entry. Sign in as admin to edit details, update dates, reorder items, or add new entries.',
    isPlaceholder: true,
    order: 1,
  },
  {
    id: 'ach-placeholder-3',
    title: 'Placeholder Achievement or Hackathon 03',
    organization: 'Placeholder Organization — Replace via Admin',
    date: 'Placeholder Date',
    description:
      'Placeholder entry. Replace through the admin panel with verified awards or community contributions.',
    isPlaceholder: true,
    order: 2,
  },
];

export const SEED_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-placeholder-1',
    role: 'Placeholder Role or Internship 01',
    organization: 'Placeholder Organization — Replace via Admin',
    period: 'Placeholder Dates',
    location: 'Placeholder Location',
    description:
      'Placeholder entry. Sign in with your admin account to replace this with a real internship, engineering role, or university lab experience.',
    isPlaceholder: true,
    order: 0,
  },
  {
    id: 'exp-placeholder-2',
    role: 'Placeholder Role or Internship 02',
    organization: 'Placeholder Organization — Replace via Admin',
    period: 'Placeholder Dates',
    location: 'Placeholder Location',
    description:
      'Placeholder entry. Replace through the admin panel with your responsibilities, systems built, and key outcomes.',
    isPlaceholder: true,
    order: 1,
  },
  {
    id: 'exp-placeholder-3',
    role: 'Placeholder Role or Internship 03',
    organization: 'Placeholder Organization — Replace via Admin',
    period: 'Placeholder Dates',
    location: 'Placeholder Location',
    description:
      'Placeholder entry. You can edit, reorder, or delete this entry directly once signed in as admin.',
    isPlaceholder: true,
    order: 2,
  },
];

export const SEED_SKILL_GROUPS: SkillGroupItem[] = [
  {
    id: 'skills-backend',
    category: 'Backend',
    items: [
      'PostgreSQL',
      'Supabase Auth',
      'Supabase Storage',
      'Supabase Edge Functions',
    ],
    order: 0,
  },
  {
    id: 'skills-frontend',
    category: 'Frontend',
    items: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Framer Motion',
      'React Three Fiber',
      'Recharts',
    ],
    order: 1,
  },
  {
    id: 'skills-tools',
    category: 'Tools',
    items: ['Cloudflare Pages', 'Supabase', 'Git & GitHub'],
    order: 2,
  },
  {
    id: 'skills-ai',
    category: 'AI',
    items: ['AI Engineering (Long-Term Focus)'],
    order: 3,
  },
];
