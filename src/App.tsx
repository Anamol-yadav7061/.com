import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Copy,
  Check,
  ExternalLink,
  X,
  Coffee,
  Menu,
  Github,
} from 'lucide-react';
import {
  CommandLineIcon,
  Folder01Icon,
  Github01Icon,
  Globe02Icon,
  Layers01Icon,
  Link01Icon,
  Shield01Icon,
  SparklesIcon,
  UserCircleIcon,
} from '@hugeicons/core-free-icons';
import {
  ACCORDION_ITEMS,
  ANAMOL_PROFILE,
  DEFAULT_PROMPTS,
  DEFAULT_VAULT_LINKS,
  GALLERY_ITEMS,
  MARQUEE_ITEMS,
  PROJECTS,
  ProjectItem,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  WORKFLOW_STEPS,
} from './data/anamolData';
import { WorldCanvas } from './components/WorldCanvas';
import { OrbitShowcaseBand } from './components/OrbitShowcaseBand';
import { ScrollReveal } from './components/ScrollReveal';
import { LazySection } from './components/LazySection';
import { ProfilePhotoSlot } from './components/ProfilePhotoSlot';
import { useOwnerMedia } from './hooks/useOwnerMedia';
import { DecryptedText } from './components/reactbits/DecryptedText';
import { SplitText } from './components/reactbits/SplitText';
import { SpotlightCard } from './components/reactbits/SpotlightCard';
import { FoldSend } from './components/reactbits/FoldSend';
import { FlipCard } from './components/reactbits/FlipCard';
import type { BranchedMenuItem } from './components/reactbits/BranchedMenu';
import { BellToggle } from './components/reactbits/BellToggle';
import { HoldButton } from './components/reactbits/HoldButton';
import { SlideCommit } from './components/reactbits/SlideCommit';
import { SlingButton } from './components/reactbits/SlingButton';

// Below-the-fold heavy modules: downloaded & mounted ONLY when user scrolls/swipes near them
const ScrollProjectsShowcase = React.lazy(() =>
  import('./components/ScrollProjectsShowcase').then((m) => ({ default: m.ScrollProjectsShowcase }))
);
const DeveloperTerminal = React.lazy(() =>
  import('./components/reactbits/DeveloperTerminal').then((m) => ({ default: m.DeveloperTerminal }))
);
const BranchedMenu = React.lazy(() =>
  import('./components/reactbits/BranchedMenu').then((m) => ({ default: m.BranchedMenu }))
);
const FolderFloat = React.lazy(() =>
  import('./components/reactbits/FolderFloat').then((m) => ({ default: m.FolderFloat }))
);
const LinksPromptsVault = React.lazy(() =>
  import('./components/LinksPromptsVault').then((m) => ({ default: m.LinksPromptsVault }))
);
const DitherVeil = React.lazy(() =>
  import('./components/reactbits/DitherVeil').then((m) => ({ default: m.DitherVeil }))
);
const PaperCrumple = React.lazy(() =>
  import('./components/reactbits/PaperCrumple').then((m) => ({ default: m.PaperCrumple }))
);
const InfiniteSpiral = React.lazy(() =>
  import('./components/reactbits/InfiniteSpiral').then((m) => ({ default: m.InfiniteSpiral }))
);
const AspireGallery = React.lazy(() =>
  import('./components/AspireGallery').then((m) => ({ default: m.AspireGallery }))
);

const SectionPlaceholder = ({ height }: { height: string | number }) => (
  <div
    className="flex w-full items-center justify-center rounded-2xl border border-white/8 bg-[#0A0B0E]/60"
    style={{ minHeight: height }}
    aria-hidden="true"
  >
    <span className="h-5 w-5 animate-pulse rounded-full bg-white/12" />
  </div>
);

const NAV_ITEMS = [
  { id: 'orbit', label: '360°' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'skills', label: 'Skills' },
  { id: 'vault', label: 'Links' },
];

