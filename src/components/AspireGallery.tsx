import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/anamolData';
import { TiltCard } from './TiltCard';

interface AspireGalleryProps {
  enabled: boolean;
  tiltEnabled: boolean;
  liquidDistort: boolean;
  intensity: number;
  extraItems?: GalleryItem[];
}

// Feature 10: Responsive Aspire gallery with keyboard lightbox + touch swipe
export const AspireGallery: React.FC<AspireGalleryProps> = ({
  enabled,
  tiltEnabled,
  liquidDistort,
  intensity,
  extraItems = [],
}) => {
  const items = [...extraItems, ...GALLERY_ITEMS];
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % items.length));
      if (e.key === 'ArrowLeft')
        setActiveIdx((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIdx, items.length]);

  if (!enabled) return null;

  const activeItem = activeIdx !== null ? items[activeIdx] : null;

  return (
    <div>
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((item, idx) => (
          <TiltCard key={item.id} enabled={tiltEnabled} intensity={intensity}>
            <button
              type="button"
              onClick={() => setActiveIdx(idx)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0E0F12]/90 text-left transition-colors hover:border-white/35"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060607]">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`h-full w-full object-cover grayscale-[80%] contrast-[1.08] brightness-[0.84] transition-all duration-500 group-hover:scale-105 group-hover:grayscale-[35%] group-hover:brightness-[0.96] ${
                    liquidDistort ? 'group-hover:liquid-distort-active' : ''
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060607]/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#060607]/85 text-[#F5F7FA] opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[#9EA7B3]">
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono-tech">0{idx + 1}</span>
                </p>
                <h4 className="mt-1.5 font-display text-lg font-semibold text-[#F5F7FA]">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A6AEBA]">
                  {item.caption}
                </p>
              </div>
            </button>
          </TiltCard>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && activeIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060607]/94 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIdx(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(delta) > 45) {
              setActiveIdx(
                delta < 0
                  ? (activeIdx + 1) % items.length
                  : (activeIdx - 1 + items.length) % items.length
              );
            }
            touchStartX.current = null;
          }}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/18 bg-[#0E0F12]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full bg-[#060607]">
              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale-[70%] contrast-[1.08]"
              />
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Close gallery preview"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#060607]/85 text-[#F5F7FA] hover:bg-white hover:text-[#060607]"
              >
                <X className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx - 1 + items.length) % items.length)}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-white/20 bg-[#060607]/85 text-[#F5F7FA] hover:bg-white hover:text-[#060607]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx + 1) % items.length)}
                aria-label="Next image"
                className="absolute right-4 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg border border-white/20 bg-[#060607]/85 text-[#F5F7FA] hover:bg-white hover:text-[#060607]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 text-[#F5F7FA]">
              <div>
                <h3 className="font-display text-lg font-semibold">{activeItem.title}</h3>
                <p className="mt-1 text-sm text-[#9EA7B3]">{activeItem.caption}</p>
              </div>
              <span className="font-mono-tech text-xs text-[#D4DAE3]">
                {activeIdx + 1} / {items.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
