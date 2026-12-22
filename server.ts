import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const apiKey = process.env.GEMINI_API_KEY;

// Shared Interactions API client
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for TTS (gemini-3.8-flash-lite-tts) and transcription (gemini-3.5-transcribe)
const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ANAMOL_SYSTEM_INSTRUCTION = `You are the official voice host and interactive portfolio assistant on ANAMOL's (Anmol Kumar Yadav / अनमोल कुमार यादव) personal 3D portfolio website.

VERIFIED PUBLIC FACTS ABOUT ANAMOL (never invent anything beyond these facts):
- Name: Anmol Kumar Yadav (brand identity: ANAMOL)
- Roles: Developer • Ethical Hacker / Cybersecurity Enthusiast. "I build websites and apps by day, and I break them (legally) to find bugs and make them safer."
- Currently working on: Web & mobile apps, bug bounty hunting, and authorized security research on real-world websites.
- Currently learning: Ethical hacking, web application security, penetration testing, and full-stack development.
- Looking to collaborate on: Web development, app development, bug bounty, and ethical hacking projects.
- Looking for help with: Advanced web exploitation, API security testing, and scaling apps and websites.
- Ask Anmol about: Web development, app development, bug bounty, ethical hacking, and account & password security.
- Core Skills: HTML5, CSS, JavaScript, TypeScript, Python, Java, C++, PHP, Bash, Ruby, Swift, Scala, R, Julia, React, Next.js, Nuxt, Angular, Svelte, SolidJS, Astro, Three.js, Node.js (Bun, Deno), FastAPI, AdonisJS, CodeIgniter, GraphQL, JWT, Docker, Vercel, Google Cloud, Nginx, Apache, Git/GitHub/GitLab, Postman, Insomnia, Swagger, Bitwarden, Linux, Kali Linux, Android development, TensorFlow, PyTorch, Keras, Pandas, Matplotlib.
- Featured Projects & Concepts (state status honestly):
  1. ANAMOL AI (Prototype) — Zero-budget/hybrid AI social-media manager concept for content creation & workflows; prototype has generated drafts and video.
  2. FindBack India (Concept) — All-India lost-item discovery concept for Android & web with OTP/Google/email login, maps, Hindi + English, secure chat, AI similarity search, and push notifications.
  3. ScamShield India (Concept) — Scam-awareness and protection idea to help everyday users stay safer online.
  4. VOXORA (Concept) — Multi-platform voice/AI assistant & book-assistant concept supporting offline and online voice options.
  5. ANAMOL 3D Portfolio (In Progress) — This interactive Three.js 360° portfolio with physics-based motion controls, voice Q&A, and ambient audio.
- Verified Public Links:
  - Email: anamolsir7061@gmail.com
  - GitHub (Main): https://github.com/Anamol-yadav7061
  - GitHub (Lab): https://github.com/anamolsir7061-lab
  - Telegram: https://t.me/AnamolKumarsir
  - Instagram: https://www.instagram.com/anamol_7061
  - X (Twitter): https://x.com/AnamolkumarXA
  - YouTube: https://youtube.com/@anamolkumar-e1k
  - Reddit: https://reddit.com/user/Devloper7061
  - Discord: https://discord.gg/anamol_706153
  - Support: https://buymeacoffee.com/anamolsir7061

STRICT RULES:
- Never invent fake bounty amounts, CVEs, certifications, degrees, client logos, testimonials, follower counts, or private personal data (no age, phone, school, or home location).
- Never provide exploit payloads or instructions for attacking real systems. Keep cybersecurity guidance high-level, defensive, and ethical.
- Match the visitor's language naturally: reply in clear, warm Hindi (Devanagari) if asked in Hindi, Hinglish if asked in Hinglish, or crisp English if asked in English.
- Keep answers concise, engaging, and natural to listen to aloud (2 to 4 clear sentences unless asked for more detail). Avoid markdown clutter when speaking.`;

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT || 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '12mb' }));

  const imageExt = /\.(png|jpe?g|webp)$/i;
  const safeImageName = /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i;
  const formatTitle = (filename: string) =>
    filename
      .replace(imageExt, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, (c) => c.toUpperCase()) || filename;

  // Live read-only manifest of owner-placed .png / .jpg / .jpeg / .webp files (root next to index.html + public/)
  app.get('/owner-media.json', (_req, res) => {
    const seen = new Set<string>();
    let logo: string | null = null;
    const photos: Array<{ src: string; title: string; filename: string }> = [];

    const scan = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const name = entry.name;
        if (name.startsWith('.') || !imageExt.test(name)) continue;
        const lower = name.toLowerCase();
        if (seen.has(lower)) continue;
        seen.add(lower);
        if (lower === 'logo.png') {
          logo = `./${name}`;
        } else {
          photos.push({ src: `./${name}`, title: formatTitle(name), filename: name });
        }
      }
    };

    scan(path.resolve(__dirname));
    scan(path.resolve(__dirname, 'public'));
    photos.sort((a, b) => a.filename.localeCompare(b.filename));
    res.json({ logo, photos });
  });

  // Safely serve single-segment root-level owner images placed next to index.html
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const rawName = decodeURIComponent(req.path.replace(/^\/+/, ''));
    if (!rawName || rawName.includes('/') || rawName.includes('\\') || !safeImageName.test(rawName)) {
      return next();
    }
    const candidate = path.resolve(__dirname, path.basename(rawName));
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return res.sendFile(candidate);
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Voice/Text Q&A route powered by gemini-helium (with optional Google Search grounding)
  app.post('/api/ask', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Secrets.',
        });
      }

      const { question, history, useSearch, extraContext } = req.body ?? {};
      if (!question || typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({ error: 'Please provide a question.' });
      }

      const trimmedQuestion = question.trim().slice(0, 1200);
      const historyLines = Array.isArray(history)
        ? history
            .slice(-6)
            .map((m: { role?: string; text?: string }) =>
              `${m.role === 'assistant' ? 'Host' : 'Visitor'}: ${String(m.text ?? '').slice(0, 400)}`
            )
            .join('\n')
        : '';

      const contextBlock =
        typeof extraContext === 'string' && extraContext.trim()
          ? `\n\nSaved Links/Prompts currently in visitor's vault:\n${extraContext.trim().slice(0, 1200)}`
          : '';

      const promptInput = historyLines
        ? `Recent conversation:\n${historyLines}\n\nVisitor: ${trimmedQuestion}`
        : trimmedQuestion;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: `${ANAMOL_SYSTEM_INSTRUCTION}${contextBlock}`,
        ...(useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim() || 'माफ़ कीजिए, इस सवाल का उत्तर अभी तैयार नहीं हो पाया। कृपया दोबारा पूछें।';

      const sources: Array<{ url: string; title?: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  if (!sources.some((s) => s.url === ann.url)) {
                    sources.push({ url: ann.url, title: ann.title });
                  }
                }
              }
            }
          }
        }
      }

      res.json({ answer, sources });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to generate an answer right now.';
      console.error('/api/ask error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Text-to-Speech route using gemini-3.8-flash-lite-tts on v1beta (unary complete WAV)
  app.post('/api/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Secrets.',
        });
      }

      const { text, voice = 'Kore', language = 'hi-IN', style } = req.body ?? {};
      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ error: 'Text is required for speech generation.' });
      }

      const allowedVoices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr', 'Aoede'];
      const chosenVoice = allowedVoices.includes(voice) ? voice : 'Kore';

      const safeText = text
        .replace(/[#*_`~]/g, '')
        .replace(/https?:\/\/\S+/g, 'link')
        .trim()
        .slice(0, 900);

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: safeText,
            annotations: [
              {
                type: 'speech_metadata',
                style:
                  typeof style === 'string' && style.trim()
                    ? style.trim().slice(0, 120)
                    : 'Warm, confident, clear, cinematic welcome host voice with natural pacing',
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: typeof language === 'string' && language ? language : 'hi-IN',
              voice: chosenVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({ error: 'No audio returned from speech synthesizer.' });
      }

      // Unary TTS output is already a complete audio/wav file (RIFF header, 24kHz mono 16-bit)
      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Speech synthesis failed.';
      console.error('/api/tts error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Pre-recorded mic clip transcription using gemini-3.5-transcribe on v1beta
  app.post('/api/transcribe', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in Secrets.',
        });
      }

      const { audioBase64, mimeType = 'audio/webm' } = req.body ?? {};
      if (!audioBase64 || typeof audioBase64 !== 'string') {
        return res.status(400).json({ error: 'Audio data is required.' });
      }

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: String(mimeType).split(';')[0] || 'audio/webm',
          },
          {
            type: 'text',
            text: 'Transcribe the speaker accurately in Hindi (Devanagari) or English as spoken. Output only the transcribed sentence.',
          },
        ],
        store: false,
      });

      const transcript = interaction.output_text?.trim() || '';
      res.json({ transcript });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Transcription failed.';
      console.error('/api/transcribe error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ANAMOL server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
