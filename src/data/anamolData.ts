export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  url: string;
  category: 'Code' | 'Community' | 'Social' | 'Contact' | 'Support';
}

export interface ProjectItem {
  id: string;
  title: string;
  status: 'Prototype' | 'Concept' | 'In Progress';
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  link?: string;
  image?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export interface WorkflowStep {
  id: string;
  index: string;
  title: string;
  hindi: string;
  summary: string;
  detail: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  image: string;
}

export interface AccordionItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  highlights: string[];
}

export interface VaultLink {
  id: string;
  title: string;
  url: string;
  category: 'GitHub' | 'Social' | 'Community' | 'Support' | 'Saved';
  note?: string;
}

export interface PromptItem {
  id: string;
  title: string;
  category: string;
  content: string;
}

export const ANAMOL_PROFILE = {
  brand: 'ANAMOL',
  fullName: 'Anmol Kumar Yadav',
  hindiName: 'अनमोल कुमार यादव',
  role: 'Developer • Ethical Hacker / Cybersecurity Enthusiast',
  tagline:
    'I build websites and apps by day, and I break them (legally) to find bugs and make them safer.',
  hindiWelcome: 'आपका स्वागत है अनमोल कुमार यादव की वेबसाइट पर।',
  email: 'anamolsir7061@gmail.com',
  githubUsername: 'Anamol-yadav7061',
  aboutParagraphs: [
    'I am Anmol Kumar Yadav — a developer and ethical-hacking enthusiast who enjoys building clean web and mobile experiences and examining how real-world systems behave under authorized security research.',
    'Every project here reflects an honest builder journey: concepts, active prototypes, and engineering experiments designed with restraint, speed, and defensive security in mind.',
  ],
  workingOn: 'Web & mobile apps, responsible bug bounty hunting, and authorized security research.',
  learning: 'Ethical hacking, web application security, penetration testing, and full-stack engineering.',
  collaborateOn: 'Web development, app development, bug bounty, and ethical hacking projects.',
  helpWith: 'Advanced web exploitation concepts, API security testing, and scaling apps reliably.',
  askAbout: 'Web development, app development, bug bounty basics, ethical hacking, and account & password security.',
  missingPlaceholders: [
    'Education details — add via src/data/anamolData.ts',
    'Verified bug bounty write-ups / public disclosures',
    'Certifications & resume link (if desired)',
    'Additional live project URLs',
  ],
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'github-main',
    label: 'GitHub',
    handle: 'Anamol-yadav7061',
    url: 'https://github.com/Anamol-yadav7061',
    category: 'Code',
  },
  {
    id: 'github-lab',
    label: 'GitHub Lab',
    handle: 'anamolsir7061-lab',
    url: 'https://github.com/anamolsir7061-lab',
    category: 'Code',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    handle: '@AnamolKumarsir',
    url: 'https://t.me/AnamolKumarsir',
    category: 'Community',
  },
  {
    id: 'discord',
    label: 'Discord',
    handle: 'anamol_706153',
    url: 'https://discord.gg/anamol_706153',
    category: 'Community',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@anamol_7061',
    url: 'https://www.instagram.com/anamol_7061',
    category: 'Social',
  },
  {
    id: 'x',
    label: 'X (Twitter)',
    handle: '@AnamolkumarXA',
    url: 'https://x.com/AnamolkumarXA',
    category: 'Social',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    handle: '@anamolkumar-e1k',
    url: 'https://youtube.com/@anamolkumar-e1k',
    category: 'Social',
  },
  {
    id: 'reddit',
    label: 'Reddit',
    handle: 'u/Devloper7061',
    url: 'https://reddit.com/user/Devloper7061',
    category: 'Community',
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'anamolsir7061@gmail.com',
    url: 'mailto:anamolsir7061@gmail.com',
    category: 'Contact',
  },
  {
    id: 'support',
    label: 'Buy Me a Coffee',
    handle: 'anamolsir7061',
    url: 'https://buymeacoffee.com/anamolsir7061',
    category: 'Support',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'anamol-ai',
    title: 'ANAMOL AI',
    status: 'Prototype',
    category: 'AI & Workflow',
    summary:
      'A zero-budget, hybrid AI social-media manager concept designed to assist content ideation, drafting, and multi-platform workflows.',
    highlights: [
      'Prototype has generated content drafts and a sample video workflow.',
      'Focuses on lean, creator-friendly automation rather than heavy paid stacks.',
      'Does not claim autonomous production posting without verified integrations.',
    ],
    stack: ['Python', 'JavaScript', 'AI Workflows', 'Automation'],
    image: '/src/assets/images/architecture_node_gallery_1797934450546.jpg',
  },
  {
    id: 'findback-india',
    title: 'FindBack India',
    status: 'Concept',
    category: 'Android & Web',
    summary:
      'An all-India lost-item discovery concept planned for both Android and web with bilingual Hindi + English accessibility.',
    highlights: [
      'Planned modules: OTP / Google / email sign-in, maps, and push notifications.',
      'Designed around secure chat and AI similarity search for matching found items.',
      'Status: Architectural concept; full live backend not yet deployed.',
    ],
    stack: ['Android', 'React', 'Maps', 'AI Search'],
    image: '/src/assets/images/cyber_core_gallery_1797934447652.jpg',
  },
  {
    id: 'scamshield-india',
    title: 'ScamShield India',
    status: 'Concept',
    category: 'Cybersecurity',
    summary:
      'A scam-awareness and everyday digital protection idea created to help users identify suspicious messages, phishing flows, and account risks.',
    highlights: [
      'Centers on clear defensive education and safe-reporting habits.',
      'Strictly ethical awareness focus — no offensive tooling.',
      'Status: Concept / research direction.',
    ],
    stack: ['Web Security', 'Awareness', 'JavaScript', 'Node.js'],
    image: '/src/assets/images/security_lab_gallery_1797934447374.jpg',
  },
  {
    id: 'voxora',
    title: 'VOXORA',
    status: 'Concept',
    category: 'Voice & AI',
    summary:
      'A multi-platform voice assistant and reading/book-assistant concept engineered to combine online intelligence with offline speech options.',
    highlights: [
      'Explores low-friction spoken interaction for learning and productivity.',
      'Directly inspired the voice-first Hindi welcome & Q&A studio on this site.',
      'Status: Concept exploring speech synthesis and transcription.',
    ],
    stack: ['Voice UX', 'Audio API', 'Web & Mobile', 'AI'],
    image: '/src/assets/images/architecture_node_gallery_1797934450546.jpg',
  },
  {
    id: 'portfolio-3d',
    title: 'ANAMOL 3D Portfolio',
    status: 'In Progress',
    category: 'WebGL & Motion',
    summary:
      'This personal portfolio combining a calm Three.js 360° background centerpiece, pinned horizontal scroll choreography, auto-detected logo.png profile portrait, and an interactive developer terminal.',
    highlights: [
      'Calm scroll-scrubbed horizontal project showcase inspired by modern editorial portfolios.',
      'Rock-solid readable chapters with one-time entrance transitions and reduced-motion support.',
      'Automatic public/logo.png profile photo detection with instant local upload fallback.',
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS'],
    link: 'https://github.com/Anamol-yadav7061',
    image: '/src/assets/images/cyber_core_gallery_1797934447652.jpg',
  },
];

