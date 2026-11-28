import {
  ADMIN_EMAIL,
  BLUEPRINT_LIMITS,
  type AchievementItem,
  type CertificateItem,
  type ContactFormInput,
  type ContactValidationResult,
  type ExperienceItem,
  type ProjectItem,
  type SiteProfile,
  type SkillGroupItem,
} from '../types/portfolio';

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const VALID_DOC_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const RELATIVE_OR_HTTPS_PATTERN = /^(\/[^/].*|https:\/\/.+)$/;

export function isAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  if (!email || emailVerified !== true) {
    return false;
  }
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function isValidDocumentId(id: string): boolean {
  return VALID_DOC_ID_PATTERN.test(id);
}

export function generateDocumentId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'item';
  const rand = Math.random().toString(36).slice(2, 10);
  return `${cleanPrefix}-${Date.now().toString(36)}-${rand}`;
}

export function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidRelativeOrHttpsUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return RELATIVE_OR_HTTPS_PATTERN.test(trimmed);
}

export function sanitizeRelativeOrHttpsUrl(url: string, maxLen: number): string {
  const trimmed = clampString(url ?? '', maxLen);
  if (!trimmed) return '';
  return RELATIVE_OR_HTTPS_PATTERN.test(trimmed) ? trimmed : '';
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampStringList(
  values: string[],
  maxItems: number,
  maxItemLen: number
): string[] {
  return values
    .map((v) => v.trim().slice(0, maxItemLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length > BLUEPRINT_LIMITS.contact.name) {
    errors.name = `Name must be ${BLUEPRINT_LIMITS.contact.name} characters or fewer.`;
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email) || email.length > BLUEPRINT_LIMITS.contact.email) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Please write a short message.';
  } else if (message.length < BLUEPRINT_LIMITS.contact.minMessage) {
    errors.message = `Message should be at least ${BLUEPRINT_LIMITS.contact.minMessage} characters.`;
  } else if (message.length > BLUEPRINT_LIMITS.contact.maxMessage) {
    errors.message = `Message must be ${BLUEPRINT_LIMITS.contact.maxMessage} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface CertificateFilterOption {
  label: string;
  type: 'all' | 'category' | 'issuer';
  value: string;
}

export function getCertificateFilterOptions(
  certificates: CertificateItem[]
): CertificateFilterOption[] {
  const options: CertificateFilterOption[] = [
    { label: 'All', type: 'all', value: 'all' },
  ];

  const seenCategories = new Set<string>();
  const seenIssuers = new Set<string>();

  for (const cert of certificates) {
    const category = cert.category.trim();
    if (category && !seenCategories.has(category.toLowerCase())) {
      seenCategories.add(category.toLowerCase());
      options.push({
        label: category,
        type: 'category',
        value: `category:${category}`,
      });
    }
  }

  for (const cert of certificates) {
    const issuer = cert.issuer.trim();
    if (
      issuer &&
      !seenIssuers.has(issuer.toLowerCase()) &&
      !seenCategories.has(issuer.toLowerCase())
    ) {
      seenIssuers.add(issuer.toLowerCase());
      options.push({
        label: issuer,
        type: 'issuer',
        value: `issuer:${issuer}`,
      });
    }
  }

  return options;
}

export function filterCertificates(
  certificates: CertificateItem[],
  filterValue: string
): CertificateItem[] {
  if (!filterValue || filterValue === 'all') {
    return certificates;
  }
  if (filterValue.startsWith('category:')) {
    const target = filterValue.slice('category:'.length).toLowerCase();
    return certificates.filter((c) => c.category.trim().toLowerCase() === target);
  }
  if (filterValue.startsWith('issuer:')) {
    const target = filterValue.slice('issuer:'.length).toLowerCase();
    return certificates.filter((c) => c.issuer.trim().toLowerCase() === target);
  }
  const normalized = filterValue.trim().toLowerCase();
  return certificates.filter(
    (c) =>
      c.category.trim().toLowerCase() === normalized ||
      c.issuer.trim().toLowerCase() === normalized
  );
}

export function reorderItems<T extends { id: string; order: number }>(
  items: T[],
  index: number,
  direction: 'up' | 'down'
): T[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= items.length || targetIndex < 0 || targetIndex >= items.length) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next.map((item, idx) => ({
    ...item,
    order: idx,
  }));
}

export function sanitizeGitHubUsername(raw: string): string {
  const trimmed = raw
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^@+/, '')
    .split('/')[0] ?? '';
  return trimmed.replace(/[^a-zA-Z0-9-]/g, '').slice(0, BLUEPRINT_LIMITS.profile.githubUsername);
}

export function sanitizeFeaturedRepoNames(values: string[]): string[] {
  return values
    .map((v) =>
      v
        .trim()
        .replace(/^https?:\/\/(www\.)?github\.com\/[^/]+\//i, '')
        .split('/')[0]
        ?.replace(/[^a-zA-Z0-9._-]/g, '')
        .slice(0, BLUEPRINT_LIMITS.profile.maxRepoName) ?? ''
    )
    .filter((v) => v.length > 0)
    .slice(0, BLUEPRINT_LIMITS.profile.maxFeaturedRepos);
}

export function getInitials(name: string): string {
  const words = name
    .replace(/[·•|/\\–—-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'RA';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function sanitizeProfilePayload(profile: Omit<SiteProfile, 'id'>): Omit<SiteProfile, 'id'> {
  return {
    name: clampString(profile.name, BLUEPRINT_LIMITS.profile.name),
    role: clampString(profile.role, BLUEPRINT_LIMITS.profile.role),
    heroIntro: clampString(profile.heroIntro, BLUEPRINT_LIMITS.profile.heroIntro),
    aboutBio: clampString(profile.aboutBio, BLUEPRINT_LIMITS.profile.aboutBio),
    location: clampString(profile.location, BLUEPRINT_LIMITS.profile.location),
    university: clampString(profile.university, BLUEPRINT_LIMITS.profile.university),
    focus: clampString(profile.focus, BLUEPRINT_LIMITS.profile.focus),
    longTermInterest: clampString(
      profile.longTermInterest,
      BLUEPRINT_LIMITS.profile.longTermInterest
    ),
    languages: clampString(profile.languages ?? '', BLUEPRINT_LIMITS.profile.languages),
    contactHeadline: clampString(
      profile.contactHeadline ?? '',
      BLUEPRINT_LIMITS.profile.contactHeadline
    ),
    photoUrl: sanitizeRelativeOrHttpsUrl(profile.photoUrl ?? '', BLUEPRINT_LIMITS.profile.photoUrl),
    cvUrl: sanitizeRelativeOrHttpsUrl(profile.cvUrl ?? '', BLUEPRINT_LIMITS.profile.cvUrl),
    email: clampString(profile.email, BLUEPRINT_LIMITS.profile.email),
    githubUrl: clampString(profile.githubUrl, BLUEPRINT_LIMITS.profile.url),
    githubUsername: sanitizeGitHubUsername(profile.githubUsername ?? ''),
    featuredRepoNames: sanitizeFeaturedRepoNames(profile.featuredRepoNames ?? []),
    linkedinUrl: clampString(profile.linkedinUrl, BLUEPRINT_LIMITS.profile.url),
  };
}

export function sanitizeProjectPayload(
  project: Omit<ProjectItem, 'id'>
): Omit<ProjectItem, 'id'> {
  return {
    title: clampString(project.title, BLUEPRINT_LIMITS.project.title),
    summary: clampString(project.summary, BLUEPRINT_LIMITS.project.summary),
    description: clampString(project.description, BLUEPRINT_LIMITS.project.description),
    role: clampString(project.role, BLUEPRINT_LIMITS.project.role),
    year: clampString(project.year, BLUEPRINT_LIMITS.project.year),
    imageUrl: clampString(project.imageUrl, BLUEPRINT_LIMITS.project.imageUrl),
    tags: clampStringList(
      project.tags,
      BLUEPRINT_LIMITS.project.maxTags,
      BLUEPRINT_LIMITS.project.maxArrayItem
    ),
    highlights: clampStringList(
      project.highlights,
      BLUEPRINT_LIMITS.project.maxHighlights,
      BLUEPRINT_LIMITS.project.maxArrayItem
    ),
    liveUrl: clampString(project.liveUrl, BLUEPRINT_LIMITS.project.url),
    githubUrl: clampString(project.githubUrl, BLUEPRINT_LIMITS.project.url),
    featured: Boolean(project.featured),
    order: Math.max(0, Math.min(10000, Math.floor(Number(project.order) || 0))),
  };
}

export function sanitizeCertificatePayload(
  cert: Omit<CertificateItem, 'id'>
): Omit<CertificateItem, 'id'> {
  return {
    title: clampString(cert.title, BLUEPRINT_LIMITS.certificate.title),
    issuer: clampString(cert.issuer, BLUEPRINT_LIMITS.certificate.issuer),
    category: clampString(cert.category, BLUEPRINT_LIMITS.certificate.category),
    date: clampString(cert.date, BLUEPRINT_LIMITS.certificate.date),
    imageUrl: clampString(cert.imageUrl, BLUEPRINT_LIMITS.certificate.imageUrl),
    credentialUrl: clampString(cert.credentialUrl, BLUEPRINT_LIMITS.certificate.url),
    isPlaceholder: Boolean(cert.isPlaceholder),
    order: Math.max(0, Math.min(10000, Math.floor(Number(cert.order) || 0))),
  };
}

export function sanitizeAchievementPayload(
  achievement: Omit<AchievementItem, 'id'>
): Omit<AchievementItem, 'id'> {
  return {
    title: clampString(achievement.title, BLUEPRINT_LIMITS.achievement.title),
    organization: clampString(
      achievement.organization,
      BLUEPRINT_LIMITS.achievement.organization
    ),
    date: clampString(achievement.date, BLUEPRINT_LIMITS.achievement.date),
    result: clampString(achievement.result ?? '', BLUEPRINT_LIMITS.achievement.result),
    description: clampString(
      achievement.description,
      BLUEPRINT_LIMITS.achievement.description
    ),
    isPlaceholder: Boolean(achievement.isPlaceholder),
    order: Math.max(0, Math.min(10000, Math.floor(Number(achievement.order) || 0))),
  };
}

export function sanitizeExperiencePayload(
  experience: Omit<ExperienceItem, 'id'>
): Omit<ExperienceItem, 'id'> {
  return {
    role: clampString(experience.role, BLUEPRINT_LIMITS.experience.role),
    organization: clampString(
      experience.organization,
      BLUEPRINT_LIMITS.experience.organization
    ),
    period: clampString(experience.period, BLUEPRINT_LIMITS.experience.period),
    location: clampString(experience.location, BLUEPRINT_LIMITS.experience.location),
    description: clampString(
      experience.description,
      BLUEPRINT_LIMITS.experience.description
    ),
    bullets: clampStringList(
      experience.bullets ?? [],
      BLUEPRINT_LIMITS.experience.maxBullets,
      BLUEPRINT_LIMITS.experience.maxBulletLength
    ),
    isPlaceholder: Boolean(experience.isPlaceholder),
    order: Math.max(0, Math.min(10000, Math.floor(Number(experience.order) || 0))),
  };
}

export function sanitizeSkillGroupPayload(
  group: Omit<SkillGroupItem, 'id'>
): Omit<SkillGroupItem, 'id'> {
  const category =
    clampString(group.category, BLUEPRINT_LIMITS.skillGroup.category) || 'General';
  return {
    category,
    items: clampStringList(
      group.items,
      BLUEPRINT_LIMITS.skillGroup.maxItems,
      BLUEPRINT_LIMITS.skillGroup.maxItemLength
    ),
    order: Math.max(0, Math.min(100, Math.floor(Number(group.order) || 0))),
  };
}
