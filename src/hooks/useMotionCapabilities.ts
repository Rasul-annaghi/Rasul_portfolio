import { useEffect, useState } from 'react';

export interface MotionCapabilities {
  reducedMotion: boolean;
  isTouchDevice: boolean;
  allowFinePointerEffects: boolean;
}

function readCapabilities(): MotionCapabilities {
  if (typeof window === 'undefined') {
    return {
      reducedMotion: false,
      isTouchDevice: false,
      allowFinePointerEffects: true,
    };
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const noHover = window.matchMedia('(hover: none)').matches;
  const isTouchDevice = coarsePointer || noHover;
  return {
    reducedMotion,
    isTouchDevice,
    allowFinePointerEffects: !reducedMotion && !isTouchDevice,
  };
}

export function useMotionCapabilities(): MotionCapabilities {
  const [caps, setCaps] = useState<MotionCapabilities>(() => readCapabilities());

  useEffect(() => {
    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: coarse)');
    const hoverQuery = window.matchMedia('(hover: none)');

    const update = () => setCaps(readCapabilities());
    rmQuery.addEventListener('change', update);
    pointerQuery.addEventListener('change', update);
    hoverQuery.addEventListener('change', update);
    return () => {
      rmQuery.removeEventListener('change', update);
      pointerQuery.removeEventListener('change', update);
      hoverQuery.removeEventListener('change', update);
    };
  }, []);

  return caps;
}