export default function App() {
  // Pure read-only auto-discovery: logo.png is main logo/portrait; other .png/.jpg/.webp fill the archive
  const { logoSrc, photos: ownerPhotos } = useOwnerMedia();

  // Silently respect OS prefers-reduced-motion
  const [reducedMotionOS, setReducedMotionOS] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotionOS(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotionOS(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  // Scroll progress tracking via refs (zero React re-renders during scroll)
  const scrollProgressRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Public GitHub profile fetch (graceful fallback, zero invented numbers)
  const [ghInfo, setGhInfo] = useState<{ publicRepos?: number; followers?: number } | null>(null);
  useEffect(() => {
    let active = true;
    fetch(`https://api.github.com/users/${ANAMOL_PROFILE.githubUsername}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.public_repos === 'number') {
          setGhInfo({ publicRepos: data.public_repos, followers: data.followers });
        }
      })
      .catch(() => {
        // Silent graceful fallback
      });
    return () => {
      active = false;
    };
  }, []);

  // UI state (zero customization controls exposed to visitors)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState(ACCORDION_ITEMS[0].id);
  const [activeWorkflow, setActiveWorkflow] = useState(WORKFLOW_STEPS[0].id);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [followSaved, setFollowSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleCopyEmail = useCallback(() => {
    void navigator.clipboard.writeText(ANAMOL_PROFILE.email);
    setCopiedEmail(true);
    showToast('Email copied to clipboard');
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, [showToast]);

  const jumpTo = useCallback(
    (id: string) => {
      setMobileMenuOpen(false);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: reducedMotionOS ? 'auto' : 'smooth' });
    },
    [reducedMotionOS]
  );

  // Close dialogs with ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setLegalModal(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleFoldSend = useCallback(async () => {
    if (!contactName.trim() || !contactMsg.trim()) {
      throw new Error('Please fill in both your name and message.');
    }
    const subject = encodeURIComponent(`Portfolio inquiry from ${contactName.trim()}`);
    const body = encodeURIComponent(
      `${contactMsg.trim()}\n\nFrom: ${contactName.trim()}${contactEmail.trim() ? ` (${contactEmail.trim()})` : ''}`
    );
    window.location.href = `mailto:${ANAMOL_PROFILE.email}?subject=${subject}&body=${body}`;
  }, [contactName, contactEmail, contactMsg]);

  const activeWorkflowObj = WORKFLOW_STEPS.find((w) => w.id === activeWorkflow) || WORKFLOW_STEPS[0];

  const directoryItems: BranchedMenuItem[] = [
    {
      label: 'Explore ANAMOL',
      children: [
        { value: 'sec:orbit', label: '360° Orbit Stage', icon: Globe02Icon },
        { value: 'sec:about', label: 'About & Mission', icon: UserCircleIcon },
        { value: 'sec:projects', label: 'Selected Work', icon: Folder01Icon },
        { value: 'sec:terminal', label: 'Developer Terminal', icon: CommandLineIcon },
        { value: 'sec:gallery', label: 'Visual Archive', icon: Layers01Icon },
      ],
    },
    {
      label: 'Official Channels',
      children: [
        { value: 'ext:https://github.com/Anamol-yadav7061', label: 'GitHub Main', icon: Github01Icon },
        { value: 'ext:https://github.com/anamolsir7061-lab', label: 'GitHub Lab', icon: Shield01Icon },
        { value: 'ext:https://t.me/AnamolKumarsir', label: 'Telegram', icon: Link01Icon },
        { value: 'ext:https://x.com/AnamolkumarXA', label: 'X (Twitter)', icon: SparklesIcon },
      ],
    },
  ];

  const handleDirectorySelect = useCallback(
    (value: string) => {
      if (value.startsWith('sec:')) {
        jumpTo(value.slice(4));
      } else if (value.startsWith('ext:')) {
        const url = value.slice(4);
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [jumpTo]
  );

  const spiralItems = useMemo(() => {
    const base = [
      ...ownerPhotos.map((p, i) => ({
        id: `owner-${p.filename}-${i}`,
        src: p.src,
        alt: p.title,
      })),
      ...GALLERY_ITEMS.map((item) => ({
        id: item.id,
        src: item.image,
        alt: item.title,
      })),
    ];
    while (base.length < 9) {
      base.push(...base.map((x, idx) => ({ ...x, id: `${x.id}-dup-${base.length + idx}` })));
    }
    return base.slice(0, 12);
  }, [ownerPhotos]);

  return (
    <div className="relative min-h-screen bg-[#060607] text-[#F5F7FA]">
      {/* Accessible Skip Link */}
      <a
        href="#hero"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-[#F5F7FA] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#060607]"
      >
        Skip to main content
      </a>

      {/* Full-Viewport Living 360° Three.js Sculpture (scroll-choreographed, visible throughout) */}
      <WorldCanvas
        orbitMode="scroll"
        scrollProgressRef={scrollProgressRef}
        motionEnabled={true}
        motionSpeed={1.0}
        motionIntensity={0.85}
        reducedMotion={reducedMotionOS}
      />

      {/* Top Scroll Progress Hairline (GPU transform, zero React re-renders) */}
      <div className="fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent" aria-hidden="true">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#F5F7FA]/90 will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Minimal 3-Zone Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060607]/88">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              jumpTo('hero');
            }}
            className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-[0.14em] text-[#F5F7FA] whitespace-nowrap shrink-0"
          >
            {logoSrc ? (
              <img
                src={logoSrc}
                alt="ANAMOL"
                className="h-7 w-7 rounded-lg border border-white/25 object-cover object-top"
              />
            ) : (
              <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
                <rect width="64" height="64" rx="14" fill="#0E0F12" stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" />
                <path d="M32 13L49 49H41.5L37.2 39H26.8L22.5 49H15L32 13ZM29.4 32.5H34.6L32 25.4L29.4 32.5Z" fill="#F5F7FA" />
              </svg>
            )}
            <span>{ANAMOL_PROFILE.brand}</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#A6AEBA] md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className="transition-colors hover:text-[#F5F7FA] whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => jumpTo('contact')}
              className="hidden h-9 items-center rounded-lg bg-[#F5F7FA] px-4 text-xs font-semibold text-[#060607] transition-colors hover:bg-white sm:inline-flex whitespace-nowrap shrink-0"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/14 text-[#F5F7FA] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-[#0E0F12] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-1">
              {['orbit', 'about', 'projects', 'terminal', 'skills', 'vault', 'gallery', 'contact'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => jumpTo(id)}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium capitalize text-[#E5E9F0] hover:bg-white/8"
                >
                  {id === 'orbit' ? '360° View' : id}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* HERO — Transparent over the live 360° Three.js sculpture + read-only ./logo.png portrait */}
        <section
          id="hero"
          className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs tracking-[0.16em] text-[#D4DAE3] uppercase">
                <DecryptedText text={ANAMOL_PROFILE.role} speed={22} />
              </p>

              <h1 className="mt-5 font-display text-[clamp(3.2rem,8.4vw,6.8rem)] font-extrabold leading-[0.92] tracking-[-0.03em] text-[#F5F7FA]">
                <SplitText text={ANAMOL_PROFILE.brand} delayMs={42} />
              </h1>

              <p className="mt-4 font-display text-lg font-medium text-[#E5E9F0] sm:text-xl">
                {ANAMOL_PROFILE.fullName} · {ANAMOL_PROFILE.hindiName}
              </p>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C9D0DA] sm:text-lg">
                {ANAMOL_PROFILE.tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => jumpTo('orbit')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F5F7FA] px-6 py-3 text-sm font-semibold text-[#060607] transition-colors hover:bg-white"
                >
                  <span>Explore 360° Experience</span>
                  <ArrowDown className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => jumpTo('projects')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-white/22 bg-[#0C0D11]/70 px-5 py-3 text-sm font-medium text-[#F5F7FA] transition-colors hover:border-white/50"
                >
                  <span>View Projects</span>
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-5 text-xs text-[#C4CBD6]">
                <a
                  href={`https://github.com/${ANAMOL_PROFILE.githubUsername}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>{ANAMOL_PROFILE.githubUsername}</span>
                </a>
                {ghInfo?.publicRepos !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tech">{ghInfo.publicRepos} public repos</span>
                  </>
                )}
                {ghInfo?.followers !== undefined && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tech">{ghInfo.followers} followers</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{ANAMOL_PROFILE.email}</span>
              </div>
            </div>

            {/* Right: Tactile React Bits FlipCard wrapping read-only ./logo.png Portrait */}
            <div className="mx-auto flex w-full max-w-[360px] flex-col items-center lg:col-span-5 lg:ml-auto lg:mr-0">
              <FlipCard
                width={340}
                height={420}
                radius={24}
                background="#0E0F12"
                color="#F5F7FA"
                tiltMax={11}
                glareOpacity={0.2}
                shadowColor="#000000"
                shadowOpacity={0.55}
                ariaLabel="Flip Anmol identity card"
                front={
                  <div className="h-full w-full p-2.5">
                    <ProfilePhotoSlot src={logoSrc} />
                  </div>
                }
                back={
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#14161B] via-[#0E0F12] to-[#060607] p-7">
                    <div>
                      <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#9EA7B3] uppercase">
                        Identity Dossier
                      </p>
                      <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F5F7FA]">
                        {ANAMOL_PROFILE.fullName}
                      </h2>
                      <p className="mt-1 text-sm text-[#C9D0DA]">{ANAMOL_PROFILE.hindiName}</p>
                    </div>

                    <div className="space-y-4 border-y border-white/12 py-5 text-xs leading-relaxed text-[#B5BCC7]">
                      <p>{ANAMOL_PROFILE.role}</p>
                      <p className="font-mono-tech text-[11px] text-[#E5E9F0]">
                        Web &amp; Apps · Bug Bounty · Defensive Security
                      </p>
                    </div>

                    <div className="space-y-1.5 font-mono-tech text-[11px] text-[#C4CBD6]">
                      <p>github.com/{ANAMOL_PROFILE.githubUsername}</p>
                      <p>{ANAMOL_PROFILE.email}</p>
                    </div>
                  </div>
                }
              />
              <p className="mt-3 font-mono-tech text-[11px] tracking-[0.12em] text-[#8E97A4] uppercase">
                Click or drag card to flip
              </p>
            </div>
          </div>
        </section>

        {/* PINNED FULL-VIEWPORT 360° SHOWCASE — Completely open center showing the rotating 3D sculpture */}
        <OrbitShowcaseBand />

        {/* CHAPTER 01: ABOUT — Translucent obsidian backdrop so 360° sculpture stays alive behind */}
        <section id="about" className="relative border-t border-white/12 bg-[#060607]/58">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="grid gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                    01. About
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                    Developer &amp; Ethical Security Researcher
                  </h2>
                  <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#C9D0DA] sm:text-base">
                    {ANAMOL_PROFILE.aboutParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => jumpTo('contact')}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#F5F7FA] px-5 py-2 text-xs font-semibold text-[#060607] hover:bg-white"
                    >
                      Contact Anmol
                    </button>
                    <a
                      href="https://buymeacoffee.com/anamolsir7061"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/18 bg-[#0E0F12]/85 px-4 py-2 text-xs font-medium text-[#F5F7FA] hover:border-white/45"
                    >
                      <Coffee className="h-3.5 w-3.5 text-[#D4DAE3]" />
                      Buy Me a Coffee
                    </a>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {[
                    { label: 'Currently Working On', text: ANAMOL_PROFILE.workingOn },
                    { label: 'Currently Learning', text: ANAMOL_PROFILE.learning },
                    { label: 'Looking to Collaborate On', text: ANAMOL_PROFILE.collaborateOn },
                    { label: 'Looking for Help With', text: ANAMOL_PROFILE.helpWith },
                  ].map((card) => (
                    <SpotlightCard key={card.label} className="p-6">
                      <h3 className="font-display text-sm font-semibold text-[#F5F7FA]">
                        {card.label}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#B5BCC7]">
                        {card.text}
                      </p>
                    </SpotlightCard>
                  ))}
                </div>
              </div>

              <div className="mt-14 flex flex-col gap-3 lg:h-[310px] lg:flex-row">
                {ACCORDION_ITEMS.map((panel) => {
                  const isActive = activeAccordion === panel.id;
                  return (
                    <button
                      key={panel.id}
                      type="button"
                      onClick={() => setActiveAccordion(panel.id)}
                      aria-expanded={isActive}
                      className={`group relative flex min-h-[190px] overflow-hidden rounded-2xl border text-left transition-all duration-500 ${
                        isActive
                          ? 'border-white/38 lg:flex-[2.4]'
                          : 'border-white/12 lg:flex-[0.8] hover:border-white/28'
                      }`}
                    >
                      <img
                        src={panel.image}
                        alt={panel.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                          isActive
                            ? 'grayscale-[75%] contrast-[1.06] brightness-[0.52]'
                            : 'grayscale contrast-[1.1] brightness-[0.26] group-hover:brightness-[0.38]'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060607] via-[#060607]/60 to-[#060607]/25" />
                      <div className="relative z-10 mt-auto p-6 text-[#F5F7FA]">
                        <p className="font-mono-tech text-xs text-[#BFC6D1]">{panel.index}</p>
                        <h3 className="mt-1 font-display text-xl font-bold">{panel.title}</h3>
                        {isActive && (
                          <div className="mt-2 max-w-md space-y-2">
                            <p className="text-sm leading-relaxed text-[#C9D0DA]">
                              {panel.description}
                            </p>
                            <p className="font-mono-tech text-[11px] text-[#E5E9F0]">
                              {panel.highlights.join(' · ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* CHAPTER 03: PROJECTS — Lazy-loaded pinned horizontal scroll track */}
        <div className="border-t border-white/12">
          <LazySection minHeight="85vh" rootMargin="220px 0px" fallback={<SectionPlaceholder height="85vh" />}>
            <Suspense fallback={<SectionPlaceholder height="85vh" />}>
              <ScrollProjectsShowcase projects={PROJECTS} onInspect={setSelectedProject} />
            </Suspense>
          </LazySection>
        </div>

        {/* CHAPTER 04: DEVELOPER TERMINAL — Lazy-loaded on scroll */}
        <section id="terminal" className="relative border-t border-white/12 bg-[#060607]/58">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="mb-8 max-w-2xl">
                <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                  04. Interactive Shell
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                  Developer Terminal
                </h2>
                <p className="mt-2 text-sm text-[#C4CBD6]">
                  Explore verified profile data, honest project statuses, focus areas, and links via quick commands.
                </p>
              </div>
              <LazySection minHeight={360} rootMargin="180px 0px" fallback={<SectionPlaceholder height={360} />}>
                <Suspense fallback={<SectionPlaceholder height={360} />}>
                  <DeveloperTerminal />
                </Suspense>
              </LazySection>
            </ScrollReveal>
          </div>
        </section>

        {/* Subtle Tech Marquee Divider */}
        <div
          className="overflow-hidden border-y border-white/10 bg-[#060607]/72 py-4"
          aria-hidden="true"
        >
          <div className="marquee-track flex items-center gap-10 font-mono-tech text-sm tracking-wide text-[#A6AEBA]">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span key={`${item}-${i}`} className="inline-flex items-center gap-10 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-white/25">/</span>
              </span>
            ))}
          </div>
        </div>

        {/* CHAPTER 05: SKILLS & 5-STAGE WORKFLOW */}
        <section id="skills" className="relative bg-[#060607]/52">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="max-w-2xl">
                <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                  05. Capabilities
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                  Tech Stack &amp; Focus Areas
                </h2>
                <p className="mt-2 text-sm text-[#C4CBD6]">
                  Grouped honestly without invented proficiency percentages.
                </p>
              </div>

              <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {SKILL_GROUPS.map((group) => (
                  <SpotlightCard key={group.id} className="p-6">
                    <h3 className="font-display text-lg font-semibold text-[#F5F7FA]">
                      {group.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A6AEBA]">
                      {group.description}
                    </p>
                    <p className="mt-4 font-mono-tech text-xs leading-6 text-[#E5E9F0]">
                      {group.items.join(' · ')}
                    </p>
                  </SpotlightCard>
                ))}
              </div>

              <div className="mt-14 rounded-2xl border border-white/14 bg-[#0B0C0F]/84 p-6 sm:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                      How I Build
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold text-[#F5F7FA]">
                      5-Stage Engineering Workflow
                    </h3>
                  </div>
                  <p className="text-xs text-[#9EA7B3]">Select a stage to inspect approach</p>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-5">
                  {WORKFLOW_STEPS.map((step) => {
                    const selected = step.id === activeWorkflow;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveWorkflow(step.id)}
                        aria-pressed={selected}
                        className={`rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-white/55 bg-white/12'
                            : 'border-white/10 bg-[#07080B]/85 hover:border-white/28'
                        }`}
                      >
                        <p className="font-mono-tech text-xs text-[#D4DAE3]">{step.index}</p>
                        <p className="mt-1 font-display text-base font-semibold text-[#F5F7FA]">
                          {step.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A6AEBA]">{step.hindi}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-xl border border-white/10 bg-[#060607]/85 p-5">
                  <p className="text-sm font-medium text-[#F5F7FA]">
                    {activeWorkflowObj.index}. {activeWorkflowObj.title} — {activeWorkflowObj.summary}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B5BCC7]">
                    {activeWorkflowObj.detail}
                  </p>
                </div>
              </div>
              <div className="mt-14 grid gap-6 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-2xl border border-white/14 bg-[#0B0C0F]/84 p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                      Directory
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#F5F7FA]">
                      Site &amp; Channel Tree
                    </h3>
                    <div className="mt-5">
                      <LazySection minHeight={220} rootMargin="160px 0px" fallback={<SectionPlaceholder height={220} />}>
                        <Suspense fallback={<SectionPlaceholder height={220} />}>
                          <BranchedMenu
                            items={directoryItems}
                            defaultOpen={[0]}
                            defaultActive="sec:orbit"
                            onSelect={handleDirectorySelect}
                            color="#F5F7FA"
                            accentColor="#F5F7FA"
                            lineColor="#3a3d45"
                            width={290}
                          />
                        </Suspense>
                      </LazySection>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/14 bg-[#0B0C0F]/84 px-6 pb-10 pt-28 sm:pt-36 lg:col-span-7">
                  <LazySection
                    minHeight={190}
                    rootMargin="180px 0px"
                    unmountOnExit={true}
                    className="flex flex-col items-center"
                    fallback={<SectionPlaceholder height={190} />}
                  >
                    <Suspense fallback={<SectionPlaceholder height={190} />}>
                      <FolderFloat
                        items={[
                          'React',
                          'TypeScript',
                          'Three.js',
                          'Python',
                          'Kali Linux',
                          'API Security',
                          'FastAPI',
                          'Docker',
                        ]}
                        label="ANAMOL Core Stack"
                        sublabel="Hover or click — drag pills"
                        trigger="hover"
                        closeOnSelect={false}
                        physics={true}
                        drift={0.55}
                        folderColor="#23252C"
                        frontColor="#32353E"
                        paperColor="#E8ECF2"
                        itemColor="#F5F7FA"
                        itemTextColor="#060607"
                        labelColor="#F5F7FA"
                        width={220}
                        height={156}
                        spread={195}
                        lift={30}
                        onSelect={(val) => showToast(`Core focus: ${val}`)}
                      />
                    </Suspense>
                  </LazySection>
                  <p className="mt-6 text-center text-xs text-[#9EA7B3]">
                    Hover or click the folder to launch zero-gravity stack pills — drag and toss freely.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* CHAPTER 06: READ-ONLY OFFICIAL LINKS & PROMPTS */}
        <section id="vault" className="relative border-t border-white/12 bg-[#060607]/58">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="mb-8 max-w-2xl">
                <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                  06. Resources
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                  Official Links &amp; Curated Prompts
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#C4CBD6]">
                  Verified GitHub, social, and community links curated directly by Anmol.
                </p>
              </div>
              <LazySection minHeight={340} rootMargin="180px 0px" fallback={<SectionPlaceholder height={340} />}>
                <Suspense fallback={<SectionPlaceholder height={340} />}>
                  <LinksPromptsVault
                    vaultLinks={DEFAULT_VAULT_LINKS}
                    prompts={DEFAULT_PROMPTS}
                    onNotify={showToast}
                  />
                </Suspense>
              </LazySection>
            </ScrollReveal>
          </div>
        </section>

        {/* CHAPTER 07: VISUAL ARCHIVE — DitherVeil + PaperCrumple + Study Grid */}
        <section id="gallery" className="relative border-t border-white/12 bg-[#060607]/52">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="mb-8 max-w-2xl">
                <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                  07. Visual Archive
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                  Interactive Shaders &amp; Design Studies
                </h2>
                <p className="mt-2 text-sm text-[#C4CBD6]">
                  Move across the dithered canvas to reveal detail or click for a ripple burst. Press and hold the archival print to crumple and crease it in 3D.
                </p>
              </div>

              <div className="mb-8 grid gap-6 lg:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-white/14 bg-[#060607] lg:col-span-7">
                  <LazySection
                    minHeight={380}
                    rootMargin="160px 0px"
                    unmountOnExit={true}
                    className="relative h-[380px] w-full sm:h-[440px]"
                    fallback={<SectionPlaceholder height={380} />}
                  >
                    <Suspense fallback={<SectionPlaceholder height={380} />}>
                      <DitherVeil
                        src={ownerPhotos[0]?.src || GALLERY_ITEMS[0].image}
                        fit="cover"
                        pattern="floyd"
                        pixelSize={2}
                        inkColor="#060607"
                        paperColor="#E5E9F0"
                        revealRadius={190}
                        softness={0.62}
                        linger={1.0}
                        rimColor="#D4DAE3"
                        rim={0.04}
                        wander={true}
                        clickBurst={true}
                      />
                    </Suspense>
                  </LazySection>
                  <div className="flex items-center justify-between border-t border-white/10 bg-[#0B0C0F]/92 px-5 py-3 text-xs">
                    <span className="font-medium text-[#F5F7FA]">
                      {ownerPhotos[0]?.title || 'Orbital Core'} · Dither Veil
                    </span>
                    <span className="font-mono-tech text-[#9EA7B3]">Move cursor · Click ripple</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/14 bg-[#0A0B0E]/90 lg:col-span-5">
                  <LazySection
                    minHeight={440}
                    rootMargin="160px 0px"
                    unmountOnExit={true}
                    fallback={<SectionPlaceholder height={440} />}
                  >
                    <Suspense fallback={<SectionPlaceholder height={440} />}>
                      <PaperCrumple
                        src={logoSrc || ownerPhotos[1]?.src || ownerPhotos[0]?.src || GALLERY_ITEMS[1].image}
                        alt={ANAMOL_PROFILE.fullName}
                        width={280}
                        height={340}
                        sceneHeight={440}
                        imageFit="cover"
                        releaseBehavior="creased"
                        crumpleAmount={0.85}
                        crumpleDuration={0.55}
                        releaseDuration={0.45}
                        foldCount={6}
                        foldSharpness={0.6}
                        wrinkleDepth={0.7}
                        creaseStrength={0.18}
                        paperColor="#1F2229"
                        roughness={0.9}
                        paperTexture={0.08}
                        lightIntensity={2.0}
                        shadow={true}
                        shadowOpacity={0.22}
                        draggable={true}
                        returnToOrigin={true}
                      />
                    </Suspense>
                  </LazySection>
                  <div className="flex items-center justify-between border-t border-white/10 bg-[#0B0C0F]/92 px-5 py-3 text-xs">
                    <span className="font-medium text-[#F5F7FA]">Archival Print · Paper Crumple</span>
                    <span className="font-mono-tech text-[#9EA7B3]">Hold &amp; drag to fold</span>
                  </div>
                </div>
              </div>

              <div className="mb-8 overflow-hidden rounded-2xl border border-white/14 bg-[#07080B]/78">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0B0C0F]/92 px-5 py-3 text-xs">
                  <span className="font-medium text-[#F5F7FA]">360° Helix · Infinite Spiral</span>
                  <span className="font-mono-tech text-[#9EA7B3]">Auto · Scroll · Drag vertically</span>
                </div>
                <LazySection
                  minHeight={440}
                  rootMargin="160px 0px"
                  unmountOnExit={true}
                  className="relative h-[440px] w-full sm:h-[500px]"
                  fallback={<SectionPlaceholder height={440} />}
                >
                  <Suspense fallback={<SectionPlaceholder height={440} />}>
                    <InfiniteSpiral
                      items={spiralItems}
                      animationMode="all"
                      speed={0.5}
                      radius={185}
                      cardWidth={128}
                      cardHeight={128}
                      verticalSpacing={64}
                      perspective={1000}
                      cardRadius={14}
                      centerScale={1.22}
                      edgeBlur={5}
                      cardsPerTurn={7}
                      grayscale={0.55}
                      pauseOnHover={true}
                    />
                  </Suspense>
                </LazySection>
              </div>

              <LazySection minHeight={360} rootMargin="160px 0px" fallback={<SectionPlaceholder height={360} />}>
                <Suspense fallback={<SectionPlaceholder height={360} />}>
                  <AspireGallery
                    enabled={true}
                    tiltEnabled={false}
                    liquidDistort={false}
                    intensity={0.4}
                    extraItems={ownerPhotos.map((p) => ({
                      id: `owner-photo-${p.filename}`,
                      title: p.title,
                      caption: p.filename,
                      category: 'Personal Photo',
                      image: p.src,
                    }))}
                  />
                </Suspense>
              </LazySection>
            </ScrollReveal>
          </div>
        </section>

        {/* CHAPTER 08: CONTACT WITH REACT BITS FoldSend */}
        <section id="contact" className="relative border-t border-white/12 bg-[#060607]/64">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="grid gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono-tech text-xs tracking-[0.16em] text-[#A6AEBA] uppercase">
                    08. Contact
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F7FA] sm:text-4xl">
                    Let’s Build or Secure Something Useful
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#C4CBD6]">
                    Ask me about: {ANAMOL_PROFILE.askAbout}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <HoldButton
                      doneLabel={copiedEmail ? 'Email copied' : 'Copied'}
                      icon={<Copy className="h-3.5 w-3.5" />}
                      doneIcon={<Check className="h-3.5 w-3.5" />}
                      backgroundColor="#181A1F"
                      fillColor="#F5F7FA"
                      textColor="#F5F7FA"
                      fillTextColor="#060607"
                      size="md"
                      radius={14}
                      holdTime={950}
                      releaseTime={200}
                      wave={true}
                      glow={true}
                      resetAfter={1400}
                      onHold={handleCopyEmail}
                      onTap={() => showToast('Hold to copy email')}
                    >
                      Hold to copy email
                    </HoldButton>

                    <BellToggle
                      offLabel="Follow updates"
                      onLabel="Alerts saved"
                      color="#F5F7FA"
                      background="#181A1F"
                      onColor="#060607"
                      onBackground="#F5F7FA"
                      size="md"
                      radius={14}
                      clapper={true}
                      waves={true}
                      badge={false}
                      pressed={followSaved}
                      onChange={(next) => {
                        setFollowSaved(next);
                        showToast(
                          next
                            ? 'Marked locally — follow GitHub or Telegram for live updates'
                            : 'Update marker cleared'
                        );
                      }}
                    />
                  </div>
                  <div className="mt-6">
                    <SlideCommit
                      label="Slide to open GitHub"
                      doneLabel="Opened"
                      errorLabel="Blocked"
                      trackColor="#181A1F"
                      handleColor="#F5F7FA"
                      successColor="#D4DAE3"
                      dangerColor="#f29b91"
                      width={260}
                      height={50}
                      radius={25}
                      holdMs={1300}
                      onConfirm={() => {
                        window.open(`https://github.com/${ANAMOL_PROFILE.githubUsername}`, '_blank', 'noopener,noreferrer');
                      }}
                    />
                  </div>
                  <p className="mt-3 font-mono-tech text-xs text-[#9EA7B3]">{ANAMOL_PROFILE.email}</p>

                  <div className="mt-7 grid grid-cols-2 gap-2.5 text-sm">
                    {SOCIAL_LINKS.filter((s) => s.id !== 'email').map((s) => (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between rounded-xl border border-white/12 bg-[#0E0F12]/85 px-3.5 py-2.5 text-xs font-medium text-[#E5E9F0] transition-colors hover:border-white/40 hover:text-white"
                      >
                        <span className="truncate">{s.label}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#8E97A4]" />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 rounded-2xl border border-white/14 bg-[#0B0C0F]/86 p-6 sm:p-8 lg:col-span-7">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#F5F7FA]">
                      Send a Direct Message
                    </h3>
                    <p className="mt-1 text-xs text-[#9EA7B3]">
                      Prepares a direct email draft via your mail app (no backend email relay configured).
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-xs text-[#A6AEBA]">
                      <span>Name</span>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1.5 h-11 w-full rounded-xl border border-white/14 bg-[#060607]/90 px-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
                      />
                    </label>
                    <label className="block text-xs text-[#A6AEBA]">
                      <span>Email (optional)</span>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 h-11 w-full rounded-xl border border-white/14 bg-[#060607]/90 px-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
                      />
                    </label>
                  </div>

                  <label className="block text-xs text-[#A6AEBA]">
                    <span>Message</span>
                    <textarea
                      required
                      rows={4}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="Collaboration, project idea, or security question..."
                      className="mt-1.5 w-full rounded-xl border border-white/14 bg-[#060607]/90 p-4 text-sm text-[#F5F7FA] placeholder:text-[#66707E]"
                    />
                  </label>

                  <div className="pt-1">
                    <FoldSend
                      onSend={handleFoldSend}
                      onSuccess={() => showToast('Email draft ready in your mail app')}
                      onError={(err) =>
                        showToast(err instanceof Error ? err.message : 'Please complete your message')
                      }
                      label="Send message"
                      pendingLabel="Sending"
                      successLabel="Sent"
                      retryLabel="Try again"
                      background="#242426"
                      color="#fafafa"
                      successColor="#8cd8b6"
                      errorColor="#f29b91"
                      width={176}
                      height={50}
                      radius={14}
                      foldDuration={480}
                      flightDuration={570}
                      resetDelay={1700}
                    />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Clean Minimal Footer */}
        <footer className="border-t border-white/12 bg-[#060607]/86 px-4 py-8 text-xs text-[#9EA7B3] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <p>
              © {new Date().getFullYear()} {ANAMOL_PROFILE.brand} ({ANAMOL_PROFILE.fullName})
            </p>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => setLegalModal('privacy')} className="hover:text-[#F5F7FA]">
                Privacy
              </button>
              <button type="button" onClick={() => setLegalModal('terms')} className="hover:text-[#F5F7FA]">
                Terms
              </button>
              <div className="flex items-center gap-2.5">
                <span className="hidden font-mono-tech text-[11px] text-[#8E97A4] sm:inline">Top</span>
                <SlingButton
                  size={40}
                  padColor="#F5F7FA"
                  iconColor="#060607"
                  accentColor="#F5F7FA"
                  wellColor="#181A1F"
                  bandColor="#5A606D"
                  strokeWidth={2.5}
                  armAt={38}
                  maxPull={110}
                  particles={12}
                  ariaLabel="Sling back to top"
                  onSend={() =>
                    window.scrollTo({ top: 0, behavior: reducedMotionOS ? 'auto' : 'smooth' })
                  }
                />
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/18 bg-[#0E0F12] text-[#F5F7FA]"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedProject.image && (
              <div className="aspect-[16/9] w-full bg-[#060607]">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover grayscale-[70%] contrast-[1.08]"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#9EA7B3]">
                    {selectedProject.category} · <span className="text-[#F5F7FA]">{selectedProject.status}</span>
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{selectedProject.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/14 text-[#A6AEBA] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#B5BCC7]">
                {selectedProject.summary}
              </p>
              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[#9EA7B3]">
                {selectedProject.highlights.map((h) => (
                  <li key={h}>· {h}</li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <p className="font-mono-tech text-xs text-[#A6AEBA]">
                  {selectedProject.stack.join(' · ')}
                </p>
                {selectedProject.link && (
                  <a
                    href={selectedProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5F7FA] px-4 py-2 text-xs font-semibold text-[#060607] hover:bg-white"
                  >
                    <span>View GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Privacy & Terms Dialog */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/18 bg-[#0E0F12] p-6 text-[#F5F7FA]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold capitalize">{legalModal}</h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/14 text-[#A6AEBA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#A6AEBA]">
              {legalModal === 'privacy'
                ? 'This site collects no tracking data, audio, or visitor uploads. All profile details and links are maintained exclusively by the site owner.'
                : 'This portfolio showcases personal development concepts, prototypes, and authorized cybersecurity learning. All external links open safely with rel="noopener noreferrer". Security topics remain strictly ethical and defensive.'}
            </p>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-20 z-50 rounded-xl border border-white/25 bg-[#0E0F12] px-4 py-2.5 text-xs font-medium text-[#F5F7FA] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
