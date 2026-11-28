import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Edit3, Github, Linkedin, Mail } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { getInitials, isSafeExternalUrl } from '../utils/portfolioLogic';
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
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    setPhotoError(false);
  }, [profile.photoUrl]);

  const roleWords = profile.role.split(/\s+/).filter(Boolean);
  const nameWords = profile.name.split(/\s+/).filter(Boolean);
  const shouldAnimate = introReady && !reducedMotion;

  const hasValidCv = isSafeExternalUrl(profile.cvUrl);
  const hasPhoto = Boolean(profile.photoUrl.trim()) && !photoError;
  const initials = getInitials(profile.name);

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-[#E5E3DA]"
    >
      {allowFinePointerEffects && (
        <Suspense fallback={null}>
          <HeroDotField />
        </Suspense>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left column: Headline, intro, CTAs, social icons */}
          <div className="lg:col-span-7">
            {editMode && (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={onEditProfile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 hover:border-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit hero, photo &amp; links
                </button>
              </div>
            )}

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.5rem] font-semibold tracking-[-0.03em] leading-[1.03] text-[#111111]">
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
                      delay: 0.06 + idx * 0.07,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="inline-block will-change-transform"
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <p className="mt-5 text-lg sm:text-2xl font-medium text-[#4B4B47] leading-snug tracking-[-0.015em] max-w-2xl">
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
                      delay: 0.16 + idx * 0.035,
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
              transition={{ duration: 0.65, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 text-base sm:text-lg text-[#4B4B47] leading-relaxed max-w-xl"
            >
              {profile.heroIntro}
            </motion.p>

            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={
                shouldAnimate || reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
              }
              transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton enabled={allowFinePointerEffects}>
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  View projects
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </MagneticButton>

              {hasValidCv ? (
                <MagneticButton enabled={allowFinePointerEffects}>
                  <a
                    href={profile.cvUrl.trim()}
                    download="Rasul_Annaghi_CV.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-6 py-3 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Download CV
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </MagneticButton>
              ) : (
                <button
                  type="button"
                  disabled
                  title="CV PDF pending upload — set CV URL in Admin"
                  className="inline-flex items-center justify-center gap-1.5 px-6 py-3 text-sm font-medium text-[#6B6B65] bg-[#F3F2EC] border border-[#E5E3DA] rounded-lg whitespace-nowrap shrink-0 cursor-not-allowed"
                >
                  Download CV
                  <ArrowUpRight className="w-4 h-4 opacity-50" aria-hidden="true" />
                </button>
              )}

              <div
                aria-label="Social links"
                className="flex items-center gap-1 sm:ml-2"
              >
                {isSafeExternalUrl(profile.githubUrl) && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    title="GitHub"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#4B4B47] hover:text-[#1D4ED8] hover:bg-white border border-transparent hover:border-[#E5E3DA] transition-colors"
                  >
                    <Github className="w-[18px] h-[18px]" aria-hidden="true" />
                  </a>
                )}

                {isSafeExternalUrl(profile.linkedinUrl) && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    title="LinkedIn"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#4B4B47] hover:text-[#1D4ED8] hover:bg-white border border-transparent hover:border-[#E5E3DA] transition-colors"
                  >
                    <Linkedin className="w-[18px] h-[18px]" aria-hidden="true" />
                  </a>
                )}

                {profile.email.trim() && (
                  <a
                    href={`mailto:${profile.email.trim()}`}
                    aria-label="Email"
                    title={profile.email.trim()}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#4B4B47] hover:text-[#1D4ED8] hover:bg-white border border-transparent hover:border-[#E5E3DA] transition-colors"
                  >
                    <Mail className="w-[18px] h-[18px]" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>

          {/* Right column: Responsive rounded portrait frame with subtle reveal */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={
              shouldAnimate || reducedMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 20, scale: 0.97 }
            }
            transition={{ duration: 0.72, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-start lg:justify-end"
          >
            <div className="relative w-full max-w-[270px] sm:max-w-[310px] lg:max-w-[340px]">
              {/* Subtle offset architectural frame */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-[#CFCCC0] pointer-events-none"
              />
              <div className="relative aspect-[4/5] w-full rounded-2xl border border-[#CFCCC0] bg-[#F3F2EC] overflow-hidden shadow-xs">
                {hasPhoto ? (
                  <img
                    src={profile.photoUrl}
                    alt={`Portrait of ${profile.name.trim() || 'Rasul Annaghi'}`}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`${profile.name.trim() || 'Rasul Annaghi'} initials portrait`}
                    className="w-full h-full flex flex-col justify-between select-none p-7 bg-[#F3F2EC]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-6 h-px bg-[#111111]/25" aria-hidden="true" />
                      <span className="w-2 h-2 rounded-full bg-[#1D4ED8]/75" aria-hidden="true" />
                    </div>
                    <div className="flex items-center justify-center">
                      <span className="font-display font-bold text-7xl text-[#111111] tracking-tight leading-none">
                        {initials}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-[#E5E3DA] text-center">
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6B6B65]">
                        {profile.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
