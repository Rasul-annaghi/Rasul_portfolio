import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { computeActiveSection, computeScrollNavVisibility } from '../utils/motionMath';
import { ScrambleLink } from './ScrambleLink';

interface NavbarProps {
  ownerName: string;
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
  { id: 'certificates', href: '#certificates', label: 'Certificates' },
  { id: 'experience', href: '#experience', label: 'Experience' },
  { id: 'contact', href: '#contact', label: 'Contact' },
] as const;

export function Navbar({
  ownerName,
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
    return () => window.removeEventListener('scroll', updateOnScroll);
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
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-medium tracking-tight text-[#111111] whitespace-nowrap shrink-0 hover:text-[#1D4ED8] transition-colors"
        >
          {ownerName}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm"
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

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authBusy}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {isAdmin ? 'Sign out' : 'Sign out'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#111111] bg-white border border-[#CFCCC0] hover:border-[#111111] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {authBusy ? 'Signing in...' : 'Sign in'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5E3DA] bg-white text-[#111111] hover:border-[#111111] transition-colors"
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
        <div className="md:hidden border-t border-[#E5E3DA] bg-[#FAFAF7] px-6 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={activeSection === link.id ? 'location' : undefined}
                className={`py-3 text-base border-b border-[#E5E3DA]/70 last:border-b-0 transition-colors ${
                  activeSection === link.id
                    ? 'text-[#1D4ED8] font-medium'
                    : 'text-[#111111] hover:text-[#1D4ED8]'
                }`}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3">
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
