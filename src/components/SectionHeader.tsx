import type { ReactNode } from 'react';
import { MaskedHeading } from './MaskedHeading';

interface SectionHeaderProps {
  sectionNumber: string;
  eyebrow: string;
  title: string;
  headingId: string;
  reducedMotion: boolean;
  surface?: 'base' | 'subtle';
  layout?: 'inline' | 'stacked';
  meta?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({
  sectionNumber,
  eyebrow,
  title,
  headingId,
  reducedMotion,
  surface = 'base',
  layout = 'inline',
  meta,
  description,
  action,
  className = '',
}: SectionHeaderProps) {
  const numberClass = `section-outline-number shrink-0 tabular-nums ${
    surface === 'subtle' ? 'section-outline-number-subtle' : ''
  }`;

  if (layout === 'stacked') {
    return (
      <div className={`flex flex-col items-start gap-3 ${className}`}>
        <span aria-hidden="true" className={`${numberClass} block`}>
          {sectionNumber}
        </span>
        <div className="min-w-0">
          <p className="section-eyebrow mb-1.5">{eyebrow}</p>
          <MaskedHeading
            id={headingId}
            reducedMotion={reducedMotion}
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
          >
            {title}
          </MaskedHeading>
          {description && (
            <div className="mt-3 text-sm sm:text-base text-[#4B4B47] leading-relaxed">
              {description}
            </div>
          )}
          {meta && <div className="mt-4">{meta}</div>}
        </div>
        {action && <div className="mt-2">{action}</div>}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-end justify-between gap-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-6 min-w-0">
        <span aria-hidden="true" className={numberClass}>
          {sectionNumber}
        </span>
        <div className="min-w-0">
          <p className="section-eyebrow mb-1.5">{eyebrow}</p>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <MaskedHeading
              id={headingId}
              reducedMotion={reducedMotion}
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111111]"
            >
              {title}
            </MaskedHeading>
            {meta}
          </div>
          {description && (
            <div className="mt-3 text-base text-[#4B4B47] max-w-xl leading-relaxed">
              {description}
            </div>
          )}
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
