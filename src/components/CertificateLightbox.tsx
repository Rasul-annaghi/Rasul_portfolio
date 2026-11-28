import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { CertificateItem } from '../types/portfolio';
import { getInitials, isSafeExternalUrl } from '../utils/portfolioLogic';
import { SafeImage } from './SafeImage';

interface CertificateLightboxProps {
  certificate: CertificateItem | null;
  reducedMotion: boolean;
  onClose: () => void;
}

export function CertificateLightbox({
  certificate,
  reducedMotion,
  onClose,
}: CertificateLightboxProps) {
  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [certificate, onClose]);

  const hasImage = Boolean(certificate?.imageUrl.trim());

  return (
    <AnimatePresence>
      {certificate && (
        <motion.div
          key="cert-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111111]/45 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            layoutId={reducedMotion ? undefined : `cert-card-${certificate.id}`}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAFAF7] border border-[#E5E3DA] rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-[#E5E3DA]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B6B65] font-mono tabular-nums">
                <span>{certificate.category}</span>
                <span aria-hidden="true">·</span>
                <span>{certificate.date}</span>
                {certificate.isPlaceholder && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-[#1D4ED8] font-medium">Placeholder</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate lightbox"
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5E3DA] bg-white text-[#111111] hover:border-[#111111] transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {hasImage ? (
                <motion.div
                  layoutId={reducedMotion ? undefined : `cert-image-${certificate.id}`}
                  className="rounded-xl overflow-hidden border border-[#E5E3DA]"
                >
                  <SafeImage
                    src={certificate.imageUrl}
                    alt={`${certificate.title} credential full view`}
                    fallbackTitle={certificate.title}
                    aspectClassName="aspect-[4/3]"
                  />
                </motion.div>
              ) : (
                <div className="rounded-xl border border-[#E5E3DA] bg-[#F3F2EC] p-8 flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E5E3DA] flex items-center justify-center font-display font-bold text-2xl text-[#111111] shrink-0">
                    {getInitials(certificate.issuer || certificate.title)}
                  </div>
                  <div>
                    <p className="section-eyebrow">Credential</p>
                    <p className="mt-1 text-sm text-[#4B4B47]">
                      Issued by {certificate.issuer} · {certificate.date}
                    </p>
                  </div>
                </div>
              )}

              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 }}
                className="mt-6"
              >
                <h2
                  id="cert-lightbox-title"
                  className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#111111]"
                >
                  {certificate.title}
                </h2>
                <p className="mt-2 text-base text-[#4B4B47]">{certificate.issuer}</p>

                <div className="mt-6 pt-5 border-t border-[#E5E3DA] flex flex-wrap items-center justify-between gap-4">
                  {isSafeExternalUrl(certificate.credentialUrl) ? (
                    <a
                      href={certificate.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      View credential
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-xs text-[#6B6B65]">Verification link not added yet</span>
                  )}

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
