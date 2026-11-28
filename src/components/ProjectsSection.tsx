import { useMemo, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowDown, ArrowUp, ArrowUpRight, Edit3, Plus, Trash2 } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { computeTiltTransform } from '../utils/motionMath';
import { AnimatedCounter } from './AnimatedCounter';
import { ParallaxImage } from './ParallaxImage';
import { SectionHeader } from './SectionHeader';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  editMode: boolean;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onAddProject: () => void;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (project: ProjectItem) => void;
  onReorderProject: (index: number, direction: 'up' | 'down') => void;
}

interface ProjectCardProps {
  project: ProjectItem;
  displayIndex: number;
  realIndex: number;
  total: number;
  editMode: boolean;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onReorder: (direction: 'up' | 'down') => void;
}

function ProjectCard({
  project,
  displayIndex,
  realIndex,
  total,
  editMode,
  allowFinePointerEffects,
  reducedMotion,
  onSelect,
  onEdit,
  onDelete,
  onReorder,
}: ProjectCardProps) {
  const mediaRef = useRef<HTMLButtonElement | null>(null);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawTx = useMotionValue(0);
  const rawTy = useMotionValue(0);

  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24 });
  const x = useSpring(rawTx, { stiffness: 220, damping: 24 });
  const y = useSpring(rawTy, { stiffness: 220, damping: 24 });

  const enableMediaTilt = allowFinePointerEffects && !editMode;
  const numberLabel = String(displayIndex + 1).padStart(2, '0');

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.62,
        delay: reducedMotion ? 0 : (displayIndex % 3) * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`h-full ${project.featured ? 'md:col-span-2' : ''}`}
    >
      <motion.article
        layoutId={reducedMotion ? undefined : `project-card-${project.id}`}
        className={`group h-full bg-white border border-[#E5E3DA] rounded-xl overflow-hidden transition-colors hover:border-[#CFCCC0] will-change-transform ${
          project.featured
            ? 'grid grid-cols-1 md:grid-cols-12'
            : 'flex flex-col'
        }`}
      >
        <div
          style={{ perspective: enableMediaTilt ? 900 : undefined }}
          className={`overflow-hidden ${
            project.featured
              ? 'md:col-span-6 border-b md:border-b-0 md:border-r border-[#E5E3DA]'
              : 'border-b border-[#E5E3DA]'
          }`}
        >
          <motion.button
            ref={mediaRef}
            type="button"
            onClick={onSelect}
            aria-label={`Open details for ${project.title}`}
            data-cursor-label={editMode ? undefined : 'View'}
            style={enableMediaTilt ? { rotateX, rotateY, x, y } : undefined}
            onPointerMove={(e) => {
              if (!enableMediaTilt || e.pointerType !== 'mouse' || !mediaRef.current) return;
              const rect = mediaRef.current.getBoundingClientRect();
              const tilt = computeTiltTransform(e.clientX, e.clientY, rect, 4.5);
              rawRx.set(tilt.rotateX);
              rawRy.set(tilt.rotateY);
              rawTx.set((tilt.glareX - 50) * 0.08);
              rawTy.set((tilt.glareY - 50) * 0.08);
            }}
            onPointerLeave={() => {
              rawRx.set(0);
              rawRy.set(0);
              rawTx.set(0);
              rawTy.set(0);
            }}
            className="text-left block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-inset will-change-transform"
          >
            <motion.div
              layoutId={reducedMotion ? undefined : `project-image-${project.id}`}
              className="w-full h-full"
            >
              <ParallaxImage
                src={project.imageUrl}
                alt={`${project.title} preview`}
                fallbackTitle={project.title}
                aspectClassName={project.featured ? 'aspect-[16/10] md:h-full md:aspect-auto' : 'aspect-[16/10]'}
                enabled={!reducedMotion}
                hoverZoom={!reducedMotion}
              />
            </motion.div>
          </motion.button>
        </div>

        <div
          className={`p-6 sm:p-7 flex flex-col flex-1 ${
            project.featured ? 'md:col-span-6' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[#6B6B65] tabular-nums mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono">{numberLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{project.role}</span>
            </div>
            {project.featured && (
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#1D4ED8] bg-[#EEF2FF] px-2.5 py-0.5 rounded-full shrink-0">
                Featured
              </span>
            )}
          </div>

          <h3 className="font-display text-2xl font-medium tracking-tight text-[#111111]">
            <button
              type="button"
              onClick={onSelect}
              data-cursor-label={editMode ? undefined : 'View'}
              className="text-left hover:text-[#1D4ED8] transition-colors"
            >
              {project.title}
            </button>
          </h3>

          <p className="mt-3 text-sm text-[#4B4B47] leading-relaxed flex-1">
            {project.summary}
          </p>

          {project.tags.length > 0 && (
            <ul aria-label="Technologies used" className="mt-5 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="font-mono text-[11px] text-[#4B4B47] bg-[#F3F2EC] border border-[#E5E3DA] rounded-full px-2.5 py-0.5"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 pt-4 border-t border-[#E5E3DA] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onSelect}
              className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Read overview
            </button>

            <div className="flex items-center gap-4 text-sm">
              {isSafeExternalUrl(project.liveUrl) && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#111111] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  Live
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
              {isSafeExternalUrl(project.githubUrl) && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#111111] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
                >
                  Code
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {editMode && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-4 pt-3 border-t border-dashed border-[#CFCCC0] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onReorder('up')}
                  disabled={realIndex === 0}
                  aria-label={`Move ${project.title} earlier`}
                  className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onReorder('down')}
                  disabled={realIndex === total - 1}
                  aria-label={`Move ${project.title} later`}
                  className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={`Edit ${project.title}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] border border-[#1D4ED8]/30 rounded hover:border-[#1D4ED8]"
                >
                  <Edit3 className="w-3 h-3" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={`Delete ${project.title}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#991B1B] border border-[#991B1B]/25 rounded hover:border-[#991B1B]"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}

export function ProjectsSection({
  projects,
  editMode,
  allowFinePointerEffects,
  reducedMotion,
  onSelectProject,
  onAddProject,
  onEditProject,
  onDeleteProject,
  onReorderProject,
}: ProjectsSectionProps) {
  const orderedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.order - b.order;
    });
  }, [projects]);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-20 sm:py-28 bg-[#F3F2EC]/70 bg-pattern-grid border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeader
          sectionNumber="02"
          eyebrow="Selected work"
          title="Projects"
          headingId="projects-heading"
          surface="subtle"
          reducedMotion={reducedMotion}
          className="mb-12"
          meta={
            <span className="text-xs text-[#6B6B65]">
              <AnimatedCounter value={projects.length} padZero reducedMotion={reducedMotion} />{' '}
              {projects.length === 1 ? 'project' : 'projects'}
            </span>
          }
          description="Full-stack applications and collaborative hackathon builds. Select any project to inspect details."
          action={
            editMode ? (
              <button
                type="button"
                onClick={onAddProject}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add project
              </button>
            ) : undefined
          }
        />

        {orderedProjects.length === 0 ? (
          <div className="bg-white border border-[#E5E3DA] rounded-xl p-10 text-center">
            <p className="text-sm text-[#4B4B47]">No projects published yet.</p>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {orderedProjects.map((project, displayIndex) => {
              const realIndex = projects.findIndex((p) => p.id === project.id);
              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  displayIndex={displayIndex}
                  realIndex={realIndex}
                  total={projects.length}
                  editMode={editMode}
                  allowFinePointerEffects={allowFinePointerEffects}
                  reducedMotion={reducedMotion}
                  onSelect={() => onSelectProject(project)}
                  onEdit={() => onEditProject(project)}
                  onDelete={() => onDeleteProject(project)}
                  onReorder={(direction) => onReorderProject(realIndex, direction)}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
