import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  reducedMotion,
  onClose,
}: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const paragraphs = project
    ? project.description
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111111]/45 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            layoutId={reducedMotion ? undefined : `project-card-${project.id}`}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#FAFAF7] border border-[#E5E3DA] rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-[#E5E3DA]">
              <div className="flex items-center gap-2 text-xs text-[#6B6B65] tabular-nums">
                <span>{project.year}</span>
                <span aria-hidden="true">·</span>
                <span>{project.role}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5E3DA] bg-white text-[#111111] hover:border-[#111111] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <h2
                id="project-detail-title"
                className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]"
              >
                {project.title}
              </h2>

              {project.tags.length > 0 && (
                <p className="mt-3 text-sm text-[#6B6B65]">{project.tags.join(' · ')}</p>
              )}

              <motion.div
                layoutId={reducedMotion ? undefined : `project-image-${project.id}`}
                className="mt-6 rounded-xl overflow-hidden border border-[#E5E3DA]"
              >
                <SafeImage
                  src={project.imageUrl}
                  alt={`${project.title} full view`}
                  fallbackTitle={project.title}
                  aspectClassName="aspect-[16/10]"
                />
              </motion.div>

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 }}
              >
                <div className="mt-8 space-y-4 text-base text-[#4B4B47] leading-[1.7]">
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {project.highlights.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-[#E5E3DA]">
                    <h3 className="font-sans text-sm font-semibold text-[#111111] mb-4">
                      Key engineering highlights
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[#4B4B47] leading-relaxed list-disc pl-5">
                      {project.highlights.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-8 pt-6 border-t border-[#E5E3DA] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {isSafeExternalUrl(project.liveUrl) && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Visit live site
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}

                    {isSafeExternalUrl(project.githubUrl) && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        View GitHub repository
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-[#4B4B47] hover:text-[#111111] transition-colors"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
