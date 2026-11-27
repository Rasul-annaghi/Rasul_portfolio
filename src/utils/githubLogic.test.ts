import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCENT_HEATMAP_COLORS,
  buildGitHubEndpoints,
  formatContributionTooltip,
  formatRelativeTime,
  GITHUB_CACHE_TTL_MS,
  parseContributionsResponse,
  parseGitHubEvents,
  readSessionCache,
  selectRecentNonForkRepos,
  writeSessionCache,
} from './githubLogic';

test('buildGitHubEndpoints derives all unauthenticated URLs from stored username', () => {
  const endpoints = buildGitHubEndpoints('Rasul-annaghi');
  assert.equal(endpoints.username, 'Rasul-annaghi');
  assert.equal(
    endpoints.contributionsUrl,
    'https://github-contributions-api.jogruber.de/v4/Rasul-annaghi?y=last'
  );
  assert.equal(
    endpoints.eventsUrl,
    'https://api.github.com/users/Rasul-annaghi/events/public'
  );
  assert.equal(
    endpoints.reposUrl,
    'https://api.github.com/users/Rasul-annaghi/repos?sort=updated&per_page=6'
  );
  assert.equal(
    endpoints.repoDetailUrl('car-garage-manager'),
    'https://api.github.com/repos/Rasul-annaghi/car-garage-manager'
  );

  // Handles pasted URL or @ prefix gracefully
  const fromUrl = buildGitHubEndpoints('https://github.com/octocat/');
  assert.equal(fromUrl.username, 'octocat');
  assert.equal(
    fromUrl.eventsUrl,
    'https://api.github.com/users/octocat/events/public'
  );
});

