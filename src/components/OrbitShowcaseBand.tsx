import React, { useEffect, useRef, useState } from 'react';

export type SiteLang = 'en' | 'hi';

interface OrbitChapter {
  range: [number, number];
  deg: string;
  label: Record<SiteLang, string>;
  headline: Record<SiteLang, string>;
  caption: Record<SiteLang, string>;
}

const CHAPTERS: OrbitChapter[] = [
  {
    range: [0, 0.34],
    deg: '0°',
    label: { en: 'Identity', hi: 'परिचय' },
    headline: { en: 'Built to Perform', hi: 'तेज़ और विश्वसनीय निर्माण' },
    caption: {
      en: 'Clean web engineering, sharp architecture, and responsive 3D experiences.',
      hi: 'साफ़ वेब इंजीनियरिंग, सटीक आर्किटेक्चर और स्मूथ 3D अनुभव।',
    },
  },
  {
    range: [0.34, 0.68],
    deg: '180°',
    label: { en: 'Security', hi: 'सुरक्षा' },
    headline: { en: 'Tested to Hold', hi: 'हर स्तर पर सुरक्षित' },
    caption: {
      en: 'Authorized ethical hacking, web application security, and defensive API analysis.',
      hi: 'अधिकृत एथिकल हैकिंग, वेब एप्लिकेशन सुरक्षा और डिफेंसिव API परीक्षण।',
    },
  },
  {
    range: [0.68, 1.01],
    deg: '360°',
    label: { en: 'Vision', hi: 'दृष्टिकोण' },
    headline: { en: 'Full-Circle Craft', hi: 'सम्पूर्ण कारीगरी' },
    caption: {
      en: 'Combining code, security awareness, and spatial design into one disciplined build.',
      hi: 'कोड, सुरक्षा जागरूकता और मॉडर्न डिज़ाइन का संतुलित संगम।',
    },
  },
];

interface OrbitShowcaseBandProps {
  lang?: SiteLang;
}

/**
 * Full-viewport pinned 360° scroll window.
 * Driven by a passive scroll listener (zero idle 60fps loop when user stops scrolling).
 */
export const OrbitShowcaseBand: React.FC<OrbitShowcaseBandProps> = ({ lang = 'en' }) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const degRef = useRef<HTMLParagraphElement | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.03, p)})`;
      }
      if (degRef.current) {
        degRef.current.textContent = `${String(Math.round(p * 360)).padStart(3, '0')}°`;
      }
      const nextIdx =
        p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setChapterIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const active = CHAPTERS[chapterIdx] || CHAPTERS[0];

  return (
    <section
      id="orbit"
      ref={wrapperRef}
      className="relative h-[200vh] bg-transparent"
      aria-label="360 degree architecture showcase"
    >
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-between px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          <p className="font-mono-tech text-xs tracking-[0.16em] text-[#BFC6D1] uppercase">
            {lang === 'hi' ? '360° ऑर्बिटल व्यू' : '360° Orbital View'}
          </p>
          <p ref={degRef} className="font-mono-tech text-sm font-semibold text-[#F5F7FA]">
            000°
          </p>
        </div>

        <div className="pointer-events-none flex-1" aria-hidden="true" />

        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-6 border-t border-white/15 pt-6 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7">
              <p className="font-mono-tech text-xs tracking-[0.14em] text-[#A6AEBA] uppercase">
                {active.deg} · {active.label[lang]}
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
                {active.headline[lang]}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#C9D0DA] sm:text-base">
                {active.caption[lang]}
              </p>
            </div>

            <div className="sm:col-span-5">
              <div className="h-[2px] w-full bg-white/14">
                <div
                  ref={barRef}
                  className="h-full w-full origin-left bg-[#F5F7FA] will-change-transform"
                  style={{ transform: 'scaleX(0.03)' }}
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
