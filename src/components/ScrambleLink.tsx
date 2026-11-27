import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { computeScrambleStep } from '../utils/motionMath';

interface ScrambleLinkProps {
  href: string;
  label: string;
  active: boolean;
  enableScramble: boolean;
  onClick?: () => void;
}

export function ScrambleLink({
  href,
  label,
  active,
  enableScramble,
  onClick,
}: ScrambleLinkProps) {
  const [displayText, setDisplayText] = useState(label);
  const [hovered, setHovered] = useState(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    setDisplayText(label);
  }, [label]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerScramble = () => {
    setHovered(true);
    if (!enableScramble) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);

    const start = performance.now();
    const duration = 260;
    let tick = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      tick += 1;
      setDisplayText(computeScrambleStep(label, progress, tick));
      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplayText(label);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  const handleLeave = () => {
    setHovered(false);
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    setDisplayText(label);
  };

  return (
    <a
      href={href}
      onClick={onClick}
      onMouseEnter={triggerScramble}
      onMouseLeave={handleLeave}
      onFocus={triggerScramble}
      onBlur={handleLeave}
      aria-current={active ? 'location' : undefined}
      className={`relative inline-flex items-center py-1 whitespace-nowrap shrink-0 transition-colors ${
        active ? 'text-[#1D4ED8] font-medium' : 'text-[#4B4B47] hover:text-[#111111]'
      }`}
    >
      {/* Hidden full label holds exact width so scramble never shifts sibling links */}
      <span className="invisible pointer-events-none select-none" aria-hidden="true">
        {label}
      </span>
      <span className="absolute inset-0 flex items-center">{displayText}</span>

      {/* Wipe-in / wipe-out hover underline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#111111] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
          hovered && !active ? 'scale-x-100 origin-left' : 'scale-x-0 origin-right'
        }`}
      />

      {/* Shared active section indicator */}
      {active && (
        <motion.span
          layoutId="nav-active-indicator"
          aria-hidden="true"
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="pointer-events-none absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#1D4ED8]"
        />
      )}
    </a>
  );
}
