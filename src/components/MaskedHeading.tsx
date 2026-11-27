import { useRef } from 'react';
import { motion, useInView } from 'motion/react';

interface MaskedHeadingProps {
  id?: string;
  children: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  reducedMotion?: boolean;
}

export function MaskedHeading({
  id,
  children,
  as = 'h2',
  className = '',
  reducedMotion = false,
}: MaskedHeadingProps) {
  const Tag = as;
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 'some' });

  if (reducedMotion) {
    return (
      <Tag id={id} className={className}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag ref={containerRef} id={id} className={`overflow-hidden pb-1 -mb-1 ${className}`}>
      <motion.span
        initial={{ y: '100%', opacity: 0.001 }}
        animate={inView ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0.001 }}
        transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
        className="block will-change-transform"
      >
        {children}
      </motion.span>
    </Tag>
  );
}
