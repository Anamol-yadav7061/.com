import React, { useEffect, useRef } from 'react';

interface LiquidCursorProps {
  cursorEnabled: boolean;
  spotlightEnabled: boolean;
  intensity: number;
  theme: 'dark' | 'light';
}

// Feature 01 (Liquid Cursor Physics) & Feature 05 (Interactive Spotlight) — desktop only, pointer-events-none
export const LiquidCursor: React.FC<LiquidCursorProps> = ({
  cursorEnabled,
  spotlightEnabled,
  intensity,
  theme,
}) => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const spotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;
    if (!cursorEnabled && !spotlightEnabled) return;

    let targetX = -200;
    let targetY = -200;
    let ringX = -200;
    let ringY = -200;
    let hoveringInteractive = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      hoveringInteractive = Boolean(el?.closest('a, button, input, textarea, select, [role="button"]'));
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = () => {
      const followRate = 0.14 + intensity * 0.08;
      ringX += (targetX - ringX) * followRate;
      ringY += (targetY - ringY) * followRate;

      if (dotRef.current && cursorEnabled) {
        dotRef.current.style.transform = `translate3d(${targetX - 3}px, ${targetY - 3}px, 0)`;
      }
      if (ringRef.current && cursorEnabled) {
        const scale = hoveringInteractive ? 1.55 : 1.0;
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = hoveringInteractive
          ? 'rgba(34, 211, 238, 0.85)'
          : 'rgba(46, 123, 255, 0.55)';
      }
      if (spotRef.current && spotlightEnabled) {
        spotRef.current.style.transform = `translate3d(${ringX - 240}px, ${ringY - 240}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, [cursorEnabled, spotlightEnabled, intensity]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden md:block overflow-hidden" aria-hidden="true">
      {spotlightEnabled && (
        <div
          ref={spotRef}
          className="absolute h-[480px] w-[480px] rounded-full transition-opacity duration-300"
          style={{
            background:
              theme === 'dark'
                ? `radial-gradient(circle, rgba(46, 123, 255, ${0.11 * intensity}) 0%, rgba(34, 211, 238, ${0.05 * intensity}) 35%, transparent 70%)`
                : `radial-gradient(circle, rgba(29, 95, 224, ${0.08 * intensity}) 0%, transparent 65%)`,
          }}
        />
      )}
      {cursorEnabled && (
        <>
          <div
            ref={ringRef}
            className="absolute h-9 w-9 rounded-full border transition-colors duration-200"
            style={{
              borderWidth: '1.25px',
              borderColor: 'rgba(46, 123, 255, 0.55)',
            }}
          />
          <div
            ref={dotRef}
            className="absolute h-1.5 w-1.5 rounded-full bg-[#22D3EE]"
          />
        </>
      )}
    </div>
  );
};
