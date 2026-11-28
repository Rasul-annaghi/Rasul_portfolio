import { motion } from 'motion/react';
import { Edit3 } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { SectionHeader } from './SectionHeader';

interface AboutSectionProps {
  profile: SiteProfile;
  editMode: boolean;
  reducedMotion: boolean;
  onEditProfile: () => void;
}

export function AboutSection({
  profile,
  editMode,
  reducedMotion,
  onEditProfile,
}: AboutSectionProps) {
  const paragraphs = profile.aboutBio
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const facts = [
    { label: 'Location', value: profile.location },
    { label: 'Education', value: profile.university },
    { label: 'Languages', value: profile.languages || 'Azerbaijani, English, Turkish' },
    { label: 'Focus', value: profile.focus },
  ].filter((f) => f.value.trim().length > 0);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 sm:py-28 bg-[#FAFAF7] border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4">
            <SectionHeader
              sectionNumber="01"
              eyebrow="About"
              title="Background & approach"
              headingId="about-heading"
              layout="stacked"
              reducedMotion={reducedMotion}
              action={
                editMode ? (
                  <button
                    type="button"
                    onClick={onEditProfile}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 hover:border-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Edit bio &amp; facts
                  </button>
                ) : undefined
              }
            />
          </div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 lg:pt-8"
          >
            <div className="space-y-5 text-base sm:text-[1.0625rem] text-[#4B4B47] leading-[1.7] max-w-[66ch]">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>
        </div>

        <dl className="mt-14 pt-10 border-t border-[#E5E3DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {facts.map((fact, idx) => (
            <motion.div
              key={fact.label}
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.5,
                delay: reducedMotion ? 0 : idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-white border border-[#E5E3DA] rounded-xl p-5"
            >
              <dt className="section-eyebrow mb-1.5">{fact.label}</dt>
              <dd className="text-sm sm:text-[0.9375rem] font-medium text-[#111111] leading-snug">
                {fact.value}
              </dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}
