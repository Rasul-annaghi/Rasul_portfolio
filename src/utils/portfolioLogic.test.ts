import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterCertificates,
  generateDocumentId,
  getCertificateFilterOptions,
  isAdminEmail,
  isSafeExternalUrl,
  isValidDocumentId,
  reorderItems,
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
  assert.ok(options.some((o) => o.value === 'category:Backend'));
  assert.ok(options.some((o) => o.value === 'issuer:Placeholder Issuer A'));

  assert.equal(filterCertificates(SEED_CERTIFICATES, 'all').length, 3);
  assert.equal(filterCertificates(SEED_CERTIFICATES, 'category:Backend').length, 1);
  assert.equal(
    filterCertificates(SEED_CERTIFICATES, 'issuer:Placeholder Issuer B')[0].id,
    'cert-placeholder-2'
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

  // Out-of-bounds move is a no-op
  const unchanged = reorderItems(initial, 0, 'up');
  assert.deepEqual(unchanged, initial);
});

test('sanitizeProjectPayload enforces blueprint max lengths and array caps', () => {
  const oversized = sanitizeProjectPayload({
    title: 'A'.repeat(500),
    summary: 'B'.repeat(500),
    description: 'C'.repeat(4000),
    role: 'D'.repeat(200),
    year: '2026'.repeat(20),
    imageUrl: '/src/assets/images/test.jpg',
    tags: Array.from({ length: 15 }, (_, i) => `Tag ${i}`),
    highlights: Array.from({ length: 12 }, (_, i) => `Highlight ${i}`),
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com/example',
    order: -5,
  });

  assert.equal(oversized.title.length, BLUEPRINT_LIMITS.project.title);
  assert.equal(oversized.summary.length, BLUEPRINT_LIMITS.project.summary);
  assert.equal(oversized.description.length, BLUEPRINT_LIMITS.project.description);
  assert.equal(oversized.tags.length, BLUEPRINT_LIMITS.project.maxTags);
  assert.equal(oversized.highlights.length, BLUEPRINT_LIMITS.project.maxHighlights);
  assert.equal(oversized.order, 0);
});

test('sanitizeSkillGroupPayload enforces allowed enum categories and caps items', () => {
  const result = sanitizeSkillGroupPayload({
    category: 'Backend',
    items: Array.from({ length: 30 }, (_, i) => `Skill ${i}`),
    order: 2,
  });
  assert.equal(result.category, 'Backend');
  assert.equal(result.items.length, BLUEPRINT_LIMITS.skillGroup.maxItems);
});

test('document ID validation and safe URL checks prevent injection', () => {
  const id = generateDocumentId('project');
  assert.equal(isValidDocumentId(id), true);
  assert.equal(isValidDocumentId('bad/id..$'), false);
  assert.equal(isSafeExternalUrl('https://github.com/rasul'), true);
  assert.equal(isSafeExternalUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
});

test('seed data contains exact required counts and clearly marked placeholders', () => {
  assert.equal(SEED_PROFILE.name, 'Rasul');
  assert.equal(SEED_PROJECTS.length, 3);
  assert.equal(SEED_CERTIFICATES.length, 3);
  assert.equal(SEED_ACHIEVEMENTS.length, 3);
  assert.equal(SEED_EXPERIENCES.length, 3);
  assert.equal(SEED_SKILL_GROUPS.length, 4);
  assert.equal(
    SEED_CERTIFICATES.every((c) => c.isPlaceholder),
    true
  );
  assert.equal(
    SEED_ACHIEVEMENTS.every((a) => a.isPlaceholder),
    true
  );
  assert.equal(
    SEED_EXPERIENCES.every((e) => e.isPlaceholder),
    true
  );
  assert.equal(SEED_PROFILE.githubUsername, 'Rasul-annaghi');
});

test('sanitizeProfilePayload normalizes githubUsername and caps featuredRepoNames', () => {
  const clean = sanitizeProfilePayload({
    ...SEED_PROFILE,
    githubUsername: 'https://github.com/Rasul-annaghi/',
    featuredRepoNames: [
      'car-garage-manager',
      'https://github.com/Rasul-annaghi/spherex-sky-explorer',
      '   ',
      'repo-3',
      'repo-4',
      'repo-5',
      'repo-6',
      'repo-7-exceeds-cap',
    ],
  });
  assert.equal(clean.githubUsername, 'Rasul-annaghi');
  assert.equal(clean.featuredRepoNames.length, BLUEPRINT_LIMITS.profile.maxFeaturedRepos);
  assert.equal(clean.featuredRepoNames[0], 'car-garage-manager');
  assert.equal(clean.featuredRepoNames[1], 'spherex-sky-explorer');
});
