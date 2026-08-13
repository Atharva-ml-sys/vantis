# VANTIS — Explore the Force

An immersive, cinematic WebGL showcase of the world's most iconic military aircraft. Scroll through a fleet of three legendary jets — the **F-22 Raptor**, **Dassault Rafale**, and **SR-71 Blackbird** — each rendered in real-time 3D with scroll-driven camera choreography, part-by-part reveals, animated specifications, and spatial audio.

**🔗 Live:** [vantis-virid.vercel.app](https://vantis-virid.vercel.app) · **Project 06**

---

## Overview

VANTIS is a design-led, front-end-only experience modeled after premium automotive and aviation editorial sites. The goal: prove product thinking — brand, flow, layout hierarchy, motion, and taste — not just raw 3D capability.

Each aircraft has its own data-driven experience:

- **F-22 Raptor** — air superiority · engine + missile reveals
- **Dassault Rafale** — omnirole 4.5-gen · engine + Meteor + SCALP reveals
- **SR-71 Blackbird** — Mach 3+ reconnaissance · engine + pilot-helmet reveals

---

## Features

- **Cinematic entry** — branded enter screen, letterboxed intro video, theatre-style transitions
- **Real-time 3D** — React Three Fiber scenes with cinematic lighting and camera orbits
- **Scroll-driven reveals** — the camera moves through each jet as you scroll, isolating and highlighting parts
- **Model swaps** — dedicated detailed 3D models (engines, missiles, helmet) fade in for their section
- **Fleet selector** — switch between three aircraft, each with bespoke copy and accurate specifications
- **Animated spec counters** — performance figures count up on scroll
- **Detail dossier** — a tabbed side panel with deeper, historically accurate information
- **Spatial audio** — ambient bed plus engine/missile sounds tied to on-screen swaps, with a mute toggle
- **Performance** — per-jet lazy loading, Draco-compressed models, three.js isolated to its own chunk
- **Responsive** — a graceful static fallback for mobile / low-power devices

---

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **3D:** React Three Fiber + drei (Three.js)
- **Animation:** GSAP + ScrollTrigger, Framer Motion
- **Smooth scroll:** Lenis
- **Styling:** Tailwind CSS v4
- **Audio:** HTML5 Audio (custom manager)
- **Deployment:** Vercel
- **Asset pipeline:** gltf-transform (Draco compression + texture optimization)

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Build for production:

```bash
npm run build
```

---

## Credits

3D models sourced from Sketchfab and used under their respective licenses. Audio from Pixabay (royalty-free). Aesthetic inspired by premium automotive and aviation editorial sites.

_Detailed asset attributions to be finalized._

---

## Notes

VANTIS is a portfolio project built for demonstration purposes. All aircraft, manufacturer names, and specifications are used for educational and showcase purposes only. Not affiliated with any manufacturer or armed force.

---

*Built as Project 06 — a study in cinematic WebGL, product design, and front-end craft.*