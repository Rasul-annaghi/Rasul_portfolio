import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  aspectClassName?: string;
  className?: string;
  enabled?: boolean;
  hoverZoom?: boolean;
}

export function ParallaxImage({
  src,
  alt,
  fallbackTitle,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  enabled = true,
  hoverZoom = false,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled || !containerRef.current || !innerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        innerRef.current,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.35,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [enabled]);

  return (
    <div
      ref={containerRef}
      className={`${aspectClassName} w-full overflow-hidden bg-[#F3F2EC] relative ${className}`}
    >
      <div
        ref={innerRef}
        className={`w-full h-full will-change-transform ${
          enabled ? 'scale-[1.12]' : 'scale-100'
        }`}
      >
        <div
          className={`w-full h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
            hoverZoom ? 'group-hover:scale-[1.045]' : ''
          }`}
        >
          <SafeImage
            src={src}
            alt={alt}
            fallbackTitle={fallbackTitle}
            aspectClassName="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}
