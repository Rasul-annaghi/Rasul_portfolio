export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionsApiResponse {
  total?: Record<string, number>;
  contributions?: Array<{
    date?: string;
    count?: number;
    level?: number;
  }>;
}

export interface HeatmapWeekColumn {
  weekIndex: number;
  days: Array<ContributionDay | null>; // length 7, Sunday (0) -> Saturday (6)
}

export interface HeatmapMonthLabel {
  label: string;
  weekIndex: number;
}

export interface ParsedContributionsData {
  totalContributions: number;
  days: ContributionDay[];
  weeks: HeatmapWeekColumn[];
  monthLabels: HeatmapMonthLabel[];
}

export interface RawGitHubEvent {
  id?: string;
  type?: string;
  created_at?: string;
  repo?: {
    name?: string;
  };
  payload?: {
    ref?: string;
    ref_type?: string;
    head?: string;
    size?: number;
    action?: string;
    commits?: Array<{
      sha?: string;
      message?: string;
    }>;
    pull_request?: {
      title?: string;
      html_url?: string;
    };
    issue?: {
      title?: string;
      html_url?: string;
    };
    release?: {
      name?: string;
      tag_name?: string;
      html_url?: string;
    };
  };
}

export interface GitHubActivityItem {
  id: string;
  type: string;
  repoFullName: string;
  repoShortName: string;
  message: string;
  branch?: string;
  createdAt: string;
  url: string;
}

export interface RawGitHubRepo {
  id?: number;
  name?: string;
  full_name?: string;
  description?: string | null;
  language?: string | null;
  stargazers_count?: number;
  fork?: boolean;
  html_url?: string;
  updated_at?: string;
  pushed_at?: string;
}

export interface GitHubRepoCard {
  id: number;
  name: string;
  description: string;
  language: string | null;
  stars: number;
  url: string;
  updatedAt: string;
}

export const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Shades of the portfolio's single cobalt-blue accent (#1D4ED8) — never green.
 */
export const ACCENT_HEATMAP_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: '#F0EFE8',
  1: '#DBEAFE',
  2: '#93C5FD',
  3: '#3B82F6',
  4: '#1D4ED8',
};

export function normalizeGitHubUsername(username: string): string {
  return username
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^@+/, '')
    .split('/')[0]
    ?.replace(/[^a-zA-Z0-9-]/g, '')
    .slice(0, 39) ?? '';
}

export function buildGitHubEndpoints(username: string) {
  const clean = normalizeGitHubUsername(username);
  const encoded = encodeURIComponent(clean);
  return {
    username: clean,
    profileUrl: clean ? `https://github.com/${encoded}` : 'https://github.com',
    contributionsUrl: `https://github-contributions-api.jogruber.de/v4/${encoded}?y=last`,
    eventsUrl: `https://api.github.com/users/${encoded}/events/public`,
    reposUrl: `https://api.github.com/users/${encoded}/repos?sort=updated&per_page=6`,
    repoDetailUrl: (repoName: string) =>
      `https://api.github.com/repos/${encoded}/${encodeURIComponent(repoName.trim())}`,
  };
}

export function clampContributionLevel(level: number | undefined, count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (typeof level === 'number' && Number.isFinite(level)) {
    const rounded = Math.round(level);
    if (rounded <= 0) return 1;
    if (rounded >= 4) return 4;
    return rounded as 1 | 2 | 3;
  }
  if (count >= 10) return 4;
  if (count >= 6) return 3;
  if (count >= 3) return 2;
  return 1;
}

