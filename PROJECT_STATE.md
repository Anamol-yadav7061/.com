# PROJECT_STATE.md — ANAMOL 3D Portfolio & Voice Studio

## Architecture
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@custom-variant dark`), Three.js PBR WebGL.
- **Backend**: Express (`server.ts`) mounting Vite middleware in dev and serving `dist/` in production.
- **Voice & AI**: Server-side `@google/genai` (`gemini-helium` Q&A with optional `google_search` grounding, `gemini-3.8-flash-lite-tts` unary WAV TTS, `gemini-3.5-transcribe` mic transcription).
- **Soundtrack**: Zero-dependency procedural Web Audio API ambient bed with live FFT visualizer and automatic voice ducking.

## Palette & Brand Compliance
- Approved palette applied: matte black (`#05070B`), deep navy (`#0B1120`), electric blue (`#2E7BFF`), cyan (`#22D3EE`), metallic silver (`#D8E0EB`), restrained violet (`#7C5CFA`).
- Avoids orange, saffron, red, and pink.
- All verified public links from Anmol's README included with `rel="noopener noreferrer"`.
- Project statuses labeled honestly (`Prototype`, `Concept`, `In Progress`).

## Editable Data Location
- Update all profile info, skills, projects, social links, and prompts in `src/data/anamolData.ts`.
- Visitors/Anmol can also import `.txt`, `.md`, `.json`, or `.csv` files directly inside the **Links & Vault** section to extract URLs or store prompts in `localStorage`.

## Honest Missing / Follow-Up Items
- Education history, resume URL, verified bug bounty write-ups, and additional live project URLs are intentionally left blank rather than invented.
- Contact form prepares a `mailto:` draft (no backend email relay configured).
- GitHub publishing was not run (requires separate explicit approval).
