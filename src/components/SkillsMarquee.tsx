import { useEffect, useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { clampMarqueeSkew } from '../utils/motionMath';

interface SkillsMarqueeProps {
  skills: string[];
  reducedMotion: boolean;
}

export function SkillsMarquee({ skills, reducedMotion }: SkillsMarqueeProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 45,
    stiffness: 320,
  });

  const skewX = useTransform(smoothVelocity, (v) => clampMarqueeSkew(v, 5));
  const directionRef = useRef<number>(1);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = Boolean(entry?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useAnimationFrame((_t, delta) => {
    if (reducedMotion || !isVisibleRef.current || !trackRef.current) return;
    const velocity = smoothVelocity.get();
    if (velocity < -10) {
      directionRef.current = -1;
    } else if (velocity > 10) {
      directionRef.current = 1;
    }

    const baseSpeed = 28; // px per second
    const boost = Math.min(260, Math.abs(velocity) * 0.14);
    const moveBy = directionRef.current * (baseSpeed + boost) * (delta / 1000);

    const halfWidth = trackRef.current.scrollWidth / 2;
    if (halfWidth <= 0) return;

    let next = baseX.get() - moveBy;
    if (next <= -halfWidth) {
      next += halfWidth;
    } else if (next >= 0) {
      next -= halfWidth;
    }
    baseX.set(next);
  });

  if (skills.length === 0) return null;

  if (reducedMotion) {
    return (
      <div className="mb-12 py-4 border-y border-[#E5E3DA] overflow-x-auto">
        <p className="text-sm text-[#4B4B47] whitespace-nowrap">
          {skills.join('  ·  ')}
        </p>
      </div>
    );
  }

  const repeated = [...skills, ...skills, ...skills, ...skills];

  return (
    <div
      ref={containerRef}
      aria-label="Technology overview strip"
      className="mb-12 py-5 border-y border-[#E5E3DA] overflow-hidden select-none"
      style={{
        maskImage:
          'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
      }}
    >
      <motion.div
        ref={trackRef}
        style={{ x: baseX, skewX }}
        className="flex items-center gap-8 w-max will-change-transform"
      >
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8 shrink-0">
            <span className="font-display text-xl sm:text-2xl text-[#111111]/85 tracking-tight whitespace-nowrap">
              {item}
            </span>
            <span aria-hidden="true" className="text-[#1D4ED8]/60 text-sm">
              /
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
