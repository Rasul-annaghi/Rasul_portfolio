import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { computeMagneticOffset } from '../utils/motionMath';

interface MagneticButtonProps {
  children: ReactNode;
  enabled: boolean;
  strength?: number;
  maxOffset?: number;
  className?: string;
}

export function MagneticButton({
  children,
  enabled,
  strength = 0.26,
  maxOffset = 9,
  className = '',
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.4 });

  if (!enabled) {
    return <div className={`inline-block ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const offset = computeMagneticOffset(
          event.clientX,
          event.clientY,
          rect,
          strength,
          maxOffset
        );
        rawX.set(offset.x);
        rawY.set(offset.y);
      }}
      onPointerLeave={() => {
        rawX.set(0);
        rawY.set(0);
      }}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
