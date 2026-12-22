# MOTION.md — ANAMOL 13-Feature Motion System

All motion controls live in `src/lib/motionConfig.ts` and are exposed via the accessible **Motion Control Center** (`src/components/MotionControlCenter.tsx`). OS `prefers-reduced-motion` is respected globally.

| # | Feature | Implementation File | Status |
|---|---|---|---|
| 01 | Liquid Cursor Physics | `src/components/LiquidCursor.tsx` | PASS (desktop fine-pointer, non-blocking) |
| 02 | 3D Scroll Storytelling | `src/components/WorldCanvas.tsx`, `src/App.tsx` | PASS (damped scroll-choreographed Three.js camera + reveal observer) |
| 03 | Typography Motion | `src/App.tsx` (`useTypewriter`) | PASS (selectable accessible text, pauses when disabled) |
| 04 | Cinematic Section Transitions | `src/index.css`, `src/App.tsx` | PASS (compositor-only opacity/transform, preserves smooth scroll) |
| 05 | Interactive Spotlight | `src/components/LiquidCursor.tsx` | PASS (pointer-responsive local radial glow) |
| 06 | 3D Tilt Cards | `src/components/TiltCard.tsx` | PASS (bounded spring reset, touch disabled) |
| 07 | Intelligent Dark/Light Theme | `src/index.css`, `src/App.tsx` | PASS (Tailwind v4 `@custom-variant dark`, persisted) |
| 08 | Liquid Distortion | `src/App.tsx` SVG filter + `src/components/AspireGallery.tsx` | PASS (optional SVG displacement with static fallback) |
| 09 | Venom-style Organic CTA | `src/index.css` `.liquid-btn`, `src/App.tsx` | PASS (liquid-inspired morphing blue/cyan/violet glow button) |
| 10 | Aspire Gallery | `src/components/AspireGallery.tsx` | PASS (responsive grid, lightbox, keyboard `←/→/ESC`, touch swipe) |
| 11 | Particle Constellation | `src/components/ConstellationCanvas.tsx` | PASS (pointer-reactive geometric mesh instead of unprovided portrait) |
| 12 | Image Accordion | `src/App.tsx` (`ACCORDION_ITEMS`) | PASS (expandable focus panels with keyboard/touch toggle) |
| 13 | Advanced 3D Parallax | `src/components/WorldCanvas.tsx` | PASS (bounded pointer + scroll 3D parallax with reduced-motion fallback) |
