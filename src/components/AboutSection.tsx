import { motion } from 'motion/react';
import { Edit3 } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { MaskedHeading } from './MaskedHeading';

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
    { label: 'University', value: profile.university },
    { label: 'Location', value: profile.location },
    { label: 'Focus', value: profile.focus },
    { label: 'Long-term direction', value: profile.longTermInterest },
  ];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-20 sm:py-28 border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-4 flex items-start justify-between lg:flex-col lg:justify-start gap-4">
            <MaskedHeading
              id="about-heading"
              reducedMotion={reducedMotion}
              className="font-display text-3xl sm:text-4xl font-normal tracking-tight text-[#111111]"
            >
              About
            </MaskedHeading>
            {editMode && (
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-[#1D4ED8]/30 hover:border-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                Edit bio & facts
              </button>
            )}
          </div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            <div className="space-y-5 text-base sm:text-[1.0625rem] text-[#4B4B47] leading-[1.7] max-w-[66ch]">
              {paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </motion.div>
        </div>

        <dl className="mt-14 pt-10 border-t border-[#E5E3DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
            >
              <dt className="text-xs font-medium text-[#6B6B65] mb-1.5">{fact.label}</dt>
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
