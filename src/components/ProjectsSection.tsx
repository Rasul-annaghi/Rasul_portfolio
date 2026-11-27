import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowDown, ArrowUp, ArrowUpRight, Edit3, Plus, Trash2 } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { computeTiltTransform } from '../utils/motionMath';
import { AnimatedCounter } from './AnimatedCounter';
import { MaskedHeading } from './MaskedHeading';
import { ParallaxImage } from './ParallaxImage';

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
  index: number;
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
  index,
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

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.62,
        delay: reducedMotion ? 0 : (index % 3) * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="h-full"
    >
      <motion.article
        layoutId={reducedMotion ? undefined : `project-card-${project.id}`}
        className="group h-full bg-white border border-[#E5E3DA] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#CFCCC0] will-change-transform"
      >
      <div style={{ perspective: enableMediaTilt ? 900 : undefined }} className="overflow-hidden border-b border-[#E5E3DA]">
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
          className="text-left block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-inset will-change-transform"
        >
          <motion.div layoutId={reducedMotion ? undefined : `project-image-${project.id}`}>
            <ParallaxImage
              src={project.imageUrl}
              alt={`${project.title} preview`}
              fallbackTitle={project.title}
              enabled={!reducedMotion}
              hoverZoom={!reducedMotion}
            />
          </motion.div>
        </motion.button>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-[#6B6B65] tabular-nums mb-2">
          <span>{project.year}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{project.role}</span>
        </div>

        <h3 className="font-display text-2xl font-normal tracking-tight text-[#111111]">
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
          <p className="mt-5 text-xs text-[#6B6B65] leading-relaxed">
            {project.tags.join(' · ')}
          </p>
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
                className="inline-flex items-center gap-1 text-[#111111] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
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
                className="inline-flex items-center gap-1 text-[#111111] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
              >
                GitHub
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
                disabled={index === 0}
                aria-label={`Move ${project.title} earlier`}
                className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onReorder('down')}
                disabled={index === total - 1}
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
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-20 sm:py-28 border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-baseline gap-4">
              <MaskedHeading
                id="projects-heading"
                reducedMotion={reducedMotion}
                className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]"
              >
                Selected work
              </MaskedHeading>
              <span className="text-xs text-[#6B6B65]">
                <AnimatedCounter value={projects.length} padZero reducedMotion={reducedMotion} />{' '}
                {projects.length === 1 ? 'project' : 'projects'}
              </span>
            </div>
            <p className="mt-3 text-base text-[#4B4B47] max-w-xl">
              Full-stack applications and collaborative hackathon builds. Select any project to inspect details.
            </p>
          </div>

          {editMode && (
            <button
              type="button"
              onClick={onAddProject}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add project
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="bg-white border border-[#E5E3DA] rounded-xl p-10 text-center">
            <p className="text-sm text-[#4B4B47]">No projects published yet.</p>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                total={projects.length}
                editMode={editMode}
                allowFinePointerEffects={allowFinePointerEffects}
                reducedMotion={reducedMotion}
                onSelect={() => onSelectProject(project)}
                onEdit={() => onEditProject(project)}
                onDelete={() => onDeleteProject(project)}
                onReorder={(direction) => onReorderProject(index, direction)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
