import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface PreloaderProps {
  name: string;
  reducedMotion: boolean;
  onComplete: () => void;
}

function shouldSkipPreloader(reducedMotion: boolean): boolean {
  if (reducedMotion || typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export function Preloader({ name, reducedMotion, onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState<boolean>(() => !shouldSkipPreloader(reducedMotion));

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 950);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, onComplete]);

  const letters = Array.from(name || 'Rasul');

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="portfolio-preloader"
          aria-hidden="true"
          initial={{ y: '0%' }}
          exit={{
            y: '-100%',
            transition: {
              duration: 0.68,
              ease: [0.76, 0, 0.24, 1],
            },
          }}
          className="fixed inset-0 z-[70] bg-[#FAFAF7] flex flex-col items-center justify-center border-b border-[#E5E3DA] select-none pointer-events-auto"
        >
          <div className="overflow-hidden px-4 py-2">
            <div className="flex items-baseline font-display text-5xl sm:text-7xl tracking-[-0.03em] text-[#111111]">
              {letters.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ y: '110%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.52,
                    delay: 0.06 + idx * 0.055,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block will-change-transform"
                >
                  {char === ' ' ? '\u00A0' : char}
                </motion.span>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 h-[1px] w-24 origin-left bg-[#1D4ED8]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
