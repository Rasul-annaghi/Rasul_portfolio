import { useEffect, useRef } from 'react';
import { computeFieldDisplacement } from '../utils/motionMath';

interface DotPoint {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
}

export default function HeroDotField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dots: DotPoint[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let isVisible = true;
    let rafId = 0;
    let running = false;

    const spacing = 30;
    const radius = 155;
    const strength = 16;

    const buildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = offsetX + c * spacing;
          const y = offsetY + r * spacing;
          dots.push({ baseX: x, baseY: y, x, y });
        }
      }
      drawFrame(true);
    };

    const drawFrame = (singlePass = false) => {
      ctx.clearRect(0, 0, width, height);
      let anyMoving = false;

      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        let targetX = dot.baseX;
        let targetY = dot.baseY;
        let proximity = 0;

        if (pointerActive) {
          const disp = computeFieldDisplacement(
            dot.baseX,
            dot.baseY,
            pointerX,
            pointerY,
            radius,
            strength
          );
          targetX += disp.x;
          targetY += disp.y;
          if (disp.x !== 0 || disp.y !== 0) {
            const dist = Math.hypot(dot.baseX - pointerX, dot.baseY - pointerY);
            proximity = Math.max(0, 1 - dist / radius);
          }
        }

        dot.x += (targetX - dot.x) * 0.14;
        dot.y += (targetY - dot.y) * 0.14;

        if (Math.abs(targetX - dot.x) > 0.08 || Math.abs(targetY - dot.y) > 0.08) {
          anyMoving = true;
        } else {
          dot.x = targetX;
          dot.y = targetY;
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, proximity > 0.2 ? 1.55 : 1.15, 0, Math.PI * 2);
        if (proximity > 0.15) {
          const alpha = 0.15 + proximity * 0.32;
          ctx.fillStyle = `rgba(29, 78, 216, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = 'rgba(17, 17, 17, 0.13)';
        }
        ctx.fill();
      }

      if (!singlePass && isVisible && (anyMoving || pointerActive)) {
        rafId = window.requestAnimationFrame(() => drawFrame(false));
      } else {
        running = false;
      }
    };

    const startLoop = () => {
      if (!running && isVisible) {
        running = true;
        rafId = window.requestAnimationFrame(() => drawFrame(false));
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= -radius && x <= width + radius && y >= -radius && y <= height + radius) {
        pointerX = x;
        pointerY = y;
        pointerActive = true;
        startLoop();
      } else if (pointerActive) {
        pointerActive = false;
        startLoop();
      }
    };

    const onPointerLeave = () => {
      if (pointerActive) {
        pointerActive = false;
        startLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (!isVisible && running) {
          window.cancelAnimationFrame(rafId);
          running = false;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => buildGrid());
    resizeObserver.observe(canvas);
    buildGrid();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="hero-dot-field"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
      style={{
        maskImage:
          'radial-gradient(ellipse 85% 85% at 65% 45%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 85% 85% at 65% 45%, rgba(0,0,0,0.95) 20%, rgba(0,0,0,0) 100%)',
      }}
    />
  );
}