export const CORE_FOCUS_AREAS = [
  'Web Development',
  'App Development',
  'Bug Bounty',
  'Ethical Hacking',
  'Web Application Security',
  'Penetration Testing',
  'API Security Testing',
  'Full-Stack Development',
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    title: 'Languages',
    description: 'Core languages used across scripting, web apps, systems exploration, and automation.',
    items: ['HTML5', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'PHP', 'Bash', 'Ruby', 'Swift', 'Scala', 'R', 'Julia'],
  },
  {
    id: 'frontend',
    title: 'Frontend & 3D',
    description: 'Responsive interfaces, component systems, data visualization, and interactive WebGL.',
    items: ['React', 'Next.js', 'Nuxt', 'Angular', 'Svelte', 'SolidJS', 'Astro', 'Bootstrap', 'Alpine.js', 'Three.js', 'Chart.js'],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    description: 'Runtimes, REST/GraphQL services, token authentication, and scalable API foundations.',
    items: ['Node.js', 'Bun', 'Deno', 'FastAPI', 'AdonisJS', 'CodeIgniter', 'Apollo GraphQL', 'JWT'],
  },
  {
    id: 'security',
    title: 'Linux & Security Tools',
    description: 'Authorized web testing environments, API inspection, networking fundamentals, and password hygiene.',
    items: ['Linux', 'Kali Linux', 'Networking', 'Postman', 'Insomnia', 'Swagger', 'Bitwarden', 'Ethical Hacking'],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    description: 'Deployment pipelines, reverse proxies, container basics, and version-controlled workflows.',
    items: ['Git', 'GitHub', 'GitLab', 'Docker', 'Vercel', 'Google Cloud', 'Nginx', 'Apache'],
  },
  {
    id: 'data-design',
    title: 'AI, Data, Testing & Design',
    description: 'Machine-learning exploration, automated checks, and crisp UI/UX prototyping tools.',
    items: ['TensorFlow', 'PyTorch', 'Keras', 'Pandas', 'Matplotlib', 'Jest', 'Cypress', 'Mocha', 'Jasmine', 'Figma', 'Illustrator'],
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'discover',
    index: '01',
    title: 'Discover',
    hindi: 'समझना और शोध',
    summary: 'Map the problem, user need, threat surface, and honest constraints before writing code.',
    detail: 'Clarify scope, separate facts from assumptions, and outline defensive boundaries early.',
  },
  {
    id: 'design',
    index: '02',
    title: 'Design',
    hindi: 'संरचना और अनुभव',
    summary: 'Define crisp visual hierarchy, accessible typography, motion grammar, and spatial depth.',
    detail: 'Build responsive grids and motion rules that feel calm, purposeful, and readable across screens.',
  },
  {
    id: 'build',
    index: '03',
    title: 'Build',
    hindi: 'निर्माण और कोड',
    summary: 'Engineer modular components, real 3D geometry, clean APIs, and voice-first flows.',
    detail: 'Keep configuration centralized, avoid brittle hacks, and protect keys server-side.',
  },
  {
    id: 'test',
    index: '04',
    title: 'Test',
    hindi: 'जांच और सुरक्षा',
    summary: 'Inspect keyboard paths, mobile viewports, reduced motion, console cleanliness, and edge cases.',
    detail: 'Validate inputs, audit external links, and verify fallbacks when WebGL or audio is unavailable.',
  },
  {
    id: 'refine',
    index: '05',
    title: 'Refine',
    hindi: 'निरंतर सुधार',
    summary: 'Trim unnecessary weight, sharpen interaction damping, and document what ships honestly.',
    detail: 'Continuously improve usability, performance, and clarity based on real feedback.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-core',
    title: 'Orbital Core Study',
    caption: 'Procedural matte obsidian and brushed silver ring geometry catching crisp white and chrome rim highlights.',
    category: '3D Direction',
    image: '/src/assets/images/cyber_core_gallery_1797934447652.jpg',
  },
  {
    id: 'gal-lab',
    title: 'Night Engineering Desk',
    caption: 'Minimalist graphite workspace built for focused web development, voice interaction, and ethical security research.',
    category: 'Workspace',
    image: '/src/assets/images/security_lab_gallery_1797934447374.jpg',
  },
  {
    id: 'gal-arch',
    title: 'Smoked Glass Architecture',
    caption: 'Layered metallic depth and subtle silver reflection defining the site’s spatial monochrome language.',
    category: 'Art Direction',
    image: '/src/assets/images/architecture_node_gallery_1797934450546.jpg',
  },
];