test('ACCENT_HEATMAP_COLORS uses cobalt blue accent shades and no green', () => {
  assert.equal(ACCENT_HEATMAP_COLORS[4], '#1D4ED8');
  assert.notEqual(ACCENT_HEATMAP_COLORS[1], ACCENT_HEATMAP_COLORS[4]);
  for (const hex of Object.values(ACCENT_HEATMAP_COLORS)) {
    assert.ok(/^#[0-9A-Fa-f]{6}$/.test(hex));
  }
});

test('parseContributionsResponse groups calendar days into weeks and formats tooltip', () => {
  const parsed = parseContributionsResponse({
    total: { lastYear: 42 },
    contributions: [
      { date: '2026-11-01', count: 0, level: 0 }, // Sunday
      { date: '2026-11-02', count: 1, level: 1 }, // Monday
      { date: '2026-11-08', count: 5, level: 3 }, // Next Sunday
    ],
  });

  assert.equal(parsed.totalContributions, 42);
  assert.equal(parsed.weeks.length, 2);
  assert.equal(parsed.weeks[0].days[0]?.date, '2026-11-01');
  assert.equal(parsed.weeks[0].days[1]?.count, 1);
  assert.equal(parsed.weeks[1].days[0]?.level, 3);
  assert.equal(
    formatContributionTooltip({ date: '2026-11-02', count: 1, level: 1 }),
    '1 contribution on Nov 2, 2026'
  );
  assert.equal(
    formatContributionTooltip({ date: '2026-11-01', count: 0, level: 0 }),
    'No contributions on Nov 1, 2026'
  );
});

test('parseGitHubEvents formats push commits, missing-message push fallback, and repo creation with zero empty lines', () => {
  const events = parseGitHubEvents([
    {
      id: '1',
      type: 'PushEvent',
      created_at: '2026-11-26T12:00:00Z',
      repo: { name: 'Rasul-annaghi/car-garage-manager' },
      payload: {
        ref: 'refs/heads/main',
        commits: [{ sha: 'abc1234', message: 'Add scheduled maintenance reminder edge function\n\nDetailed body' }],
      },
    },
    {
      id: '2',
      type: 'PushEvent',
      created_at: '2026-11-25T10:00:00Z',
      repo: { name: 'Rasul-annaghi/portfolio' },
      payload: {
        ref: 'refs/heads/feat/github-section',
        commits: [],
      },
    },
    {
      id: '3',
      type: 'CreateEvent',
      created_at: '2026-11-24T09:00:00Z',
      repo: { name: 'Rasul-annaghi/spherex-sky-explorer' },
      payload: {
        ref_type: 'repository',
      },
    },
  ]);

  assert.equal(events.length, 3);
  assert.equal(events[0].message, 'Add scheduled maintenance reminder edge function');
  assert.equal(events[0].url, 'https://github.com/Rasul-annaghi/car-garage-manager/commit/abc1234');

  // Push without commits falls back to "Pushed to <repo>" + branch name, never empty
  assert.equal(events[1].message, 'Pushed to portfolio (feat/github-section)');
  assert.equal(events[1].branch, 'feat/github-section');
  assert.equal(events[1].url, 'https://github.com/Rasul-annaghi/portfolio/tree/feat%2Fgithub-section');

  // CreateEvent repository
  assert.equal(events[2].message, 'Created repository spherex-sky-explorer');
  assert.equal(events[2].url, 'https://github.com/Rasul-annaghi/spherex-sky-explorer');

  for (const item of events) {
    assert.ok(item.message.trim().length > 0);
  }
});

test('selectRecentNonForkRepos filters out forks and keeps top 3 by updated_at', () => {
  const selected = selectRecentNonForkRepos([
    { id: 1, name: 'forked-lib', fork: true, html_url: 'https://github.com/u/forked-lib', updated_at: '2026-11-27T00:00:00Z', stargazers_count: 10 },
    { id: 2, name: 'repo-a', fork: false, html_url: 'https://github.com/u/repo-a', updated_at: '2026-11-20T00:00:00Z', language: 'TypeScript', stargazers_count: 4 },
    { id: 3, name: 'repo-b', fork: false, html_url: 'https://github.com/u/repo-b', updated_at: '2026-11-26T00:00:00Z', language: 'Python', stargazers_count: 2 },
    { id: 4, name: 'repo-c', fork: false, html_url: 'https://github.com/u/repo-c', updated_at: '2026-11-22T00:00:00Z', language: 'Go', stargazers_count: 7 },
    { id: 5, name: 'repo-d', fork: false, html_url: 'https://github.com/u/repo-d', updated_at: '2026-11-10T00:00:00Z', language: 'Rust', stargazers_count: 1 },
  ]);

  assert.deepEqual(
    selected.map((r) => r.name),
    ['repo-b', 'repo-c', 'repo-a']
  );
  assert.equal(selected[0].stars, 2);
  assert.equal(selected[0].language, 'Python');
});

test('formatRelativeTime produces clear human-readable intervals', () => {
  const now = Date.parse('2026-11-27T12:00:00Z');
  assert.equal(formatRelativeTime('2026-11-27T11:59:30Z', now), 'just now');
  assert.equal(formatRelativeTime('2026-11-27T11:45:00Z', now), '15 minutes ago');
  assert.equal(formatRelativeTime('2026-11-27T09:00:00Z', now), '3 hours ago');
  assert.equal(formatRelativeTime('2026-11-25T12:00:00Z', now), '2 days ago');
});

test('sessionStorage cache reads fresh entries and expires after 30 minutes', () => {
  const map = new Map<string, string>();
  const mockStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); },
  };

  const t0 = 1_700_000_000_000;
  writeSessionCache(mockStorage, 'gh:test', { ok: true }, t0);

  // Within 30 minutes -> cache hit
  assert.deepEqual(readSessionCache<{ ok: boolean }>(mockStorage, 'gh:test', t0 + 10 * 60 * 1000), { ok: true });

  // After 30 minutes -> expired and removed
  assert.equal(
    readSessionCache<{ ok: boolean }>(mockStorage, 'gh:test', t0 + GITHUB_CACHE_TTL_MS + 1000),
    null
  );
  assert.equal(map.has('gh:test'), false);
});
