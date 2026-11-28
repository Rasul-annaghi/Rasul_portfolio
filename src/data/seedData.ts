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
  name: 'Rasul Annaghi',
  role: 'Full-Stack Developer · Computer Engineering Student',
  heroIntro:
    'I build and ship full-stack web applications, with a strong interest in backend systems.',
  aboutBio:
    'I’m a Computer Engineering student at Baku Higher Oil School who builds full-stack web applications, with a strong interest in backend systems. I work with React, Node.js, TypeScript and Supabase, and I like taking a project from database design all the way to a deployed product.\n\nOutside of class I take part in hackathons, where I get to build fast, work in a team and solve real problems under pressure. In 2026 I placed 5th at the NASA Space Apps Challenge and 3rd at the GDG Baku & Holberton hackathon, and I completed an internship at Globtel Solutions, working with IoT fleet management systems.\n\nMy goal is to keep building real products and grow into a strong backend and AI engineer.',
  location: 'Baku, Azerbaijan',
  university: 'B.Sc. Computer Engineering, Baku Higher Oil School',
  focus: 'Full-stack web, backend systems',
  longTermInterest: 'Backend & AI Engineering',
  languages: 'Azerbaijani, English, Turkish',
  contactHeadline: 'Let’s build something together.',
  photoUrl: '/images/rasul-portrait.webp',
  cvUrl: '/Rasul_Annaghi_CV_public.pdf',
  email: 'rasulannaghi@gmail.com',
  githubUrl: 'https://github.com/Rasul-annaghi',
  githubUsername: 'Rasul-annaghi',
  featuredRepoNames: [],
  linkedinUrl: 'https://www.linkedin.com/in/rasul-annaghi',
};

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'car-garage-manager',
    title: 'Car Garage Manager',
    summary:
      'A full-stack web app for managing a car collection, with authentication, search, filtering and a statistics dashboard. Data is secured with Supabase Auth and PostgreSQL row-level security, with maintenance tracking and email reminders sent through Edge Functions. Deployed on Cloudflare Pages with automated CI/CD from GitHub.',
    description:
      'A full-stack web app for managing a car collection, with authentication, search, filtering and a statistics dashboard. Data is secured with Supabase Auth and PostgreSQL row-level security, with maintenance tracking and email reminders sent through Edge Functions. Deployed on Cloudflare Pages with automated CI/CD from GitHub.',
    role: 'Full-Stack Developer',
    year: '2026',
    // TODO: Replace placeholder image with real Car Garage Manager screenshot.
    imageUrl: '/src/assets/images/project_car_garage_1795779762574.jpg',
    tags: [
      'React',
      'Vite',
      'Tailwind CSS',
      'Supabase',
      'PostgreSQL',
      'Edge Functions',
      'Cloudflare Pages',
    ],
    highlights: [
      'Full-stack car collection management with authentication, search, filtering, and a statistics dashboard',
      'Data secured with Supabase Auth and PostgreSQL row-level security',
      'Maintenance tracking and email reminders sent through Edge Functions',
      'Deployed on Cloudflare Pages with automated CI/CD from GitHub',
    ],
    liveUrl: 'https://car-garage-d85.pages.dev',
    githubUrl: 'https://github.com/Rasul-annaghi/car-garage',
    featured: true,
    order: 0,
  },
  {
    id: 'spherex-sky-explorer',
    title: 'SPHEREx Sky Explorer',
    summary:
      'A web app for exploring SPHEREx space survey data, built in a team of five during the 36-hour NASA Space Apps Challenge 2026, where the team placed 5th. I built the frontend, including the homepage and its interface, and contributed to the business plan.',
    description:
      'A web app for exploring SPHEREx space survey data, built in a team of five during the 36-hour NASA Space Apps Challenge 2026, where the team placed 5th. I built the frontend, including the homepage and its interface, and contributed to the business plan.',
    role: 'Frontend Developer (Team of 5)',
    year: '2026',
    imageUrl: '/images/spherex-sky-explorer.webp',
    tags: ['Frontend', 'Hackathon', 'NASA Space Apps'],
    highlights: [
      'Built in a team of five during the 36-hour NASA Space Apps Challenge 2026 (5th Place)',
      'Built the frontend, including the homepage and its interface',
      'Contributed to the team’s business plan',
    ],
    // TODO: Add live demo and repository URLs when public.
    liveUrl: '',
    githubUrl: '',
    featured: false,
    order: 1,
  },
  {
    id: 'cyber-gap-analysis',
    title: 'Cyber GAP Analysis Platform & Community Building Tool',
    summary:
      'A full-stack web platform for community GAP analysis, built at the GDG Baku & Holberton hackathon, where the team placed 3rd. I worked on both the frontend interfaces and the backend logic.',
    description:
      'A full-stack web platform for community GAP analysis, built at the GDG Baku & Holberton hackathon, where the team placed 3rd. I worked on both the frontend interfaces and the backend logic.',
    role: 'Full-Stack Developer',
    year: '2026',
    imageUrl: '/images/cyber-gap-hackathon.webp',
    tags: ['React', 'Node.js', 'Full-stack', 'Hackathon'],
    highlights: [
      'Placed 3rd at the GDG Baku & Holberton hackathon',
      'Worked on both the frontend interfaces and the backend logic with React and Node.js',
    ],
    // TODO: Add live demo and repository URLs when public.
    liveUrl: '',
    githubUrl: '',
    featured: false,
    order: 2,
  },
];