export function parseContributionsResponse(
  raw: ContributionsApiResponse
): ParsedContributionsData {
  const rawDays = Array.isArray(raw.contributions) ? raw.contributions : [];
  const days: ContributionDay[] = rawDays
    .filter((d) => typeof d?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date))
    .map((d) => {
      const count = Math.max(0, Math.floor(Number(d.count) || 0));
      return {
        date: d.date as string,
        count,
        level: clampContributionLevel(d.level, count),
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  // Prefer API's lastYear total when present, otherwise sum days
  const summed = days.reduce((acc, d) => acc + d.count, 0);
  const apiLastYear = raw.total && typeof raw.total.lastYear === 'number' ? raw.total.lastYear : null;
  const totalContributions = apiLastYear !== null && apiLastYear >= 0 ? apiLastYear : summed;

  const weeks: HeatmapWeekColumn[] = [];
  const monthLabels: HeatmapMonthLabel[] = [];

  if (days.length > 0) {
    let currentWeek: Array<ContributionDay | null> = Array(7).fill(null);
    let lastLabeledMonth = -1;

    for (let i = 0; i < days.length; i++) {
      const day = days[i];
      const [y, m, dNum] = day.date.split('-').map(Number);
      const utcDate = new Date(Date.UTC(y, m - 1, dNum));
      const dayOfWeek = utcDate.getUTCDay(); // 0 = Sunday .. 6 = Saturday

      if (dayOfWeek === 0 && i > 0) {
        weeks.push({ weekIndex: weeks.length, days: currentWeek });
        currentWeek = Array(7).fill(null);
      }

      currentWeek[dayOfWeek] = day;

      // Record month label when a new month starts near the beginning of a week
      const monthIdx = m - 1;
      const isOpeningPartial = i === 0 && dNum > 15;
      if (!isOpeningPartial && monthIdx !== lastLabeledMonth && (dNum <= 7 || i === 0)) {
        const weekIndex = weeks.length;
        const prevLabel = monthLabels[monthLabels.length - 1];
        if (!prevLabel || weekIndex - prevLabel.weekIndex >= 3) {
          monthLabels.push({
            label: MONTH_SHORT[monthIdx] ?? '',
            weekIndex,
          });
          lastLabeledMonth = monthIdx;
        }
      }
    }

    if (currentWeek.some((cell) => cell !== null)) {
      weeks.push({ weekIndex: weeks.length, days: currentWeek });
    }
  }

  return {
    totalContributions,
    days,
    weeks,
    monthLabels,
  };
}

export function formatTooltipDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return isoDate;
  }
  const [y, m, d] = parts;
  const month = MONTH_SHORT[m - 1] ?? '';
  return `${month} ${d}, ${y}`;
}

export function formatContributionTooltip(day: ContributionDay): string {
  const countLabel =
    day.count === 0
      ? 'No contributions'
      : day.count === 1
        ? '1 contribution'
        : `${day.count} contributions`;
  return `${countLabel} on ${formatTooltipDate(day.date)}`;
}

export function formatRelativeTime(isoTimestamp: string, nowMs: number = Date.now()): string {
  const parsed = Date.parse(isoTimestamp);
  if (!Number.isFinite(parsed)) return 'recently';
  const diffSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return diffMin === 1 ? '1 minute ago' : `${diffMin} minutes ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return diffMonths === 1 ? '1 month ago' : `${diffMonths} months ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return diffYears === 1 ? '1 year ago' : `${diffYears} years ago`;
}

function truncateLine(text: string, maxLen = 88): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= maxLen) return singleLine;
  return `${singleLine.slice(0, maxLen - 1).trimEnd()}…`;
}

