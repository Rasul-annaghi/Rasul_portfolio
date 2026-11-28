import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-react';
import type { AchievementItem, ExperienceItem } from '../types/portfolio';
import { AnimatedCounter } from './AnimatedCounter';
import { SectionHeader } from './SectionHeader';

gsap.registerPlugin(ScrollTrigger);

interface DrawingTimelineRailProps {
  itemCount: number;
  reducedMotion: boolean;
  children: ReactNode;
}

function DrawingTimelineRail({
  itemCount,
  reducedMotion,
  children,
}: DrawingTimelineRailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGLineElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !containerRef.current || !pathRef.current || itemCount === 0) {
      return;
    }

    const line = pathRef.current;
    const length = 1000;
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;

    const ctx = gsap.context(() => {
      gsap.to(line, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 78%',
          end: 'bottom 68%',
          scrub: 0.45,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [itemCount, reducedMotion]);

  return (
    <div ref={containerRef} className="relative pl-7 sm:pl-9">
      {/* Background subtle vertical rail */}
      <svg
        aria-hidden="true"
        viewBox="0 0 2 1000"
        preserveAspectRatio="none"
        className="pointer-events-none absolute left-[7px] top-3 bottom-3 w-[2px] h-[calc(100%-1.5rem)]"
      >
        <line
          x1="1"
          y1="0"
          x2="1"
          y2="1000"
          stroke="#E5E3DA"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <line
          ref={pathRef}
          x1="1"
          y1="0"
          x2="1"
          y2="1000"
          stroke="#1D4ED8"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          style={reducedMotion ? { strokeDasharray: 'none', strokeDashoffset: 0 } : undefined}
        />
      </svg>

      {children}
    </div>
  );
}

interface TimelineNodeProps {
  reducedMotion: boolean;
  surface?: 'base' | 'subtle';
}

function TimelineNode({ reducedMotion, surface = 'base' }: TimelineNodeProps) {
  return (
    <motion.span
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      className={`absolute -left-[27px] sm:-left-[35px] top-8 w-3.5 h-3.5 rounded-full border-2 border-[#1D4ED8] flex items-center justify-center will-change-transform ${
        surface === 'subtle' ? 'bg-[#F3F2EC]' : 'bg-[#FAFAF7]'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]" />
    </motion.span>
  );
}

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  editMode: boolean;
  reducedMotion: boolean;
  onAdd: () => void;
  onEdit: (item: ExperienceItem) => void;
  onDelete: (item: ExperienceItem) => void;
  onReorder: (index: number, direction: 'up' | 'down') => void;
}

export function ExperienceSection({
  experiences,
  editMode,
  reducedMotion,
  onAdd,
  onEdit,
  onDelete,
  onReorder,
}: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-20 sm:py-28 bg-[#F3F2EC]/70 bg-pattern-diagonal border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4">
            <SectionHeader
              sectionNumber="04"
              eyebrow="Career"
              title="Experience"
              headingId="experience-heading"
              layout="stacked"
              surface="subtle"
              reducedMotion={reducedMotion}
              description="Engineering roles, internships, and technical collaborations."
              meta={
                <p className="text-xs text-[#6B6B65]">
                  <AnimatedCounter
                    value={experiences.length}
                    padZero
                    reducedMotion={reducedMotion}
                    className="text-[#111111] font-medium"
                  />{' '}
                  recorded {experiences.length === 1 ? 'role' : 'roles'}
                </p>
              }
              action={
                editMode ? (
                  <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add experience
                  </button>
                ) : undefined
              }
            />
          </div>

          <div className="lg:col-span-8">
            {experiences.length === 0 ? (
              <p className="text-sm text-[#6B6B65]">No entries yet.</p>
            ) : (
              <DrawingTimelineRail itemCount={experiences.length} reducedMotion={reducedMotion}>
                <ol className="divide-y divide-[#E5E3DA] border-t border-b border-[#E5E3DA]">
                  {experiences.map((item, index) => (
                    <motion.li
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.52,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative py-7 first:pt-6 last:pb-6"
                    >
                      <TimelineNode reducedMotion={reducedMotion} surface="subtle" />

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                        <div className="sm:col-span-3 text-xs sm:text-sm text-[#6B6B65] font-mono tabular-nums pt-1">
                          <div>{item.period}</div>
                          {item.location && (
                            <div className="mt-1 font-sans text-xs text-[#6B6B65]">
                              {item.location}
                            </div>
                          )}
                          {item.isPlaceholder && (
                            <div className="mt-1 font-sans text-xs font-medium text-[#1D4ED8]">
                              Placeholder
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-9">
                          <h3 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111111]">
                            {item.role}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-[#4B4B47]">
                            {item.organization}
                          </p>

                          {item.description.trim() && (
                            <p className="mt-3 text-sm sm:text-[0.9375rem] text-[#4B4B47] leading-relaxed">
                              {item.description}
                            </p>
                          )}

                          {item.bullets.length > 0 && (
                            <ul className="mt-3.5 space-y-2 text-sm sm:text-[0.9375rem] text-[#4B4B47] leading-relaxed">
                              {item.bullets.map((bullet, bIdx) => (
                                <li
                                  key={bIdx}
                                  className="relative pl-4 before:content-[''] before:absolute before:left-0 before:top-[0.68em] before:w-1.5 before:h-px before:bg-[#1D4ED8]/70"
                                >
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          )}

                          {editMode && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onReorder(index, 'up')}
                                disabled={index === 0}
                                aria-label={`Move ${item.role} up`}
                                className="p-1.5 rounded border border-[#E5E3DA] bg-white text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onReorder(index, 'down')}
                                disabled={index === experiences.length - 1}
                                aria-label={`Move ${item.role} down`}
                                className="p-1.5 rounded border border-[#E5E3DA] bg-white text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEdit(item)}
                                aria-label={`Edit ${item.role}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 rounded hover:border-[#1D4ED8]"
                              >
                                <Edit3 className="w-3 h-3" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete(item)}
                                aria-label={`Delete ${item.role}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-white border border-[#991B1B]/25 rounded hover:border-[#991B1B]"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </DrawingTimelineRail>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface AchievementsSectionProps {
  achievements: AchievementItem[];
  editMode: boolean;
  reducedMotion: boolean;
  onAdd: () => void;
  onEdit: (item: AchievementItem) => void;
  onDelete: (item: AchievementItem) => void;
  onReorder: (index: number, direction: 'up' | 'down') => void;
}

export function AchievementsSection({
  achievements,
  editMode,
  reducedMotion,
  onAdd,
  onEdit,
  onDelete,
  onReorder,
}: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="py-20 sm:py-28 bg-[#FAFAF7] border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4">
            <SectionHeader
              sectionNumber="05"
              eyebrow="Hackathons"
              title="Hackathons & awards"
              headingId="achievements-heading"
              layout="stacked"
              reducedMotion={reducedMotion}
              description="Competitions, engineering hackathons, and notable milestones."
              meta={
                <p className="text-xs text-[#6B6B65]">
                  <AnimatedCounter
                    value={achievements.length}
                    padZero
                    reducedMotion={reducedMotion}
                    className="text-[#111111] font-medium"
                  />{' '}
                  recorded {achievements.length === 1 ? 'milestone' : 'milestones'}
                </p>
              }
              action={
                editMode ? (
                  <button
                    type="button"
                    onClick={onAdd}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add achievement
                  </button>
                ) : undefined
              }
            />
          </div>

          <div className="lg:col-span-8">
            {achievements.length === 0 ? (
              <p className="text-sm text-[#6B6B65]">No entries yet.</p>
            ) : (
              <DrawingTimelineRail itemCount={achievements.length} reducedMotion={reducedMotion}>
                <ol className="divide-y divide-[#E5E3DA] border-t border-b border-[#E5E3DA]">
                  {achievements.map((item, index) => (
                    <motion.li
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.52,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative py-7 first:pt-6 last:pb-6"
                    >
                      <TimelineNode reducedMotion={reducedMotion} />

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                        <div className="sm:col-span-3 text-xs sm:text-sm text-[#6B6B65] font-mono tabular-nums pt-1">
                          <div>{item.date}</div>
                          {item.result.trim() && (
                            <div className="mt-2">
                              <span className="inline-flex items-center font-mono text-xs font-medium bg-[#EEF2FF] text-[#1D4ED8] rounded-full px-2.5 py-0.5 whitespace-nowrap">
                                {item.result}
                              </span>
                            </div>
                          )}
                          {item.isPlaceholder && (
                            <div className="mt-1 font-sans text-xs font-medium text-[#1D4ED8]">
                              Placeholder
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-9">
                          <h3 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-[#111111]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-[#4B4B47]">
                            {item.organization}
                          </p>
                          <p className="mt-3 text-sm sm:text-[0.9375rem] text-[#4B4B47] leading-relaxed">
                            {item.description}
                          </p>

                          {editMode && (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onReorder(index, 'up')}
                                disabled={index === 0}
                                aria-label={`Move ${item.title} up`}
                                className="p-1.5 rounded border border-[#E5E3DA] bg-white text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onReorder(index, 'down')}
                                disabled={index === achievements.length - 1}
                                aria-label={`Move ${item.title} down`}
                                className="p-1.5 rounded border border-[#E5E3DA] bg-white text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onEdit(item)}
                                aria-label={`Edit ${item.title}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 rounded hover:border-[#1D4ED8]"
                              >
                                <Edit3 className="w-3 h-3" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onDelete(item)}
                                aria-label={`Delete ${item.title}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#991B1B] bg-white border border-[#991B1B]/25 rounded hover:border-[#991B1B]"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </DrawingTimelineRail>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
