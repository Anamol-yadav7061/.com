export type MotionPresetName = 'minimal' | 'smooth' | 'premium' | 'expressive' | 'custom';

export interface MotionEffectsConfig {
  liquidCursor: boolean; // 01
  scrollStorytelling: boolean; // 02
  typographyMotion: boolean; // 03
  pageTransitions: boolean; // 04
  interactiveSpotlight: boolean; // 05
  tiltCards: boolean; // 06
  // 07 is Theme toggle (stored separately)
  liquidDistortion: boolean; // 08
  venomCta: boolean; // 09
  aspireGallery: boolean; // 10
  particleField: boolean; // 11 (geometric constellation)
  imageAccordion: boolean; // 12
  parallax3d: boolean; // 13
}

export interface MotionSettings {
  masterEnabled: boolean;
  preset: MotionPresetName;
  intensity: number; // 0..1
  speed: number; // 0.4..1.8
  stiffness: number; // 80..320
  damping: number; // 12..40
  effects: MotionEffectsConfig;
}

export const MOTION_PRESETS: Record<Exclude<MotionPresetName, 'custom'>, Omit<MotionSettings, 'preset'>> = {
  minimal: {
    masterEnabled: true,
    intensity: 0.25,
    speed: 0.65,
    stiffness: 160,
    damping: 32,
    effects: {
      liquidCursor: false,
      scrollStorytelling: true,
      typographyMotion: false,
      pageTransitions: true,
      interactiveSpotlight: false,
      tiltCards: false,
      liquidDistortion: false,
      venomCta: false,
      aspireGallery: true,
      particleField: false,
      imageAccordion: true,
      parallax3d: false,
    },
  },
  smooth: {
    masterEnabled: true,
    intensity: 0.55,
    speed: 0.9,
    stiffness: 150,
    damping: 26,
    effects: {
      liquidCursor: true,
      scrollStorytelling: true,
      typographyMotion: true,
      pageTransitions: true,
      interactiveSpotlight: true,
      tiltCards: true,
      liquidDistortion: false,
      venomCta: true,
      aspireGallery: true,
      particleField: true,
      imageAccordion: true,
      parallax3d: true,
    },
  },
  premium: {
    masterEnabled: true,
    intensity: 0.78,
    speed: 1.0,
    stiffness: 190,
    damping: 24,
    effects: {
      liquidCursor: true,
      scrollStorytelling: true,
      typographyMotion: true,
      pageTransitions: true,
      interactiveSpotlight: true,
      tiltCards: true,
      liquidDistortion: true,
      venomCta: true,
      aspireGallery: true,
      particleField: true,
      imageAccordion: true,
      parallax3d: true,
    },
  },
  expressive: {
    masterEnabled: true,
    intensity: 1.0,
    speed: 1.35,
    stiffness: 240,
    damping: 18,
    effects: {
      liquidCursor: true,
      scrollStorytelling: true,
      typographyMotion: true,
      pageTransitions: true,
      interactiveSpotlight: true,
      tiltCards: true,
      liquidDistortion: true,
      venomCta: true,
      aspireGallery: true,
      particleField: true,
      imageAccordion: true,
      parallax3d: true,
    },
  },
};

export const DEFAULT_MOTION_SETTINGS: MotionSettings = {
  preset: 'premium',
  ...MOTION_PRESETS.premium,
};

export const MOTION_FEATURE_LIST: Array<{
  key: keyof MotionEffectsConfig;
  index: string;
  label: string;
  note: string;
}> = [
  { key: 'liquidCursor', index: '01', label: 'Liquid Cursor Physics', note: 'Desktop-only spring follower & subtle trail' },
  { key: 'scrollStorytelling', index: '02', label: '3D Scroll Storytelling', note: 'Scroll-synced WebGL orbit & reveal depth' },
  { key: 'typographyMotion', index: '03', label: 'Typography Motion', note: 'Accessible staggered headline reveals' },
  { key: 'pageTransitions', index: '04', label: 'Cinematic Transitions', note: 'Smooth section glides preserving history' },
  { key: 'interactiveSpotlight', index: '05', label: 'Interactive Spotlight', note: 'Pointer-responsive soft radial glow' },
  { key: 'tiltCards', index: '06', label: '3D Tilt Cards', note: 'Bounded spring-reset perspective cards' },
  { key: 'liquidDistortion', index: '08', label: 'Liquid Distortion', note: 'Subtle SVG displacement in showcase lab' },
  { key: 'venomCta', index: '09', label: 'Venom Organic CTA', note: 'Liquid-inspired morphing primary button' },
  { key: 'aspireGallery', index: '10', label: 'Aspire Gallery', note: 'Responsive showcase + keyboard lightbox' },
  { key: 'particleField', index: '11', label: 'Constellation Particles', note: 'Interactive obsidian/cyan geometric mesh' },
  { key: 'imageAccordion', index: '12', label: 'Image Accordion', note: 'Expandable focus panels with keyboard support' },
  { key: 'parallax3d', index: '13', label: 'Advanced 3D Parallax', note: 'Bounded layered depth responding to pointer' },
];

export const MOTION_STORAGE_KEY = 'anamol_motion_settings_v1';

export function loadMotionSettings(): MotionSettings {
  try {
    const raw = localStorage.getItem(MOTION_STORAGE_KEY);
    if (!raw) return DEFAULT_MOTION_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<MotionSettings>;
    return {
      ...DEFAULT_MOTION_SETTINGS,
      ...parsed,
      effects: {
        ...DEFAULT_MOTION_SETTINGS.effects,
        ...(parsed.effects || {}),
      },
    };
  } catch {
    return DEFAULT_MOTION_SETTINGS;
  }
}

export function saveMotionSettings(settings: MotionSettings): void {
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
