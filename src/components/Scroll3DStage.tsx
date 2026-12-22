import React, { useEffect, useRef } from 'react';

interface Scroll3DStageProps {
  children: React.ReactNode;
  className?: string;
  enabled: boolean;
  intensity: number; // 0..1
  variant?: 'hero' | 'rotate-left' | 'rotate-right' | 'flip' | 'orbit';
  id?: string;
}

/**
 * Scroll-driven 3D foreground stage (compositor-only, zero React re-renders during scroll).
 * Dynamically rotates, tilts, sweeps, and scales foreground DOM elements in real-time
 * as the visitor scrolls through the viewport.
 */
export const Scroll3DStage: React.FC<Scroll3DStageProps> = ({
  children,
  className = '',
  enabled,
  intensity,
  variant = 'rotate-left',
  id,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    if (!enabled || intensity <= 0.01) {
      inner.style.transform = 'none';
      inner.style.opacity = '1';
      return;
    }

    let rafId = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let currentRotZ = 0;
    let currentTx = 0;
    let currentTy = 0;
    let currentScale = 1;
    let currentOpacity = 1;

    const computeAndApply = () => {
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized progress: -1 (far below viewport) -> 0 (centered) -> +1 (far above viewport)
      const centerY = rect.top + rect.height * 0.5;
      const raw = (vh * 0.5 - centerY) / (vh * 0.85);
      const p = Math.max(-1.25, Math.min(1.25, raw));
      const absP = Math.abs(p);
      const amp = Math.max(0.25, intensity);

      let targetRotX = 0;
      let targetRotY = 0;
      let targetRotZ = 0;
      let targetTx = 0;
      let targetTy = 0;
      let targetScale = 1;
      let targetOpacity = 1;

      if (variant === 'hero') {
        // As user scrolls down past Hero, ANAMOL sweeps forward/upward and tilts in 3D space
        const exit = Math.max(0, Math.min(1, window.scrollY / (vh * 0.95)));
        targetRotX = exit * 26 * amp;
        targetRotY = -exit * 22 * amp;
        targetRotZ = exit * -4.5 * amp;
        targetTx = -exit * 55 * amp;
        targetTy = -exit * 65 * amp;
        targetScale = 1 - exit * 0.14 * amp;
        targetOpacity = Math.max(0.18, 1 - exit * 0.82);
      } else if (variant === 'rotate-left') {
        targetRotX = p * 18 * amp;
        targetRotY = p * -20 * amp;
        targetRotZ = p * -2.2 * amp;
        targetTx = p * -38 * amp;
        targetTy = p * -28 * amp;
        targetScale = 1 - Math.min(0.12, absP * 0.08 * amp);
        targetOpacity = Math.max(0.32, 1 - Math.max(0, absP - 0.55) * 0.72);
      } else if (variant === 'rotate-right') {
        targetRotX = p * 18 * amp;
        targetRotY = p * 20 * amp;
        targetRotZ = p * 2.2 * amp;
        targetTx = p * 38 * amp;
        targetTy = p * -28 * amp;
        targetScale = 1 - Math.min(0.12, absP * 0.08 * amp);
        targetOpacity = Math.max(0.32, 1 - Math.max(0, absP - 0.55) * 0.72);
      } else if (variant === 'flip') {
        targetRotX = p * 24 * amp;
        targetRotY = Math.sin(p * Math.PI) * 14 * amp;
        targetRotZ = 0;
        targetTx = 0;
        targetTy = p * -24 * amp;
        targetScale = 1 - Math.min(0.14, absP * 0.1 * amp);
        targetOpacity = Math.max(0.32, 1 - Math.max(0, absP - 0.55) * 0.72);
      } else {
        // orbit
        targetRotX = Math.sin(p * Math.PI * 0.5) * 16 * amp;
        targetRotY = Math.sin(p * 1.4) * 24 * amp;
        targetRotZ = Math.cos(p * 1.2) * 2.5 * amp;
        targetTx = Math.sin(p * 1.6) * 32 * amp;
        targetTy = p * -20 * amp;
        targetScale = 1 - Math.min(0.11, absP * 0.07 * amp);
        targetOpacity = Math.max(0.35, 1 - Math.max(0, absP - 0.6) * 0.68);
      }

      // Smooth damped interpolation
      const k = 0.14;
      currentRotX += (targetRotX - currentRotX) * k;
      currentRotY += (targetRotY - currentRotY) * k;
      currentRotZ += (targetRotZ - currentRotZ) * k;
      currentTx += (targetTx - currentTx) * k;
      currentTy += (targetTy - currentTy) * k;
      currentScale += (targetScale - currentScale) * k;
      currentOpacity += (targetOpacity - currentOpacity) * k;

      inner.style.transform = `perspective(1200px) translate3d(${currentTx.toFixed(1)}px, ${currentTy.toFixed(1)}px, 0px) rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg) rotateZ(${currentRotZ.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;
      inner.style.opacity = currentOpacity.toFixed(3);

      rafId = requestAnimationFrame(computeAndApply);
    };

    rafId = requestAnimationFrame(computeAndApply);
    return () => cancelAnimationFrame(rafId);
  }, [enabled, intensity, variant]);

  return (
    <div id={id} ref={outerRef} className={className} style={{ perspective: '1200px' }}>
      <div
        ref={innerRef}
        className="will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </div>
    </div>
  );
};
