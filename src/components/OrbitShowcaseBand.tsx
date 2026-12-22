import React, { useEffect, useRef, useState } from 'react';

interface OrbitChapter {
  range: [number, number];
  deg: string;
  label: string;
  headline: string;
  caption: string;
}

const CHAPTERS: OrbitChapter[] = [
  {
    range: [0, 0.34],
    deg: '0°',
    label: 'Identity',
    headline: 'Built to Perform',
    caption: 'Clean web engineering, sharp architecture, and responsive 3D experiences.',
  },
  {
    range: [0.34, 0.68],
    deg: '180°',
    label: 'Security',
    headline: 'Tested to Hold',
    caption: 'Authorized ethical hacking, web application security, and defensive API analysis.',
  },
  {
    range: [0.68, 1.01],
    deg: '360°',
    label: 'Vision',
    headline: 'Full-Circle Craft',
    caption: 'Combining code, security awareness, and spatial design into one disciplined build.',
  },
];

/**
 * Full-viewport pinned 360° scroll window.
 * Center stays completely open so the real Three.js sculpture rotates a full 360°
 * and expands its chrome rings right behind crisp, still edge typography.
 */
export const OrbitShowcaseBand: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const el = wrapperRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));
        setProgress((prev) => (Math.abs(prev - p) > 0.002 ? p : prev));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const currentDeg = Math.round(progress * 360);
  const active =
    CHAPTERS.find((c) => progress >= c.range[0] && progress < c.range[1]) ||
    CHAPTERS[CHAPTERS.length - 1];

  return (
    <section
      id="orbit"
      ref={wrapperRef}
      className="relative h-[220vh] bg-transparent"
      aria-label="360 degree architecture showcase"
    >
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-between px-4 py-10 sm:px-6 lg:px-8">
        {/* Top edge label + crisp live 0° -> 360° degree progress */}
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          <p className="font-mono-tech text-xs tracking-[0.16em] text-[#BFC6D1] uppercase">
            360° Orbital View
          </p>
          <p className="font-mono-tech text-sm font-semibold text-[#F5F7FA]">
            {String(currentDeg).padStart(3, '0')}°
          </p>
        </div>

        {/* Center intentionally open so the rotating 3D sculpture takes full stage */}
        <div className="pointer-events-none flex-1" aria-hidden="true" />

        {/* Bottom crisp still caption bar */}
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7">
              <p className="font-mono-tech text-xs tracking-[0.14em] text-[#A6AEBA] uppercase">
                {active.deg} · {active.label}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
                {active.headline}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#C9D0DA] sm:text-base">
                {active.caption}
              </p>
            </div>

            <div className="sm:col-span-5">
              <div className="h-[2px] w-full bg-white/14">
                <div
                  className="h-full origin-left bg-[#F5F7FA] transition-transform duration-75"
                  style={{ transform: `scaleX(${Math.max(0.03, progress)})` }}
                />
              </div>
              <div className="mt-2.5 flex justify-between font-mono-tech text-[11px] text-[#9EA7B3]">
                <span>000°</span>
                <span>180°</span>
                <span>360°</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
