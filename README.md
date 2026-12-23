# Eldritch Portal — 3D WebGL Developer Portfolio

**Digitran Tech Solutions | Java Full Stack Developer**

A Doctor Strange-inspired, scroll-driven 3D WebGL portfolio that invites visitors to step through a golden mandala into a cosmic gallery of projects, skills, and experience. Built with raw Three.js, procedural GLSL shaders, and GSAP — no image assets, 100% code-generated.

[![Live Demo](https://img.shields.io/badge/Live%20Demo—%20Coming%20Soon-ff6f61?style=for-the-badge)](https://portal-eldritch.vercel.app)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org)
[![GSAP](https://img.shields.io/badge/GSAP-88CEFF?style=for-the-badge&logo=greensock&logoColor=black)](https://greensock.com)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
[](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

---

## Overview

Eldritch Portal is a single-page, scroll-driven 3D portfolio experience. Visitors scroll (or click **Enter the Portal**) and the camera plunges through a procedural golden mandala into a cosmic gallery displaying projects, skills, experience, and contact information. Everything — from the mandala geometry to the particle fields — is generated in code using Three.js and custom GLSL shaders. No texture images, no .glb files, zero third-party 3D assets.

The design targets recruiter-friendly performance: the page never blocks first paint, WebGL initialization is wrapped in try/catch with graceful fallbacks, and all asset loads are non-blocking.

## Features

- **Procedural 3D mandala** — dynamically generated LineSegments and rune glyphs, no assets
- **Golden glow post-processing** — EffectComposer + UnrealBloomPass with DPR-capped ACES tone mapping
- **Scroll-driven camera journey** — four staged stages (spell → plunge → gallery → exit) all driven by a single scroll progress value
- **HUD system** — six sheets (hero, about, skills, experience, projects, contact) that animate in sync with scroll progress
- **GPU-optimized** — pixel ratio capped at 2 for 4K clarity, bloom strength tuned for mobile/desktop
- **Reduced-motion respect** — `prefers-reduced-motion` media query disables animated hero intro
- **No-blocking asset loads** — all Three.js resources create after first paint; critical CSS inlines
- ** try/catch safety net** — `safeBoot()` wraps the entire boot sequence; any init error logs to console and shows a friendly fallback UI

## Architecture

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Scene** | Three.js r170 | 3D canvas, camera, lights, post-processing |
| **Shaders** | GLSL (embedded via `/* glsl */` templates) | Procedural mandala, particle materials, bloom effects |
| **Animation** | GSAP + ScrollTrigger | Staged hero intro, card staggers, pointer parallax |
| **Build** | Vite 5 | ES modules, Terser minification, ACES tone mapping |
| **Data** | JavaScript object (`src/main.js`) | All portfolio content in one `portfolioData` object |
| **Styling** | CSS custom properties | Space Grotesk + Syne typography, glassmorphism, responsive grid |

### Data Flow

1. `src/main.js` exports `portfolioData` — the single source of truth for all content
2. `src/hud.js` consumes `portfolioData` and fills the DOM HUD sheets
3. `src/portal.js` builds the Three.js scene and reacts to scroll progress (`p ∈ [0,1]`)
4. `boot()` wraps everything in try/catch; `safeBoot()` catches init errors gracefully
5. RAF loop drives: scroll damping → camera path → HUD sheets → portal transforms → post-processing

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev        # http://localhost:5173

# 3. Build for production + preview
npm run build      # zero-error build
npm run preview    # http://localhost:4173
```

## Resume Disclaimer

The resume PDF (`public/Sudarshana_Murthy_Vishnubhotla.pdf`) is **intentionally excluded from this repository** per the project owner's privacy terms. The site references the PDF via `portfolioData.resumeUrl`, but the file is not tracked or committed to Git. Visitors who have the resume available through other channels can access it directly; the UI will gracefully degrade if the PDF is absent.

## Screenshots / Preview Notes

- **Hero stage** — mandala blooms, hero copy fades in via GSAP; scroll triggers portal plunge
- **Plunge stage** — camera rushes through warp streaks, FOV surges from 54° to 78°
- **Gallery stage** — cosmic dust, orbital rings, project cards cross-fade as you scroll; each card (About, Skills, Experience, Projects) enters from side
- **Exit stage** — camera glides to miniature closing ring + contact card with Email / Resume / LinkedIn / GitHub

> **Note:** Because all 3D is procedural (no baked textures or models), the site runs on virtually any GPU. On mobile, particle counts and DPR are automatically downscaled for smooth 60fps.

## Skills Showcase (from the portfolio)

- **Languages:** Python, TypeScript, JavaScript, SQL
- **Frameworks:** React, Node.js, Express.js
- **Cloud & Data:** AWS, Docker, Git, PostgreSQL, Drizzle ORM
- **AI & Agents:** Mastra, MCP, CopilotKit, RAG, Zod, LLM Orchestration

## Contact

Have a role, a project, or an impossible idea? The portal is always open.

- **Email:** sudarshan0308@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/sudarshanamurthy
- **GitHub:** https://github.com/sudarshan0308

---

*Built with raw Three.js, GSAP & procedural shaders — no 3D assets, no images.  
Digitran Tech Solutions | Java Full Stack Developer*