export const ACCORDION_ITEMS: AccordionItem[] = [
  {
    id: 'acc-dev',
    index: '01',
    title: 'Full-Stack Web & Apps',
    subtitle: 'Modern interfaces & scalable APIs',
    description:
      'Building fast, responsive websites and Android/web concepts with clean state management, semantic structure, and thoughtful ergonomics.',
    image: '/src/assets/images/security_lab_gallery_1797934447374.jpg',
    highlights: ['React & TypeScript', 'Node.js & FastAPI', 'Responsive Mobile-First'],
  },
  {
    id: 'acc-sec',
    index: '02',
    title: 'Ethical Hacking & Security',
    subtitle: 'Authorized research & responsible disclosure',
    description:
      'Learning web application security, penetration testing workflows, and API hardening while keeping every research activity strictly legal and ethical.',
    image: '/src/assets/images/architecture_node_gallery_1797934450546.jpg',
    highlights: ['Kali Linux & Networking', 'OWASP Mindset', 'Account & Password Hygiene'],
  },
  {
    id: 'acc-3d',
    index: '03',
    title: '3D WebGL & Scroll Craft',
    subtitle: 'Restrained depth & crisp readability',
    description:
      'Pairing calm Three.js sculptures with pinned horizontal scroll chapters and clean editorial typography so visuals always support content.',
    image: '/src/assets/images/cyber_core_gallery_1797934447652.jpg',
    highlights: ['Three.js PBR Lighting', 'Pinned Scroll Chapters', 'Readable Contrast'],
  },
];

export const DEFAULT_VAULT_LINKS: VaultLink[] = SOCIAL_LINKS.map((s) => ({
  id: s.id,
  title: s.label,
  url: s.url,
  category:
    s.category === 'Code'
      ? 'GitHub'
      : s.category === 'Community'
      ? 'Community'
      : s.category === 'Support'
      ? 'Support'
      : 'Social',
  note: s.handle,
}));

export const DEFAULT_PROMPTS: PromptItem[] = [
  {
    id: 'prompt-master',
    title: 'Master Portfolio Build Specification',
    category: 'Architecture',
    content:
      'Build a responsive real-3D personal portfolio for ANAMOL (Developer • Ethical Hacker / Cybersecurity Enthusiast) in matte black, charcoal, dark graphite, brushed silver, and crisp white chrome — preserving honest project statuses and zero invented metrics.',
  },
  {
    id: 'prompt-security-audit',
    title: 'Defensive Web Security Checklist',
    category: 'Security',
    content:
      'Review this application strictly for defensive hygiene: verify server-side key handling, input validation, rel="noopener noreferrer" on external links, accessible contrast, and zero exposure of private user identifiers.',
  },
  {
    id: 'prompt-voice-host',
    title: 'Hindi/English Voice Host Persona',
    category: 'Voice UX',
    content:
      'Greet visitors warmly in Hindi welcoming them to Anmol Kumar Yadav’s website, answer questions accurately using only verified profile facts, and match the visitor’s language naturally in 2–4 crisp spoken sentences.',
  },
];

export const MARQUEE_ITEMS = [
  'React',
  'TypeScript',
  'Three.js',
  'Python',
  'Node.js',
  'Kali Linux',
  'Ethical Hacking',
  'API Security',
  'FastAPI',
  'Docker',
  'Google Cloud',
  'Android',
  'GraphQL',
  'Tailwind CSS',
  'Web Audio',
  'Cybersecurity',
];
