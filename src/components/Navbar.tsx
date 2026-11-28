import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { computeActiveSection, computeScrollNavVisibility } from '../utils/motionMath';
import { isSafeExternalUrl } from '../utils/portfolioLogic';
import { ScrambleLink } from './ScrambleLink';

interface NavbarProps {
  ownerName: string;
  cvUrl: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  editMode: boolean;
  authBusy: boolean;
  allowFinePointerEffects: boolean;
  reducedMotion: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS = [
  { id: 'about', href: '#about', label: 'About' },
  { id: 'projects', href: '#projects', label: 'Projects' },
  { id: 'github', href: '#github', label: 'GitHub' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'achievements', href: '#achievements', label: 'Achievements' },
  { id: 'certificates', href: '#certificates', label: 'Certifications' },
  { id: 'skills', href: '#skills', label: 'Skills' },
  { id: 'contact', href: '#contact', label: 'Contact' },
] as const;

export function Navbar({
  ownerName,
  cvUrl,
  isSignedIn,
  isAdmin,
  editMode,
  authBusy,
  allowFinePointerEffects,
  reducedMotion,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const lastScrollYRef = useRef<number>(0);

  const hasValidCv = isSafeExternalUrl(cvUrl);

  useEffect(() => {
    const updateOnScroll = () => {
      const currentY = window.scrollY;
      setHidden((prev) =>
        computeScrollNavVisibility(currentY, lastScrollYRef.current, prev, 110, 6)
      );
      lastScrollYRef.current = currentY;

      if (currentY < 160) {
        setActiveSection('');
        return;
      }

      const nearBottom =
        currentY + window.innerHeight >= document.documentElement.scrollHeight - 28;
      if (nearBottom) {
        setActiveSection('contact');
        return;
      }

      const bounds: Array<{ id: string; top: number; bottom: number }> = [];
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        bounds.push({ id: link.id, top: rect.top, bottom: rect.bottom });
      }

      setActiveSection(computeActiveSection(bounds, 160));
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateOnScroll);
      window.removeEventListener('resize', updateOnScroll);
    };
  }, []);

  const isNavHidden = hidden && !mobileMenuOpen && !editMode && !reducedMotion;

  return (
    <motion.header
      initial={false}
      animate={{ y: isNavHidden ? '-100%' : '0%' }}
      transition={{
        duration: reducedMotion ? 0 : 0.34,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="sticky top-0 z-40 bg-[#FAFAF7]/95 backdrop-blur-sm border-b border-[#E5E3DA] will-change-transform"
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#111111] whitespace-nowrap shrink-0 hover:text-[#1D4ED8] transition-colors"
        >
          {ownerName}
        </a>

        {/* Zone 2: Section navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 text-[13px]"
        >
          {NAV_LINKS.map((link) => (
            <ScrambleLink
              key={link.href}
              href={link.href}
              label={link.label}
              active={activeSection === link.id}
              enableScramble={allowFinePointerEffects}
            />
          ))}
        </nav>

        {/* Zone 3: CV link + Auth action + Mobile trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {hasValidCv ? (
            <a
              href={cvUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              CV
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span
              aria-disabled="true"
              title="CV file pending upload — set CV URL in Admin"
              className="hidden sm:inline-flex items-center justify-center gap-1 px-3.5 py-1.5 text-xs font-medium text-[#6B6B65] bg-[#F3F2EC] border border-[#E5E3DA] rounded-lg whitespace-nowrap shrink-0 cursor-not-allowed"
            >
              CV
            </span>
          )}

          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-medium text-[#4B4B47] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isAdmin ? 'Sign out' : 'Sign out'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-medium text-[#4B4B47] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {authBusy ? 'Signing in...' : 'Sign in'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5E3DA] bg-white text-[#111111] hover:border-[#111111] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5E3DA] bg-[#FAFAF7] px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={activeSection === link.id ? 'location' : undefined}
                className={`py-2.5 text-base border-b border-[#E5E3DA]/70 last:border-b-0 transition-colors ${
                  activeSection === link.id
                    ? 'text-[#1D4ED8] font-medium'
                    : 'text-[#111111] hover:text-[#1D4ED8]'
                }`}
              >
                {link.label}
              </a>
            ))}

            <div className="pt-3 flex flex-col gap-2.5">
              {hasValidCv ? (
                <a
                  href={cvUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors"
                >
                  Download CV
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  title="CV file pending upload — set CV URL in Admin"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 text-sm font-medium text-[#6B6B65] bg-[#F3F2EC] border border-[#E5E3DA] rounded-lg cursor-not-allowed"
                >
                  CV (upload pending)
                </span>
              )}

              {isSignedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  disabled={authBusy}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111] transition-colors"
                >
                  Sign out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignIn();
                  }}
                  disabled={authBusy}
                  className="w-full py-2.5 px-4 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] rounded-lg hover:border-[#111111] transition-colors"
                >
                  {authBusy ? 'Signing in...' : 'Sign in'}
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </motion.header>
  );
}
