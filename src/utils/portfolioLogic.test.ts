import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCertificates,
  generateDocumentId,
  getCertificateFilterOptions,
  isAdminEmail,
  isSafeExternalUrl,
  isValidDocumentId,
  isValidRelativeOrHttpsUrl,
  reorderItems,
  sanitizeAchievementPayload,
  sanitizeExperiencePayload,
  sanitizeProfilePayload,
  sanitizeProjectPayload,
  sanitizeSkillGroupPayload,
  validateContactForm,
} from './portfolioLogic';
import {
  SEED_ACHIEVEMENTS,
  SEED_CERTIFICATES,
  SEED_EXPERIENCES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILL_GROUPS,
} from '../data/seedData';
import { BLUEPRINT_LIMITS } from '../types/portfolio';

test('isAdminEmail only allows verified rasulannaghi@gmail.com', () => {
  assert.equal(isAdminEmail('rasulannaghi@gmail.com', true), true);
  assert.equal(isAdminEmail('RASULANNAGHI@GMAIL.COM', true), true);
  assert.equal(isAdminEmail('rasulannaghi@gmail.com', false), false);
  assert.equal(isAdminEmail('rasulannaghi@gmail.com', null), false);
  assert.equal(isAdminEmail('other@gmail.com', true), false);
  assert.equal(isAdminEmail(null, true), false);
});