function extractBranchName(ref?: string): string {
  if (!ref) return '';
  return ref.replace(/^refs\/heads\//, '').replace(/^refs\/tags\//, '').trim();
}

export function parseGitHubEvents(
  rawEvents: RawGitHubEvent[],
  limit = 5
): GitHubActivityItem[] {
  if (!Array.isArray(rawEvents)) return [];

  const results: GitHubActivityItem[] = [];

  for (const ev of rawEvents) {
    if (results.length >= limit) break;
    if (!ev || !ev.type || !ev.repo?.name) continue;

    const repoFullName = ev.repo.name.trim();
    if (!repoFullName) continue;
    const repoShortName = repoFullName.includes('/')
      ? repoFullName.split('/').slice(1).join('/')
      : repoFullName;
    const repoUrl = `https://github.com/${repoFullName}`;
    const createdAt = ev.created_at || new Date().toISOString();
    const id = ev.id || `${ev.type}-${repoFullName}-${createdAt}-${results.length}`;

    if (ev.type === 'PushEvent') {
      const branch = extractBranchName(ev.payload?.ref);
      const commits = Array.isArray(ev.payload?.commits) ? ev.payload?.commits : [];
      const firstValidCommit = commits.find(
        (c) => typeof c?.message === 'string' && c.message.trim().length > 0
      );

      if (firstValidCommit && firstValidCommit.message) {
        const headline = truncateLine(firstValidCommit.message.split('\n')[0] ?? '');
        const commitUrl = firstValidCommit.sha
          ? `${repoUrl}/commit/${firstValidCommit.sha}`
          : repoUrl;
        results.push({
          id,
          type: 'PushEvent',
          repoFullName,
          repoShortName,
          message: headline || (branch ? `Pushed to ${repoShortName} (${branch})` : `Pushed to ${repoShortName}`),
          branch: branch || undefined,
          createdAt,
          url: commitUrl,
        });
      } else {
        const fallbackMsg = branch
          ? `Pushed to ${repoShortName} (${branch})`
          : `Pushed to ${repoShortName}`;
        const branchUrl = branch
          ? `${repoUrl}/tree/${encodeURIComponent(branch)}`
          : repoUrl;
        results.push({
          id,
          type: 'PushEvent',
          repoFullName,
          repoShortName,
          message: fallbackMsg,
          branch: branch || undefined,
          createdAt,
          url: branchUrl,
        });
      }
      continue;
    }

    if (ev.type === 'CreateEvent') {
      const refType = ev.payload?.ref_type || 'repository';
      const refName = ev.payload?.ref?.trim();
      const message =
        refType === 'repository'
          ? `Created repository ${repoShortName}`
          : refName
            ? `Created ${refType} ${refName} in ${repoShortName}`
            : `Created ${refType} in ${repoShortName}`;
      results.push({
        id,
        type: 'CreateEvent',
        repoFullName,
        repoShortName,
        message: truncateLine(message),
        branch: refType === 'branch' && refName ? refName : undefined,
        createdAt,
        url: repoUrl,
      });
      continue;
    }

    if (ev.type === 'PullRequestEvent' && ev.payload?.pull_request?.title) {
      const action = ev.payload.action || 'updated';
      results.push({
        id,
        type: 'PullRequestEvent',
        repoFullName,
        repoShortName,
        message: truncateLine(`${action[0].toUpperCase()}${action.slice(1)} PR: ${ev.payload.pull_request.title}`),
        createdAt,
        url: ev.payload.pull_request.html_url || repoUrl,
      });
      continue;
    }

    if (ev.type === 'ReleaseEvent') {
      const label = ev.payload?.release?.name || ev.payload?.release?.tag_name || 'new version';
      results.push({
        id,
        type: 'ReleaseEvent',
        repoFullName,
        repoShortName,
        message: truncateLine(`Published release ${label}`),
        createdAt,
        url: ev.payload?.release?.html_url || repoUrl,
      });
      continue;
    }

    if (ev.type === 'PublicEvent') {
      results.push({
        id,
        type: 'PublicEvent',
        repoFullName,
        repoShortName,
        message: `Made ${repoShortName} public`,
        createdAt,
        url: repoUrl,
      });
    }
  }

  return results;
}

export function normalizeGitHubRepo(raw: RawGitHubRepo): GitHubRepoCard | null {
  if (!raw || !raw.name || !raw.html_url) return null;
  return {
    id: Number(raw.id) || 0,
    name: raw.name.trim(),
    description: (raw.description ?? '').trim(),
    language: raw.language ? raw.language.trim() : null,
    stars: Math.max(0, Math.floor(Number(raw.stargazers_count) || 0)),
    url: raw.html_url.trim(),
    updatedAt: raw.pushed_at || raw.updated_at || '',
  };
}

export function selectRecentNonForkRepos(
  rawRepos: RawGitHubRepo[],
  limit = 3
): GitHubRepoCard[] {
  if (!Array.isArray(rawRepos)) return [];
  return rawRepos
    .filter((repo) => repo && !repo.fork && Boolean(repo.name) && Boolean(repo.html_url))
    .sort((a, b) => {
      const aTime = Date.parse(a.updated_at || a.pushed_at || '') || 0;
      const bTime = Date.parse(b.updated_at || b.pushed_at || '') || 0;
      return bTime - aTime;
    })
    .slice(0, limit)
    .map((repo) => normalizeGitHubRepo(repo))
    .filter((item): item is GitHubRepoCard => item !== null);
}

export interface CacheEnvelope<T> {
  fetchedAt: number;
  data: T;
}

export function readSessionCache<T>(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | null,
  key: string,
  nowMs: number = Date.now(),
  ttlMs: number = GITHUB_CACHE_TTL_MS
): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    if (
      !parsed ||
      typeof parsed.fetchedAt !== 'number' ||
      nowMs - parsed.fetchedAt > ttlMs ||
      nowMs < parsed.fetchedAt
    ) {
      storage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export function writeSessionCache<T>(
  storage: Pick<Storage, 'setItem'> | null,
  key: string,
  data: T,
  nowMs: number = Date.now()
): void {
  if (!storage) return;
  try {
    const payload: CacheEnvelope<T> = { fetchedAt: nowMs, data };
    storage.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore quota or privacy mode errors cleanly
  }
}
