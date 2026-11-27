export interface RectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Offset2D {
  x: number;
  y: number;
}

export interface TiltValues {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
}

export function computeMagneticOffset(
  cursorX: number,
  cursorY: number,
  rect: RectLike,
  strength = 0.28,
  maxOffset = 10
): Offset2D {
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const dx = (cursorX - centerX) * strength;
  const dy = (cursorY - centerY) * strength;
  return {
    x: Math.max(-maxOffset, Math.min(maxOffset, dx)),
    y: Math.max(-maxOffset, Math.min(maxOffset, dy)),
  };
}

export function computeTiltTransform(
  cursorX: number,
  cursorY: number,
  rect: RectLike,
  maxDeg = 6
): TiltValues {
  if (rect.width <= 0 || rect.height <= 0) {
    return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 };
  }
  const relX = Math.max(0, Math.min(1, (cursorX - rect.left) / rect.width));
  const relY = Math.max(0, Math.min(1, (cursorY - rect.top) / rect.height));
  const rotateY = (relX - 0.5) * 2 * maxDeg;
  const rotateX = (0.5 - relY) * 2 * maxDeg;
  return {
    rotateX: Number(rotateX.toFixed(3)),
    rotateY: Number(rotateY.toFixed(3)),
    glareX: Number((relX * 100).toFixed(2)),
    glareY: Number((relY * 100).toFixed(2)),
  };
}

export function computeFieldDisplacement(
  dotX: number,
  dotY: number,
  pointerX: number,
  pointerY: number,
  radius = 150,
  strength = 18
): Offset2D {
  const dx = dotX - pointerX;
  const dy = dotY - pointerY;
  const distSq = dx * dx + dy * dy;
  if (distSq === 0 || distSq >= radius * radius) {
    return { x: 0, y: 0 };
  }
  const dist = Math.sqrt(distSq);
  const falloff = Math.pow(1 - dist / radius, 2);
  const magnitude = falloff * strength;
  return {
    x: (dx / dist) * magnitude,
    y: (dy / dist) * magnitude,
  };
}

const DEFAULT_SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz';

export function computeScrambleStep(
  targetText: string,
  progress: number,
  seed = 0,
  charset = DEFAULT_SCRAMBLE_CHARS
): string {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 1) return targetText;
  const lockedCount = Math.floor(clamped * targetText.length);

  let out = '';
  for (let i = 0; i < targetText.length; i += 1) {
    const ch = targetText[i];
    if (ch === ' ' || i < lockedCount) {
      out += ch;
    } else {
      const idx = Math.abs((i * 7 + seed * 13) % charset.length);
      const replacement = charset[idx];
      out += ch === ch.toUpperCase() && ch !== ch.toLowerCase()
        ? replacement.toUpperCase()
        : replacement;
    }
  }
  return out;
}

export function computeScrollNavVisibility(
  currentY: number,
  lastY: number,
  currentlyHidden: boolean,
  threshold = 110,
  minDelta = 6
): boolean {
  if (currentY <= threshold) {
    return false;
  }
  const delta = currentY - lastY;
  if (Math.abs(delta) < minDelta) {
    return currentlyHidden;
  }
  return delta > 0;
}

export function computeActiveSection(
  sections: Array<{ id: string; top: number; bottom: number }>,
  anchorOffset = 140
): string {
  if (sections.length === 0) return '';
  let active = sections[0].id;
  for (const section of sections) {
    if (section.top <= anchorOffset) {
      active = section.id;
    }
  }
  return active;
}

export function clampMarqueeSkew(velocityPxPerSec: number, maxSkewDeg = 5): number {
  const raw = velocityPxPerSec * 0.0025;
  return Math.max(-maxSkewDeg, Math.min(maxSkewDeg, raw));
}
