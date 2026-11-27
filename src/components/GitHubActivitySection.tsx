import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import {
  ArrowUpRight,
  Edit3,
  GitBranch,
  GitCommitHorizontal,
  GitFork,
  Star,
} from 'lucide-react';
import {
  ACCENT_HEATMAP_COLORS,
  buildGitHubEndpoints,
  formatContributionTooltip,
  formatRelativeTime,
  type ContributionDay,
  type ParsedContributionsData,
} from '../utils/githubLogic';
import {
  fetchGitHubActivityBundle,
  type GitHubActivityState,
} from '../services/githubService';
import { AnimatedCounter } from './AnimatedCounter';
import { MaskedHeading } from './MaskedHeading';

interface GitHubActivitySectionProps {
  username: string;
  featuredRepoNames: string[];
  editMode: boolean;
  reducedMotion: boolean;
  onEditGitHubSettings: () => void;
}

const LANGUAGE_DOT_COLORS: Record<string, string> = {
  TypeScript: '#1D4ED8',
  JavaScript: '#3B82F6',
  Python: '#2563EB',
  Go: '#1E40AF',
  Rust: '#1E3A8A',
  SQL: '#4B5563',
  HTML: '#6B7280',
  CSS: '#60A5FA',
  Shell: '#4B4B47',
  C: '#374151',
  'C++': '#1F2937',
};

interface ContributionHeatmapProps {
  data: ParsedContributionsData;
  reducedMotion: boolean;
}

