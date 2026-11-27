import { lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, Edit3 } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { MagneticButton } from './MagneticButton';

const HeroDotField = lazy(() => import('./HeroDotField'));

interface HeroSectionProps {
  profile: SiteProfile;
  editMode: boolean;
  introReady: boolean;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onEditProfile: () => void;
}

export function HeroSection({
  profile,
  editMode,
  introReady,
  allowFinePointerEffects,
  reducedMotion,
  onEditProfile,
}: HeroSectionProps) {
  const roleWords = profile.role.split(/\s+/).filter(Boolean);
  const nameWords = profile.name.split(/\s+/).filter(Boolean);
  const shouldAnimate = introReady && !reducedMotion;

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32 border-b border-[#E5E3DA]"
    >
      {allowFinePointerEffects && (
        <Suspense fallback={null}>
          <HeroDotField />
        </Suspense>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="max-w-3xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={shouldAnimate || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.55, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
              className="text-sm font-medium text-[#4B4B47] tracking-wide"
            >
              {profile.university}
            </motion.p>
            {editMode && (
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 hover:border-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                Edit hero
              </button>
            )}
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-normal tracking-[-0.025em] leading-[1.06] text-[#111111]">
            {nameWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.22em] last:mr-0 pb-1 -mb-1"
              >
                <motion.span
                  initial={reducedMotion ? false : { y: '108%', opacity: 0.001 }}
                  animate={
                    shouldAnimate || reducedMotion
                      ? { y: '0%', opacity: 1 }
                      : { y: '108%', opacity: 0.001 }
                  }
                  transition={{
                    duration: 0.72,
                    delay: 0.08 + idx * 0.07,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block will-change-transform"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="mt-5 text-xl sm:text-2xl font-normal text-[#111111] leading-snug tracking-[-0.01em] max-w-2xl">
            {roleWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0 pb-0.5 -mb-0.5"
              >
                <motion.span
                  initial={reducedMotion ? false : { y: '110%', opacity: 0.001 }}
                  animate={
                    shouldAnimate || reducedMotion
                      ? { y: '0%', opacity: 1 }
                      : { y: '110%', opacity: 0.001 }
                  }
                  transition={{
                    duration: 0.62,
                    delay: 0.16 + idx * 0.038,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block will-change-transform"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </p>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={
              shouldAnimate || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
            }
            transition={{ duration: 0.65, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-base sm:text-lg text-[#4B4B47] leading-relaxed max-w-2xl"
          >
            {profile.heroIntro}
          </motion.p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={
              shouldAnimate || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
            }
            transition={{ duration: 0.6, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <MagneticButton enabled={allowFinePointerEffects}>
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                View work
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </MagneticButton>

            <MagneticButton enabled={allowFinePointerEffects}>
              <a
                href="#contact"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Contact
              </a>
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