test('validateContactForm rejects empty, invalid email, and too-short messages', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.name);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.message);

  const badEmail = validateContactForm({
    name: 'Alex',
    email: 'not-an-email',
    message: 'Hello there, let us talk about backend engineering.',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);
  assert.equal(badEmail.errors.name, undefined);

  const shortMsg = validateContactForm({
    name: 'Alex',
    email: 'alex@example.com',
    message: 'Hi',
  });
  assert.equal(shortMsg.valid, false);
  assert.ok(shortMsg.errors.message);

  const valid = validateContactForm({
    name: 'Alex',
    email: 'alex@example.com',
    message: 'Interested in collaborating on a backend system project.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('certificate filter options and filtering by category and issuer work accurately', () => {
  const options = getCertificateFilterOptions(SEED_CERTIFICATES);
  assert.equal(options[0].value, 'all');
  assert.ok(options.some((o) => o.value === 'category:IT & Networking'));
  assert.ok(options.some((o) => o.value === 'issuer:Google · Coursera'));

  assert.equal(filterCertificates(SEED_CERTIFICATES, 'all').length, 2);
  assert.equal(filterCertificates(SEED_CERTIFICATES, 'category:IT & Networking').length, 2);
  assert.equal(
    filterCertificates(SEED_CERTIFICATES, 'issuer:Google · Coursera')[0].id,
    'cert-tech-support-fundamentals'
  );
  assert.equal(filterCertificates(SEED_CERTIFICATES, 'category:Nonexistent').length, 0);
});

test('reorderItems swaps adjacent elements and normalizes sequential order indices', () => {
  const initial = [
    { id: 'a', order: 0 },
    { id: 'b', order: 1 },
    { id: 'c', order: 2 },
  ];

  const movedDown = reorderItems(initial, 0, 'down');
  assert.deepEqual(
    movedDown.map((i) => `${i.id}:${i.order}`),
    ['b:0', 'a:1', 'c:2']
  );

  const movedUp = reorderItems(movedDown, 2, 'up');
  assert.deepEqual(
    movedUp.map((i) => `${i.id}:${i.order}`),
    ['b:0', 'c:1', 'a:2']
  );

  const unchanged = reorderItems(initial, 0, 'up');
  assert.deepEqual(unchanged, initial);
});

test('sanitizeProjectPayload enforces blueprint max lengths, featured boolean, and array caps', () => {
  const oversized = sanitizeProjectPayload({
    title: 'A'.repeat(500),
    summary: 'B'.repeat(500),
    description: 'C'.repeat(4000),
    role: 'D'.repeat(200),
    year: '2026'.repeat(20),
    imageUrl: '/images/test.webp',
    tags: Array.from({ length: 15 }, (_, i) => `Tag ${i}`),
    highlights: Array.from({ length: 12 }, (_, i) => `Highlight ${i}`),
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com/example',
    featured: true,
    order: -5,
  });

  assert.equal(oversized.title.length, BLUEPRINT_LIMITS.project.title);
  assert.equal(oversized.summary.length, BLUEPRINT_LIMITS.project.summary);
  assert.equal(oversized.description.length, BLUEPRINT_LIMITS.project.description);
  assert.equal(oversized.tags.length, BLUEPRINT_LIMITS.project.maxTags);
  assert.equal(oversized.highlights.length, BLUEPRINT_LIMITS.project.maxHighlights);
  assert.equal(oversized.featured, true);
  assert.equal(oversized.order, 0);
});

test('sanitizeSkillGroupPayload accepts arbitrary 1-80 char categories and caps items', () => {
  const result = sanitizeSkillGroupPayload({
    category: 'Backend & Data',
    items: Array.from({ length: 30 }, (_, i) => `Skill ${i}`),
    order: 2,
  });
  assert.equal(result.category, 'Backend & Data');
  assert.equal(result.items.length, BLUEPRINT_LIMITS.skillGroup.maxItems);

  const oversizedCat = sanitizeSkillGroupPayload({
    category: 'X'.repeat(120),
    items: ['Node.js'],
    order: 0,
  });
  assert.equal(oversizedCat.category.length, BLUEPRINT_LIMITS.skillGroup.category);
});

test('document ID validation and URL checks enforce relative or https rules', () => {
  const id = generateDocumentId('project');
  assert.equal(isValidDocumentId(id), true);
  assert.equal(isValidDocumentId('bad/id..$'), false);
  assert.equal(isSafeExternalUrl('https://github.com/rasul'), true);
  assert.equal(isSafeExternalUrl('/images/rasul-portrait.webp'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);

  assert.equal(isValidRelativeOrHttpsUrl(''), true);
  assert.equal(isValidRelativeOrHttpsUrl('/Rasul_Annaghi_CV_public.pdf'), true);
  assert.equal(isValidRelativeOrHttpsUrl('https://example.com/cv.pdf'), true);
  assert.equal(isValidRelativeOrHttpsUrl('http://example.com/cv.pdf'), false);
  assert.equal(isValidRelativeOrHttpsUrl('//evil.com/cv.pdf'), false);
  assert.equal(isValidRelativeOrHttpsUrl('javascript:alert(1)'), false);
});

test('seed data contains migrated real portfolio content with zero placeholders', () => {
  assert.equal(SEED_PROFILE.name, 'Rasul Annaghi');
  assert.equal(SEED_PROFILE.cvUrl, '/Rasul_Annaghi_CV_public.pdf');
  assert.equal(isSafeExternalUrl(SEED_PROFILE.cvUrl), true);
  assert.equal(sanitizeProfilePayload(SEED_PROFILE).cvUrl, '/Rasul_Annaghi_CV_public.pdf');
  assert.equal(SEED_PROFILE.photoUrl, '/images/rasul-portrait.webp');
  assert.equal(SEED_PROFILE.githubUsername, 'Rasul-annaghi');
  assert.equal(SEED_PROFILE.linkedinUrl, 'https://www.linkedin.com/in/rasul-annaghi');

  assert.equal(SEED_PROJECTS.length, 3);
  assert.equal(SEED_PROJECTS[0].featured, true);
  assert.equal(SEED_EXPERIENCES.length, 1);
  assert.equal(SEED_EXPERIENCES[0].bullets.length, 2);
  assert.equal(SEED_ACHIEVEMENTS.length, 2);
  assert.equal(SEED_ACHIEVEMENTS[0].result, '5th Place');
  assert.equal(SEED_CERTIFICATES.length, 2);
  assert.equal(SEED_SKILL_GROUPS.length, 4);

  assert.equal(SEED_CERTIFICATES.every((c) => !c.isPlaceholder), true);
  assert.equal(SEED_ACHIEVEMENTS.every((a) => !a.isPlaceholder), true);
  assert.equal(SEED_EXPERIENCES.every((e) => !e.isPlaceholder), true);
});

test('sanitizeProfilePayload normalizes githubUsername, caps featuredRepoNames, and guards cvUrl/photoUrl', () => {
  const clean = sanitizeProfilePayload({
    ...SEED_PROFILE,
    photoUrl: 'http://insecure.example.com/pic.jpg',
    cvUrl: 'javascript:alert(1)',
    githubUsername: 'https://github.com/Rasul-annaghi/',
    featuredRepoNames: [
      'car-garage',
      'https://github.com/Rasul-annaghi/spherex-sky-explorer',
      '   ',
      'repo-3',
      'repo-4',
      'repo-5',
      'repo-6',
      'repo-7-exceeds-cap',
    ],
  });
  assert.equal(clean.photoUrl, '');
  assert.equal(clean.cvUrl, '');
  assert.equal(clean.githubUsername, 'Rasul-annaghi');
  assert.equal(clean.featuredRepoNames.length, BLUEPRINT_LIMITS.profile.maxFeaturedRepos);
  assert.equal(clean.featuredRepoNames[0], 'car-garage');
  assert.equal(clean.featuredRepoNames[1], 'spherex-sky-explorer');
});

test('sanitizeAchievementPayload and sanitizeExperiencePayload preserve result badge and bullets', () => {
  const ach = sanitizeAchievementPayload({
    title: 'NASA Space Apps',
    organization: 'NASA',
    date: '2026',
    result: ' 5th Place ',
    description: 'Built SPHEREx Sky Explorer.',
    isPlaceholder: false,
    order: 0,
  });
  assert.equal(ach.result, '5th Place');

  const exp = sanitizeExperiencePayload({
    role: 'Intern',
    organization: 'Globtel Solutions',
    period: 'Jun 2026',
    location: 'Baku, Azerbaijan',
    description: '',
    bullets: [' Bullet 1 ', '', 'Bullet 2'],
    isPlaceholder: false,
    order: 0,
  });
  assert.deepEqual(exp.bullets, ['Bullet 1', 'Bullet 2']);
});