function ContributionHeatmap({ data, reducedMotion }: ContributionHeatmapProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 'some' });
  const [hovered, setHovered] = useState<{
    day: ContributionDay;
    leftPct: number;
    rowIndex: number;
  } | null>(null);

  const totalWeeks = Math.max(1, data.weeks.length);
  const revealed = reducedMotion || inView;

  return (
    <div ref={wrapperRef} className="relative">
      {/* Floating light tooltip on hover or focus */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute -top-11 z-20 transition-opacity duration-150 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          left: hovered ? `${Math.min(88, Math.max(12, hovered.leftPct))}%` : '50%',
          transform: 'translateX(-50%)',
        }}
      >
        {hovered && (
          <div className="px-3 py-1.5 rounded-lg bg-white border border-[#CFCCC0] shadow-sm text-xs font-medium text-[#111111] whitespace-nowrap tabular-nums">
            {formatContributionTooltip(hovered.day)}
          </div>
        )}
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px]">
          {/* Month labels row */}
          <div className="flex items-center pl-8 mb-2 relative h-4 text-[11px] text-[#6B6B65]">
            {data.monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.weekIndex}`}
                className="absolute top-0 leading-none select-none"
                style={{ left: `calc(2rem + ${(m.weekIndex / totalWeeks) * 100}%)` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Weekday labels */}
            <div
              aria-hidden="true"
              className="w-6 shrink-0 grid grid-rows-7 gap-[3px] text-[10px] text-[#6B6B65] select-none"
            >
              <span />
              <span className="leading-[12px]">Mon</span>
              <span />
              <span className="leading-[12px]">Wed</span>
              <span />
              <span className="leading-[12px]">Fri</span>
              <span />
            </div>

            {/* Weeks grid */}
            <div
              data-testid="github-heatmap-grid"
              role="grid"
              aria-label="12-month GitHub contribution heatmap"
              className="flex-1 grid gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${totalWeeks}, minmax(0, 1fr))`,
              }}
              onMouseLeave={() => setHovered(null)}
            >
              {data.weeks.map((week) => (
                <div key={week.weekIndex} role="row" className="grid grid-rows-7 gap-[3px]">
                  {week.days.map((day, rowIdx) => {
                    if (!day) {
                      return (
                        <span
                          key={`empty-${week.weekIndex}-${rowIdx}`}
                          aria-hidden="true"
                          className="aspect-square rounded-[2px] bg-transparent"
                        />
                      );
                    }

                    const delayMs = reducedMotion ? 0 : week.weekIndex * 9 + rowIdx * 14;
                    const leftPct = ((week.weekIndex + 0.5) / totalWeeks) * 100;
                    const tooltipText = formatContributionTooltip(day);

                    return (
                      <button
                        key={day.date}
                        type="button"
                        role="gridcell"
                        aria-label={tooltipText}
                        onMouseEnter={() =>
                          setHovered({ day, leftPct, rowIndex: rowIdx })
                        }
                        onFocus={() =>
                          setHovered({ day, leftPct, rowIndex: rowIdx })
                        }
                        onBlur={() => setHovered(null)}
                        className="aspect-square w-full rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 will-change-transform"
                        style={{
                          backgroundColor: ACCENT_HEATMAP_COLORS[day.level],
                          opacity: revealed ? 1 : 0,
                          transform: revealed ? 'scale(1)' : 'scale(0.55)',
                          transition: reducedMotion
                            ? 'none'
                            : `opacity 360ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 360ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-[#E5E3DA] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6B65]">
        <span>Hover or focus any day to inspect activity</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              aria-hidden="true"
              className="w-3 h-3 rounded-[2px] border border-[#E5E3DA]/60"
              style={{ backgroundColor: ACCENT_HEATMAP_COLORS[lvl] }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

function HeatmapSkeleton() {
  return (
    <div aria-label="Loading contribution graph" className="animate-pulse space-y-4">
      <div className="h-32 sm:h-36 rounded-lg bg-[#F3F2EC]" />
      <div className="flex justify-between">
        <div className="h-3 w-44 rounded bg-[#F3F2EC]" />
        <div className="h-3 w-28 rounded bg-[#F3F2EC]" />
      </div>
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div aria-label="Loading recent GitHub activity" className="animate-pulse divide-y divide-[#E5E3DA]">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="py-4 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3.5 w-36 rounded bg-[#F3F2EC]" />
            <div className="h-3.5 w-3/4 rounded bg-[#F3F2EC]" />
          </div>
          <div className="h-3 w-16 rounded bg-[#F3F2EC]" />
        </div>
      ))}
    </div>
  );
}

function ReposSkeleton() {
  return (
    <div
      aria-label="Loading GitHub repositories"
      className="animate-pulse grid grid-cols-1 md:grid-cols-3 gap-6"
    >
      {Array.from({ length: 3 }).map((_, idx) => (
        <div key={idx} className="bg-white border border-[#E5E3DA] rounded-xl p-6 space-y-4">
          <div className="h-5 w-40 rounded bg-[#F3F2EC]" />
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded bg-[#F3F2EC]" />
            <div className="h-3.5 w-4/5 rounded bg-[#F3F2EC]" />
          </div>
          <div className="pt-3 border-t border-[#E5E3DA] flex justify-between">
            <div className="h-3 w-20 rounded bg-[#F3F2EC]" />
            <div className="h-3 w-12 rounded bg-[#F3F2EC]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GitHubActivitySection({
  username,
  featuredRepoNames,
  editMode,
  reducedMotion,
  onEditGitHubSettings,
}: GitHubActivitySectionProps) {
  const endpoints = useMemo(() => buildGitHubEndpoints(username), [username]);
  const featuredKey = featuredRepoNames.join('|');

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<GitHubActivityState>({
    contributions: null,
    contributionsError: false,
    events: null,
    eventsError: false,
    repos: null,
    reposError: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    void fetchGitHubActivityBundle(username, featuredRepoNames, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData({
            contributions: null,
            contributionsError: true,
            events: null,
            eventsError: true,
            repos: null,
            reposError: true,
          });
          setLoading(false);
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username, featuredKey]);

  const allFailed =
    !loading && data.contributionsError && data.eventsError && data.reposError;

  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="py-20 sm:py-28 border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Section header */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex flex-wrap items-baseline gap-4">
              <MaskedHeading
                id="github-heading"
                reducedMotion={reducedMotion}
                className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]"
              >
                Live GitHub activity
              </MaskedHeading>
              {data.contributions && (
                <span
                  data-testid="github-total-contributions"
                  className="text-xs sm:text-sm text-[#6B6B65]"
                >
                  <AnimatedCounter
                    value={data.contributions.totalContributions}
                    reducedMotion={reducedMotion}
                    className="text-[#111111] font-medium"
                  />{' '}
                  {data.contributions.totalContributions === 1
                    ? 'contribution in the last year'
                    : 'contributions in the last year'}
                </span>
              )}
            </div>
            <p className="mt-3 text-base text-[#4B4B47] max-w-xl">
              Real-time commits, repository updates, and contribution cadence from{' '}
              <a
                href={endpoints.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#111111] font-medium hover:text-[#1D4ED8] underline underline-offset-4 decoration-[#CFCCC0] hover:decoration-[#1D4ED8] transition-colors"
              >
                @{endpoints.username || 'github'}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {editMode && (
              <button
                type="button"
                onClick={onEditGitHubSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 hover:border-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                Edit GitHub settings
              </button>
            )}
            {!allFailed && (
              <a
                href={endpoints.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                View my GitHub
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Complete fallback when all endpoints fail */}
        {allFailed ? (
          <div
            data-testid="github-fallback"
            className="bg-white border border-[#E5E3DA] rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
          >
            <div>
              <h3 className="font-display text-2xl font-normal text-[#111111]">
                GitHub activity is temporarily unavailable
              </h3>
              <p className="mt-2 text-sm text-[#4B4B47] max-w-lg leading-relaxed">
                Public GitHub requests can occasionally pause due to rate limits. You can browse all repositories and commit history directly on GitHub.
              </p>
            </div>
            <a
              href={endpoints.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              View my GitHub
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. 12-Month Contribution Heatmap */}
            <div className="bg-white border border-[#E5E3DA] rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h3 className="font-display text-xl sm:text-2xl font-normal tracking-tight text-[#111111]">
                  Contribution cadence
                </h3>
                <span className="text-xs text-[#6B6B65]">Last 12 months</span>
              </div>

              {loading ? (
                <HeatmapSkeleton />
              ) : data.contributions ? (
                <ContributionHeatmap
                  data={data.contributions}
                  reducedMotion={reducedMotion}
                />
              ) : (
                <div className="py-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[#4B4B47]">
                  <p>Could not load the contribution calendar right now.</p>
                  <a
                    href={endpoints.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline"
                  >
                    View my GitHub
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            {/* 2. Recent Activity Feed */}
            <div className="bg-white border border-[#E5E3DA] rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-display text-xl sm:text-2xl font-normal tracking-tight text-[#111111]">
                  Recent activity
                </h3>
                <span className="text-xs text-[#6B6B65]">Latest public events</span>
              </div>

              {loading ? (
                <ActivitySkeleton />
              ) : data.eventsError ? (
                <div className="py-5 flex flex-wrap items-center justify-between gap-4 text-sm text-[#4B4B47]">
                  <p>Recent events could not be loaded at the moment.</p>
                  <a
                    href={endpoints.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline"
                  >
                    View my GitHub
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : !data.events || data.events.length === 0 ? (
                <div className="py-5 flex flex-wrap items-center justify-between gap-4 text-sm text-[#4B4B47]">
                  <p>No recent public activity recorded in the last 90 days.</p>
                  <a
                    href={endpoints.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline"
                  >
                    View my GitHub
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <ul
                  data-testid="github-events-list"
                  className="divide-y divide-[#E5E3DA]"
                >
                  {data.events.map((item, idx) => (
                    <motion.li
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.45,
                        delay: reducedMotion ? 0 : idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-[#FAFAF7]/70 -mx-3 px-3 rounded-lg transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 w-7 h-7 rounded-md bg-[#F3F2EC] border border-[#E5E3DA] flex items-center justify-center shrink-0 text-[#1D4ED8]"
                          >
                            {item.type === 'PushEvent' ? (
                              <GitCommitHorizontal className="w-3.5 h-3.5" />
                            ) : item.type === 'CreateEvent' ? (
                              <GitBranch className="w-3.5 h-3.5" />
                            ) : (
                              <GitFork className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6B65]">
                              <span className="font-medium text-[#111111] group-hover:text-[#1D4ED8] transition-colors truncate">
                                {item.repoShortName}
                              </span>
                              {item.branch && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono text-[11px] text-[#6B6B65]">
                                    {item.branch}
                                  </span>
                                </>
                              )}
                            </div>
                            <p className="mt-0.5 text-sm text-[#4B4B47] leading-snug break-words">
                              {item.message}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0 text-xs text-[#6B6B65] tabular-nums">
                          <span>{formatRelativeTime(item.createdAt)}</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 text-[#6B6B65] group-hover:text-[#1D4ED8] transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                      </a>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {/* 3. Featured Repositories Row */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h3 className="font-display text-xl sm:text-2xl font-normal tracking-tight text-[#111111]">
                  {featuredRepoNames.length > 0
                    ? 'Featured repositories'
                    : 'Recently updated repositories'}
                </h3>
                <span className="text-xs text-[#6B6B65]">
                  {featuredRepoNames.length > 0 ? 'Curated selection' : 'Public non-fork repos'}
                </span>
              </div>

              {loading ? (
                <ReposSkeleton />
              ) : data.reposError || !data.repos || data.repos.length === 0 ? (
                <div className="bg-white border border-[#E5E3DA] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4 text-sm text-[#4B4B47]">
                  <p>Repositories could not be loaded right now.</p>
                  <a
                    href={`${endpoints.profileUrl}?tab=repositories`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline"
                  >
                    View my GitHub
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <div
                  data-testid="github-repos-grid"
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  {data.repos.map((repo, idx) => (
                    <motion.a
                      key={repo.id || repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor-label={editMode ? undefined : 'GitHub'}
                      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.5,
                        delay: reducedMotion ? 0 : idx * 0.07,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="group bg-white border border-[#E5E3DA] hover:border-[#CFCCC0] rounded-xl p-6 flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-display text-xl font-normal tracking-tight text-[#111111] group-hover:text-[#1D4ED8] transition-colors break-words">
                            {repo.name}
                          </h4>
                          <ArrowUpRight
                            className="w-4 h-4 text-[#6B6B65] group-hover:text-[#1D4ED8] shrink-0 mt-1 transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-2.5 text-sm text-[#4B4B47] leading-relaxed line-clamp-3">
                          {repo.description || 'Public repository on GitHub.'}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E5E3DA] flex items-center justify-between gap-4 text-xs text-[#6B6B65]">
                        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                          {repo.language ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor:
                                    LANGUAGE_DOT_COLORS[repo.language] ?? '#1D4ED8',
                                }}
                              />
                              <span className="truncate">{repo.language}</span>
                            </>
                          ) : (
                            <span>Repository</span>
                          )}
                        </span>

                        <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-[#111111]">
                          <Star className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
                          {repo.stars}
                        </span>
                      </div>
                    </motion.a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
