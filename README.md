# SYNAPSE — A Universe of Intelligence

> **Exploring Intelligence. Engineering Possibilities.**  
> Personal AI/ML engineering, computational neuroscience, computer vision, and applied systems portfolio of **Ishita Singh** (B.Tech CSE, NIET Greater Noida · CGPA: 9.58/10).

**Target Deployment URL:** `https://codeishitech.github.io/synapse-portfolio/`

---

## Overview

SYNAPSE combines an interactive Three.js / React Three Fiber 3D neural manifold hero and specimen inspector, research domain pages, technical project case studies grounded in a verified audit of 24 public GitHub repositories (`docs/REPOSITORY_AUDIT.md`), interactive signal/architecture visualizers, a CLI terminal, and static GitHub Pages routing (`HashRouter`).

### Four Interconnected Worlds

1. **Neuroverse (`/universe/neuroverse`)** — Computational Neuroscience, NeuroAI, and EEG/BCI research (`MotorMind-EEG-BCI`, `V1 Neural Response Modelling`).
2. **Vision World (`/universe/vision-world`)** — Computer Vision, OpenCV preprocessing, HOG/SIFT descriptors, and ongoing 52-class transfer learning research (`Character_Recog` at NIET).
3. **Applied Intelligence (`/universe/applied-intelligence`)** — Full-stack AI engineering, explainable agents, geospatial risk modeling, and deployed tools (`LandslideGuard SIH26001`, `PureScan`, `AI Shopping Decision Agent`, `Ascendra`, `NeuroShield-AI`, `MindForge`).
4. **Research Station (`/universe/research-station` & `/research`)** — Cross-domain inquiries, reinforcement learning simulations (`Inventory-rl-dqn`), document/contract pipelines, and medical ML foundations.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router (`HashRouter`)
- **3D & Spatial Motion:** Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP + ScrollTrigger, Motion
- **Data & Interactive Visualizers:** Recharts, custom HTML5 Canvas EEG/Neural Signal Visualizers, SVG optical/geospatial schematics
- **Icons & Typography:** Lucide React, Space Grotesk, Inter, JetBrains Mono

---

## Project Structure

- `docs/REPOSITORY_AUDIT.md` — Audited inventory and verified metrics across all 24 public repositories under `https://github.com/codeishitech`
- `src/data/` — Modular editable portfolio data (`profile.ts`, `projects.ts`, `skills.ts`, `achievements.ts`, `research.ts`, `worlds.ts`)
- `src/components/visualizers/` — Interactive project-specific visualizers (`MotorMindVisualizer`, `V1EncodingVisualizer`, `CharacterRecogVisualizer`, `PureScanVisualizer`, `LandslideVisualizer`, `ShoppingAgentVisualizer`, `NeuralNetworkVisualizer`)
- `src/three/` — Procedural textures, lighting studio environment, opening 3D intro, Hero neural manifold canvas, and domain neural specimen inspector
- `src/pages/` — Home, Universe, World Showcase, Project Case Studies, Mission Control, Research, About, and Contact

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Type Check & Production Build

```bash
npm run lint
npm run build
```

Production assets are output to `dist/` with `base: '/synapse-portfolio/'` configured in `vite.config.ts`.

---

## Adding Your Resume PDF

1. Place your PDF file at `public/resume/Ishita_Singh_Resume.pdf`.
2. In `src/data/profile.ts`, change `resumeConfigured: false` to `resumeConfigured: true`.

---

## Deploying to GitHub Pages

This repository includes `.github/workflows/deploy.yml` configured for automated static deployment:

1. Push the project to a GitHub repository named `synapse-portfolio` under `https://github.com/codeishitech/synapse-portfolio` on the `main` branch.
2. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Trigger or wait for the `Deploy SYNAPSE Portfolio to GitHub Pages` workflow to complete.
4. Access the published site at `https://codeishitech.github.io/synapse-portfolio/`.

---

## Verified Links

- **GitHub:** https://github.com/codeishitech
- **LinkedIn:** https://www.linkedin.com/in/ishita-singh-a72125346/
- **LeetCode:** https://leetcode.com/u/codeishitech/
- **Kaggle:** https://www.kaggle.com/singhishitaa