export const SEED_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'exp-globtel-solutions',
    role: 'Intern',
    organization: 'Globtel Solutions',
    period: 'Jun 2026',
    location: 'Baku, Azerbaijan',
    description: '',
    bullets: [
      'Worked with GPS vehicle tracking systems and learned how fleet platforms handle fuel monitoring, driver behavior analysis and logistics optimization.',
      'Researched and presented an IoT fleet management solution to the team, and wrote the final internship report.',
    ],
    isPlaceholder: false,
    order: 0,
  },
];

export const SEED_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-nasa-space-apps-2026',
    title: 'NASA Space Apps Challenge 2026',
    organization: 'NASA Space Apps Challenge',
    date: '2026',
    result: '5th Place',
    description:
      'Team of five, 36-hour hackathon. Built the frontend of SPHEREx Sky Explorer and contributed to the team’s business plan.',
    isPlaceholder: false,
    order: 0,
  },
  {
    id: 'ach-gdg-holberton-2026',
    title: 'Cyber GAP Analysis Platform & Community Building Tool',
    organization: 'GDG Baku & Holberton School',
    date: '2026',
    result: '3rd Place',
    description:
      'Built a full-stack community GAP analysis platform with React and Node.js, covering both frontend and backend.',
    isPlaceholder: false,
    order: 1,
  },
];

export const SEED_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-tech-support-fundamentals',
    title: 'Technical Support Fundamentals',
    issuer: 'Google · Coursera',
    category: 'IT & Networking',
    date: 'Jan 2021',
    // TODO: Add certificate image and credential verification URL via Admin.
    imageUrl: '',
    credentialUrl: '',
    isPlaceholder: false,
    order: 0,
  },
  {
    id: 'cert-bits-bytes-networking',
    title: 'The Bits and Bytes of Computer Networking',
    issuer: 'Google · Coursera',
    category: 'IT & Networking',
    date: 'Mar 2021',
    // TODO: Add certificate image and credential verification URL via Admin.
    imageUrl: '',
    credentialUrl: '',
    isPlaceholder: false,
    order: 1,
  },
];

export const SEED_SKILL_GROUPS: SkillGroupItem[] = [
  {
    id: 'skills-languages',
    category: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'SQL', 'C', 'C++', 'C#'],
    order: 0,
  },
  {
    id: 'skills-frontend',
    category: 'Frontend',
    items: ['React', 'Vite', 'Tailwind CSS', 'HTML', 'CSS'],
    order: 1,
  },
  {
    id: 'skills-backend-data',
    category: 'Backend & Data',
    items: ['Node.js', 'Django', 'Supabase', 'PostgreSQL'],
    order: 2,
  },
  {
    id: 'skills-tools',
    category: 'Tools',
    items: ['Git & GitHub', 'Cursor', 'Cloudflare Pages', 'Selenium', 'BeautifulSoup'],
    order: 3,
  },
];
