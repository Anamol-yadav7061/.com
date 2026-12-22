import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { ProjectItem } from '../../data/anamolData';

interface FlexCarouselProps {
  projects: ProjectItem[];
  onInspect: (project: ProjectItem) => void;
}

export const FlexCarousel: React.FC<FlexCarouselProps> = ({ projects, onInspect }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () => setActiveIndex((i) => (i - 1 + projects.length) % projects.length);
  const next = () => setActiveIndex((i) => (i + 1) % projects.length);

  return (
    <div
      className="space-y-5"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
      }}
    >
      {/* Interactive Panoramic Flex Carousel */}
      <div className="flex flex-col gap-3 lg:h-[460px] lg:flex-row">
        {projects.map((proj, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => (isActive ? onInspect(proj) : setActiveIndex(idx))}
              aria-expanded={isActive}
              aria-label={`${proj.title} — ${proj.status}`}
              className={`group relative flex min-h-[210px] overflow-hidden rounded-2xl border text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive
                  ? 'border-white/35 bg-[#111215] lg:flex-[3.4]'
                  : 'border-white/10 bg-[#0B0C0E] hover:border-white/25 lg:flex-[0.75]'
              }`}
            >
              {proj.image && (
                <img
                  src={proj.image}
                  alt={proj.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                    isActive
                      ? 'scale-100 grayscale-[78%] contrast-[1.08] brightness-[0.58] group-hover:scale-105 group-hover:brightness-[0.7]'
                      : 'scale-110 grayscale contrast-[1.1] brightness-[0.26] group-hover:brightness-[0.4]'
                  }`}
                />
              )}

              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#060607] via-[#060607]/55 to-transparent'
                    : 'bg-gradient-to-t from-[#060607]/95 via-[#060607]/70 to-[#060607]/50'
                }`}
              />

              <div className="relative z-10 flex h-full w-full flex-col justify-between p-5 sm:p-7">
                <div className="flex items-center justify-between gap-2 text-xs text-[#A6AEBA]">
                  <span className="font-mono-tech">0{idx + 1}</span>
                  {isActive && (
                    <span className="text-[#E5E9F0]">
                      {proj.category} · {proj.status}
                    </span>
                  )}
                </div>

                <div className="mt-auto">
                  <h3
                    className={`font-display font-bold tracking-tight text-[#F5F7FA] transition-all duration-300 ${
                      isActive ? 'text-2xl sm:text-3xl' : 'text-lg lg:text-base'
                    }`}
                  >
                    {proj.title}
                  </h3>

                  {isActive ? (
                    <div className="mt-3 max-w-xl space-y-4">
                      <p className="text-sm leading-relaxed text-[#C9D0DA]">
                        {proj.summary}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-3">
                        <p className="font-mono-tech text-[11px] text-[#9EA7B3]">
                          {proj.stack.join(' · ')}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F7FA]">
                          Inspect details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-xs text-[#8E97A4] lg:hidden">
                      {proj.status}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Minimal Carousel Controls */}
      <div className="flex items-center justify-between">
        <p className="font-mono-tech text-xs text-[#8E97A4]">
          0{activeIndex + 1} / 0{projects.length} — {projects[activeIndex].title}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous project"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#0F1013] text-[#E5E9F0] transition-colors hover:border-white/35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next project"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 bg-[#0F1013] text-[#E5E9F0] transition-colors hover:border-white/35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
