import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ProjectItem } from '../data/anamolData';

interface ScrollProjectsShowcaseProps {
  projects: ProjectItem[];
  onInspect: (project: ProjectItem) => void;
}

/**
 * Video-inspired pinned horizontal scroll showcase:
 * Scrolling vertically glides the project cards smoothly along a crisp horizontal track
 * with subtle inner-image parallax — zero text wobble, 100% readable.
 */
export const ScrollProjectsShowcase: React.FC<ScrollProjectsShowcaseProps> = ({
  projects,
  onInspect,
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId = 0;
    let currentP = 0;

    const update = () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (section && track) {
        const rect = section.getBoundingClientRect();
        const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
        const targetP = Math.max(0, Math.min(1, -rect.top / scrollable));

        // Smooth silky scrub
        currentP += (targetP - currentP) * 0.14;
        if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;

        const maxShift = Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
        const tx = -currentP * maxShift;
        track.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;

        const idx = Math.min(
          projects.length - 1,
          Math.floor(currentP * projects.length)
        );
        setActiveIdx((prev) => (prev === idx ? prev : idx));
        setProgress(currentP);
      }
      rafId = requestAnimationFrame(update);
    };

    rafId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafId);
  }, [isDesktop, projects.length]);

  const jumpToIndex = (idx: number) => {
    const section = sectionRef.current;
    if (!section || !isDesktop) {
      setActiveIdx(idx);
      return;
    }
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetP = projects.length > 1 ? idx / (projects.length - 1) : 0;
    const top = section.getBoundingClientRect().top + window.scrollY + scrollable * targetP;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <div
      ref={sectionRef}
      id="projects"
      className="relative bg-[#060607]/38 lg:h-[260vh]"
    >
      <div className="lg:sticky lg:top-16 lg:flex lg:h-[calc(100vh-4rem)] lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-0">
          {/* Chapter Header */}
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                03. Selected Work
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-5xl">
                Projects &amp; Builds
              </h2>
            </div>

            {/* Clean chapter index navigation */}
            <div className="hidden items-center gap-1 lg:flex">
              {projects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => jumpToIndex(idx)}
                  aria-label={`Jump to project ${idx + 1}: ${proj.title}`}
                  className={`font-mono-tech rounded-lg px-3 py-1.5 text-xs transition-colors ${
                    idx === activeIdx
                      ? 'bg-[#F5F7FA] font-semibold text-[#060607]'
                      : 'text-[#8E97A4] hover:bg-white/8 hover:text-[#F5F7FA]'
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Horizontal Track (scroll-scrubbed on desktop, clean swipeable row on mobile/tablet) */}
          <div className="overflow-x-auto pb-4 lg:overflow-visible lg:pb-0">
            <div
              ref={trackRef}
              className="flex gap-6 will-change-transform lg:w-max"
            >
              {projects.map((proj, idx) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onInspect(proj)}
                  className="group flex w-[84vw] max-w-[460px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/14 bg-[#0C0D11]/86 text-left transition-colors duration-300 hover:border-white/42 lg:w-[440px]"
                >
                  {proj.image && (
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#060607]">
                      <img
                        src={proj.image}
                        alt={proj.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover grayscale-[72%] contrast-[1.06] brightness-[0.82] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:grayscale-[25%] group-hover:brightness-[0.95]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F12] via-transparent to-transparent" />
                      <span className="font-mono-tech absolute left-4 top-4 rounded-md bg-[#060607]/85 px-2.5 py-1 text-[11px] text-[#E5E9F0]">
                        0{idx + 1}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#9EA7B3]">
                      <span>{proj.category}</span>
                      <span className="font-mono-tech text-[#E5E9F0]">{proj.status}</span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F5F7FA]">
                      {proj.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#A6AEBA]">
                      {proj.summary}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                      <p className="font-mono-tech truncate text-[11px] text-[#8E97A4]">
                        {proj.stack.slice(0, 3).join(' · ')}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#F5F7FA] transition-transform group-hover:translate-x-0.5">
                        Details
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Crisp scroll-scrubbed progress bar */}
          <div className="mt-8 hidden items-center gap-4 lg:flex" aria-hidden="true">
            <span className="font-mono-tech text-xs text-[#8E97A4]">
              0{activeIdx + 1} / 0{projects.length}
            </span>
            <div className="h-[1px] flex-1 bg-white/12">
              <div
                className="h-full bg-[#F5F7FA] transition-transform duration-150 origin-left"
                style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
              />
            </div>
            <span className="font-mono-tech text-[11px] text-[#8E97A4]">
              Scroll to explore →
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
