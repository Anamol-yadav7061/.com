import React, { useEffect, useRef } from 'react';

// Single unified desktop-only chrome precision reticle cursor (disabled on touch)
export const TargetCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = -200;
    let ty = -200;
    let rx = -200;
    let ry = -200;
    let active = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      active = Boolean(el?.closest('a, button, input, textarea, select, [role="button"]'));
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    const loop = () => {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx - 2.5}px, ${ty - 2.5}px, 0)`;
      }
      if (ringRef.current) {
        const s = active ? 1.55 : 1;
        ringRef.current.style.transform = `translate3d(${rx - 18}px, ${ry - 18}px, 0) scale(${s})`;
        ringRef.current.style.borderColor = active
          ? 'rgba(255, 255, 255, 0.85)'
          : 'rgba(200, 205, 214, 0.36)';
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${rx - 210}px, ${ry - 210}px, 0)`;
      }
      rafId = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden overflow-hidden md:block" aria-hidden="true">
      <div
        ref={glowRef}
        className="absolute h-[420px] w-[420px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.065) 0%, transparent 65%)',
        }}
      />
      <div
        ref={ringRef}
        className="absolute h-9 w-9 rounded-full border transition-colors duration-150"
        style={{ borderWidth: '1px', borderColor: 'rgba(200, 205, 214, 0.36)' }}
      />
      <div
        ref={dotRef}
        className="absolute h-[5px] w-[5px] rounded-full bg-white"
      />
    </div>
  );
};
