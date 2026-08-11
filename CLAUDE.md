# VANTIS — Project Context

> **Tagline:** Explore the Force.
> **Type:** Immersive WebGL fighter-jet showcase (Project 06 — UI/UX portfolio piece)
> **Owner:** Atharva · MacBook Air M2 · VS Code

---

## What this is
A cinematic, scroll-driven showcase of three real fighter jets — **F-22 Raptor, Dassault Rafale, Su-57 Felon** — modeled after the flow of msport-raptor.com. Deep-dive per jet: scroll reveals parts, spec counters count up, engine-sound toggle, detail side-panels.

**Flow:** Enter screen → Intro video → Hero jet → Scroll part-reveals → Click → Detail panel → Fleet switch (3 jets).

## Aesthetic
Dark, cinematic, editorial. Big grotesk headlines, numbered sections, whitespace, one hero jet, persistent bottom meta-bar. References: msport-raptor.com, augen.pro.

## Design tokens (in src/app/globals.css)
- `--vantis-black: #0a0a0b` (base)
- `--vantis-red: #ee2c3c` (signature accent — CTAs, active states)
- `--vantis-dark: #1a1a1d` (deep-dive bg)
- `--vantis-grey: #8a8a90` (secondary text)
- `--vantis-light-grey: #c9c9ce`
- `--vantis-white: #f4f4f5`
- `--vantis-faint: #2a2a2e` (hairlines)

Tailwind v4 classes available: `bg-vantis-*`, `text-vantis-*`, etc.

## Fonts
- **Space Grotesk** — display/headlines (`.font-display` or `font-display`)
- **Inter** — body/UI (`.font-body`)
Loaded via next/font in src/app/layout.js.

## Stack
Next.js 15 (App Router, JS — no TypeScript, no Turbopack) · Tailwind v4 · React Three Fiber + drei · GSAP + ScrollTrigger · Lenis · Framer Motion · Web Audio API · deploy on Vercel.

## Working style (IMPORTANT)
- Phase-wise builds, concept-first (explain before code)
- Copy-paste-ready terminal commands
- Full-file replacements (not diffs)
- Summary PDF at every phase milestone (dark branded style)
- Professional English in output files; Hinglish in conversation

## 3D models
Sketchfab creator **bohmerang** — F-22, Rafale (M), Su-57. glTF format. Personal-use license → credit in README.

## Roadmap (8 phases)
- [x] **Phase 0** — Scaffold & Brand (tokens, fonts, libraries) ✅ DONE
- [ ] **Phase 1** — Enter screen + intro video
- [ ] **Phase 2** — Hero jet (3D load, camera drift, wordmark)
- [ ] **Phase 3** — Scroll part-reveals (CORE)
- [ ] **Phase 4** — Spec counters + detail panel
- [ ] **Phase 5** — Fleet selector (3 jets)
- [ ] **Phase 6** — Audio, polish, performance
- [ ] **Phase 7** — Deploy & document

## Status
Phase 0 complete. Foundation verified (VANTIS branded test page renders correctly).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
