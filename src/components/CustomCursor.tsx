import { useEffect, useRef, useState } from 'react';
import { useCursor } from '../context/CursorContext';

interface CustomCursorProps {
  enabled: boolean;
  suspended?: boolean;
}

export function CustomCursor({ enabled, suspended = false }: CustomCursorProps) {
  const { variant: ctxVariant, label: ctxLabel } = useCursor();
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const suspendedRef = useRef(suspended);
  suspendedRef.current = suspended;

  const [visible, setVisible] = useState(false);
  const [hoverMode, setHoverMode] = useState<'default' | 'interactive' | 'labeled' | 'hidden'>('default');
  const [hoverLabel, setHoverLabel] = useState('');

  // Clear stuck labels whenever a modal or dialog opens/closes
  useEffect(() => {
    setHoverMode('default');
    setHoverLabel('');
  }, [suspended]);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let running = false;
    let hasMoved = false;

    const evaluateTarget = (target: Element | null) => {
      if (!target) {
        setHoverMode('default');
        setHoverLabel('');
        return;
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setHoverMode('hidden');
        setHoverLabel('');
        return;
      }

      if (!suspendedRef.current && !target.closest('[role="dialog"]')) {
        const labeledEl = target.closest<HTMLElement>('[data-cursor-label]');
        if (labeledEl) {
          const lbl = labeledEl.getAttribute('data-cursor-label') || 'View';
          setHoverMode('labeled');
          setHoverLabel(lbl);
          return;
        }
      }

      const interactiveEl = target.closest('a, button, [role="button"], label');
      if (interactiveEl) {
        setHoverMode('interactive');
        setHoverLabel('');
        return;
      }

      setHoverMode('default');
      setHoverLabel('');
    };

    const applyPositions = () => {
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (Math.abs(mouseX - ringX) < 0.15 && Math.abs(mouseY - ringY) < 0.15) {
        ringX = mouseX;
        ringY = mouseY;
        applyPositions();
        running = false;
        rafId = 0;
        return;
      }

      applyPositions();
      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!hasMoved) {
        hasMoved = true;
        ringX = mouseX;
        ringY = mouseY;
        setVisible(true);
      }
      applyPositions();
      startLoop();
      evaluateTarget(event.target as Element | null);
    };

    const handlePointerDown = () => {
      setHoverMode((prev) => (prev === 'labeled' ? 'default' : prev));
      setHoverLabel('');
    };

    const handleScroll = () => {
      if (!hasMoved) return;
      const el = document.elementFromPoint(mouseX, mouseY);
      evaluateTarget(el);
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const handleEnter = () => {
      if (hasMoved) setVisible(true);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const effectiveMode =
    hoverMode === 'hidden'
      ? 'hidden'
      : ctxVariant === 'labeled'
        ? 'labeled'
        : hoverMode !== 'default'
          ? hoverMode
          : ctxVariant;
  const effectiveLabel = ctxLabel || hoverLabel;
  const showCursor = visible && effectiveMode !== 'hidden';

  const isLabeled = effectiveMode === 'labeled';
  const isInteractive = effectiveMode === 'interactive';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full bg-[#111111] transition-opacity duration-150 will-change-transform ${
          showCursor && !isLabeled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: isInteractive ? '6px' : '7px',
          height: isInteractive ? '6px' : '7px',
        }}
      />

      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full flex items-center justify-center transition-[width,height,background-color,border-color,opacity] duration-200 ease-out will-change-transform ${
          showCursor ? 'opacity-100' : 'opacity-0'
        } ${
          isLabeled
            ? 'w-16 h-16 bg-[#1D4ED8] text-white border border-[#1D4ED8] shadow-sm'
            : isInteractive
              ? 'w-11 h-11 bg-[#1D4ED8]/8 border border-[#1D4ED8]/60'
              : 'w-8 h-8 bg-transparent border border-[#111111]/25'
        }`}
      >
        {isLabeled && (
          <span className="text-[11px] font-medium tracking-wide select-none">
            {effectiveLabel}
          </span>
        )}
      </div>
    </div>
  );
}
