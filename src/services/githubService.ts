import {
  buildGitHubEndpoints,
  GITHUB_CACHE_TTL_MS,
  normalizeGitHubRepo,
  parseContributionsResponse,
  parseGitHubEvents,
  readSessionCache,
  selectRecentNonForkRepos,
  writeSessionCache,
  type ContributionsApiResponse,
  type GitHubActivityItem,
  type GitHubRepoCard,
  type ParsedContributionsData,
  type RawGitHubEvent,
  type RawGitHubRepo,
} from '../utils/githubLogic';

export interface GitHubActivityState {
  contributions: ParsedContributionsData | null;
  contributionsError: boolean;
  events: GitHubActivityItem[] | null;
  eventsError: boolean;
  repos: GitHubRepoCard[] | null;
  reposError: boolean;
}

function getSafeSessionStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

async function fetchJsonUnauthenticated<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

async function loadContributions(
  username: string,
  signal?: AbortSignal
): Promise<ParsedContributionsData> {
  const endpoints = buildGitHubEndpoints(username);
  const storage = getSafeSessionStorage();
  const cacheKey = `gh_contrib_v1:${endpoints.username.toLowerCase()}`;

  const cached = readSessionCache<ParsedContributionsData>(
    storage,
    cacheKey,
    Date.now(),
    GITHUB_CACHE_TTL_MS
  );
  if (cached) return cached;

  const raw = await fetchJsonUnauthenticated<ContributionsApiResponse>(
    endpoints.contributionsUrl,
    signal
  );
  const parsed = parseContributionsResponse(raw);
  if (parsed.days.length === 0) {
    throw new Error('No contribution data returned');
  }
  writeSessionCache(storage, cacheKey, parsed);
  return parsed;
}

async function loadPublicEvents(
  username: string,
  signal?: AbortSignal
): Promise<GitHubActivityItem[]> {
  const endpoints = buildGitHubEndpoints(username);
  const storage = getSafeSessionStorage();
  const cacheKey = `gh_events_v1:${endpoints.username.toLowerCase()}`;

  const cached = readSessionCache<GitHubActivityItem[]>(
    storage,
    cacheKey,
    Date.now(),
    GITHUB_CACHE_TTL_MS
  );
  if (cached) return cached;

  const raw = await fetchJsonUnauthenticated<RawGitHubEvent[]>(endpoints.eventsUrl, signal);
  const parsed = parseGitHubEvents(raw, 5);
  writeSessionCache(storage, cacheKey, parsed);
  return parsed;
}

async function loadFeaturedRepos(
  username: string,
  featuredRepoNames: string[],
  signal?: AbortSignal
): Promise<GitHubRepoCard[]> {
  const endpoints = buildGitHubEndpoints(username);
  const storage = getSafeSessionStorage();
  const cleanFeatured = featuredRepoNames
    .map((name) => name.trim())
    .filter(Boolean)
    .slice(0, 3);

  const cacheKey =
    cleanFeatured.length > 0
      ? `gh_repos_featured_v1:${endpoints.username.toLowerCase()}:${cleanFeatured
          .map((n) => n.toLowerCase())
          .join(',')}`
      : `gh_repos_recent_v1:${endpoints.username.toLowerCase()}`;

  const cached = readSessionCache<GitHubRepoCard[]>(
    storage,
    cacheKey,
    Date.now(),
    GITHUB_CACHE_TTL_MS
  );
  if (cached) return cached;

  if (cleanFeatured.length > 0) {
    const settled = await Promise.allSettled(
      cleanFeatured.map((repoName) =>
        fetchJsonUnauthenticated<RawGitHubRepo>(endpoints.repoDetailUrl(repoName), signal)
      )
    );
    const repos: GitHubRepoCard[] = [];
    for (const result of settled) {
      if (result.status === 'fulfilled') {
        const normalized = normalizeGitHubRepo(result.value);
        if (normalized) repos.push(normalized);
      }
    }
    if (repos.length === 0) {
      throw new Error('Could not load configured repositories');
    }
    writeSessionCache(storage, cacheKey, repos);
    return repos;
  }

  const raw = await fetchJsonUnauthenticated<RawGitHubRepo[]>(endpoints.reposUrl, signal);
  const parsed = selectRecentNonForkRepos(raw, 3);
  writeSessionCache(storage, cacheKey, parsed);
  return parsed;
}

export async function fetchGitHubActivityBundle(
  username: string,
  featuredRepoNames: string[],
  signal?: AbortSignal
): Promise<GitHubActivityState> {
  const endpoints = buildGitHubEndpoints(username);
  if (!endpoints.username) {
    return {
      contributions: null,
      contributionsError: true,
      events: null,
      eventsError: true,
      repos: null,
      reposError: true,
    };
  }

  const [contribRes, eventsRes, reposRes] = await Promise.allSettled([
    loadContributions(endpoints.username, signal),
    loadPublicEvents(endpoints.username, signal),
    loadFeaturedRepos(endpoints.username, featuredRepoNames, signal),
  ]);

  return {
    contributions: contribRes.status === 'fulfilled' ? contribRes.value : null,
    contributionsError: contribRes.status === 'rejected',
    events: eventsRes.status === 'fulfilled' ? eventsRes.value : null,
    eventsError: eventsRes.status === 'rejected',
    repos: reposRes.status === 'fulfilled' ? reposRes.value : null,
    reposError: reposRes.status === 'rejected',
  };
}
