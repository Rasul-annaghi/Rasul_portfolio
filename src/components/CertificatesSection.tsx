import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { ArrowDown, ArrowUp, ArrowUpRight, Edit3, Plus, Trash2 } from 'lucide-react';
import type { CertificateItem } from '../types/portfolio';
import {
  filterCertificates,
  getCertificateFilterOptions,
  getInitials,
  isSafeExternalUrl,
} from '../utils/portfolioLogic';
import { computeTiltTransform } from '../utils/motionMath';
import { AnimatedCounter } from './AnimatedCounter';
import { ParallaxImage } from './ParallaxImage';
import { SectionHeader } from './SectionHeader';

interface CertificatesSectionProps {
  certificates: CertificateItem[];
  editMode: boolean;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onSelectCertificate: (cert: CertificateItem) => void;
  onAddCertificate: () => void;
  onEditCertificate: (cert: CertificateItem) => void;
  onDeleteCertificate: (cert: CertificateItem) => void;
  onReorderCertificate: (index: number, direction: 'up' | 'down') => void;
}

interface CertificateCardProps {
  cert: CertificateItem;
  index: number;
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

function CertificateCard({
  cert,
  index,
  realIndex,
  total,
  editMode,
  allowFinePointerEffects,
  reducedMotion,
  onSelect,
  onEdit,
  onDelete,
  onReorder,
}: CertificateCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawRx, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 220, damping: 24 });

  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.52), rgba(29, 78, 216, 0.05) 45%, transparent 75%)`;

  const enableTilt = allowFinePointerEffects && !editMode;
  const hasImage = Boolean(cert.imageUrl.trim());
  const initials = getInitials(cert.issuer || cert.title);

  return (
    <motion.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        layout: { type: 'spring', stiffness: 320, damping: 32 },
        duration: 0.52,
        delay: reducedMotion ? 0 : (index % 3) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      style={{ perspective: enableTilt ? 1000 : undefined }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        layoutId={reducedMotion ? undefined : `cert-card-${cert.id}`}
        style={enableTilt ? { rotateX, rotateY, transformStyle: 'preserve-3d' } : undefined}
        onPointerMove={(e) => {
          if (!enableTilt || e.pointerType !== 'mouse' || !cardRef.current) return;
          const rect = cardRef.current.getBoundingClientRect();
          const tilt = computeTiltTransform(e.clientX, e.clientY, rect, 6);
          rawRx.set(tilt.rotateX);
          rawRy.set(tilt.rotateY);
          glareX.set(tilt.glareX);
          glareY.set(tilt.glareY);
        }}
        onPointerEnter={() => {
          if (enableTilt) setHovered(true);
        }}
        onPointerLeave={() => {
          setHovered(false);
          rawRx.set(0);
          rawRy.set(0);
          glareX.set(50);
          glareY.set(50);
        }}
        className="group relative h-full bg-white border border-[#E5E3DA] hover:border-[#CFCCC0] rounded-xl overflow-hidden flex flex-col transition-colors will-change-transform"
      >
        {enableTilt && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBg }}
            className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-200 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {hasImage ? (
          <button
            type="button"
            onClick={onSelect}
            aria-label={`Inspect ${cert.title}`}
            data-cursor-label={editMode ? undefined : 'Inspect'}
            className="text-left block w-full border-b border-[#E5E3DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-inset"
          >
            <motion.div layoutId={reducedMotion ? undefined : `cert-image-${cert.id}`}>
              <ParallaxImage
                src={cert.imageUrl}
                alt={`${cert.title} credential preview`}
                fallbackTitle={cert.title}
                enabled={!reducedMotion}
                hoverZoom={!reducedMotion}
              />
            </motion.div>
          </button>
        ) : null}

        <div className="p-6 flex flex-col flex-1 relative z-10">
          <div className="flex items-start gap-4">
            {!hasImage && (
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-xl border border-[#E5E3DA] bg-[#F3F2EC] shrink-0 flex items-center justify-center font-display font-bold text-base text-[#111111]"
              >
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6B65] font-mono tabular-nums mb-2">
                <span>{cert.category}</span>
                <span aria-hidden="true">·</span>
                <span>{cert.date}</span>
                {cert.isPlaceholder && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-[#1D4ED8] font-medium">Placeholder</span>
                  </>
                )}
              </div>

              <h3 className="font-display text-xl font-medium tracking-tight text-[#111111] leading-snug">
                <button
                  type="button"
                  onClick={onSelect}
                  data-cursor-label={editMode ? undefined : 'Inspect'}
                  className="text-left hover:text-[#1D4ED8] transition-colors"
                >
                  {cert.title}
                </button>
              </h3>

              <p className="mt-2 text-sm text-[#4B4B47]">{cert.issuer}</p>
            </div>
          </div>

          <div className="mt-auto pt-5">
            <div className="pt-4 border-t border-[#E5E3DA] flex items-center justify-between gap-3">
              {isSafeExternalUrl(cert.credentialUrl) ? (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
                >
                  View credential
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onSelect}
                  className="text-xs font-medium text-[#4B4B47] hover:text-[#1D4ED8] transition-colors"
                >
                  View details
                </button>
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
                  disabled={realIndex <= 0}
                  aria-label={`Move ${cert.title} earlier`}
                  className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onReorder('down')}
                  disabled={realIndex >= total - 1}
                  aria-label={`Move ${cert.title} later`}
                  className="p-1.5 rounded border border-[#E5E3DA] text-[#4B4B47] hover:text-[#111111] hover:border-[#111111] disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={`Edit ${cert.title}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] border border-[#1D4ED8]/30 rounded hover:border-[#1D4ED8]"
                >
                  <Edit3 className="w-3 h-3" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={`Delete ${cert.title}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#991B1B] border border-[#991B1B]/25 rounded hover:border-[#991B1B]"
                >
                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.article>
  );
}

export function CertificatesSection({
  certificates,
  editMode,
  allowFinePointerEffects,
  reducedMotion,
  onSelectCertificate,
  onAddCertificate,
  onEditCertificate,
  onDeleteCertificate,
  onReorderCertificate,
}: CertificatesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedIssuer, setSelectedIssuer] = useState('all');

  const filterOptions = useMemo(
    () => getCertificateFilterOptions(certificates),
    [certificates]
  );

  const categoryOptions = useMemo(
    () => filterOptions.filter((opt) => opt.type === 'all' || opt.type === 'category'),
    [filterOptions]
  );

  const issuerOptions = useMemo(
    () => filterOptions.filter((opt) => opt.type === 'issuer'),
    [filterOptions]
  );

  const activeCategory = categoryOptions.some((opt) => opt.value === selectedCategory)
    ? selectedCategory
    : 'all';
  const activeIssuer =
    selectedIssuer === 'all' || issuerOptions.some((opt) => opt.value === selectedIssuer)
      ? selectedIssuer
      : 'all';

  const visibleCertificates = useMemo(() => {
    const byCategory = filterCertificates(certificates, activeCategory);
    return filterCertificates(byCategory, activeIssuer);
  }, [certificates, activeCategory, activeIssuer]);

  const showFilters = categoryOptions.length > 2 || issuerOptions.length > 1;

  return (
    <section
      id="certificates"
      aria-labelledby="certificates-heading"
      className="py-20 sm:py-28 bg-[#F3F2EC]/70 bg-pattern-grid border-b border-[#E5E3DA]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <SectionHeader
          sectionNumber="06"
          eyebrow="Credentials"
          title="Certifications"
          headingId="certificates-heading"
          surface="subtle"
          reducedMotion={reducedMotion}
          className="mb-10"
          meta={
            <span className="text-xs text-[#6B6B65]">
              <AnimatedCounter
                value={visibleCertificates.length}
                padZero
                reducedMotion={reducedMotion}
              />{' '}
              {visibleCertificates.length === 1 ? 'credential' : 'credentials'}
            </span>
          }
          description="Completed coursework and verified credentials."
          action={
            editMode ? (
              <button
                type="button"
                onClick={onAddCertificate}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add certificate
              </button>
            ) : undefined
          }
        />

        {showFilters && (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div
              role="group"
              aria-label="Filter certificates by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E3DA] rounded-lg max-w-full"
            >
              {categoryOptions.map((option) => {
                const isActive = activeCategory === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(option.value)}
                    className={`relative px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive ? 'text-[#111111]' : 'text-[#4B4B47] hover:text-[#111111]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : 'cert-category-pill'}
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 bg-[#F3F2EC] rounded-md"
                      />
                    )}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>

            {issuerOptions.length > 1 && (
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="certificate-issuer-filter"
                  className="text-xs font-medium text-[#6B6B65] whitespace-nowrap"
                >
                  Issuer
                </label>
                <select
                  id="certificate-issuer-filter"
                  value={activeIssuer}
                  onChange={(e) => setSelectedIssuer(e.target.value)}
                  className="px-3 py-2 text-xs sm:text-sm bg-white border border-[#E5E3DA] hover:border-[#CFCCC0] rounded-lg text-[#111111] transition-colors"
                >
                  <option value="all">All issuers</option>
                  {issuerOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {visibleCertificates.length === 0 ? (
          <div className="bg-white border border-[#E5E3DA] rounded-xl p-10 text-center">
            <p className="text-sm text-[#4B4B47]">
              No certificates match the selected filter.
            </p>
          </div>
        ) : (
          <motion.div
            layout={!reducedMotion}
            data-testid="certificates-grid"
            className={`grid grid-cols-1 md:grid-cols-2 ${
              visibleCertificates.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
            } gap-8`}
          >
            <AnimatePresence mode="popLayout">
              {visibleCertificates.map((cert, index) => {
                const realIndex = certificates.findIndex((c) => c.id === cert.id);
                return (
                  <CertificateCard
                    key={cert.id}
                    cert={cert}
                    index={index}
                    realIndex={realIndex}
                    total={certificates.length}
                    editMode={editMode}
                    allowFinePointerEffects={allowFinePointerEffects}
                    reducedMotion={reducedMotion}
                    onSelect={() => onSelectCertificate(cert)}
                    onEdit={() => onEditCertificate(cert)}
                    onDelete={() => onDeleteCertificate(cert)}
                    onReorder={(direction) => onReorderCertificate(realIndex, direction)}
                  />
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
