# 🎬 LIVELY — Live Video Editing Studio

A complete live video & photo editing system in the browser: timeline editor with real
record-and-export, a procedural **live character generator** (animated, fully customisable),
a photo lab, 14 animation styles, an on-device **AI Director**, projects, media library,
and an **admin console** — production-ready on Vercel + Supabase.

![stack](https://img.shields.io/badge/React-18-61dafb) ![Three.js](https://img.shields.io/badge/Three.js-3D-black) ![Vite](https://img.shields.io/badge/Vite-5-646cff) ![Supabase](https://img.shields.io/badge/Supabase-ready-3ecf8e)

## ✨ Features (all functional, no mock buttons)
- **Live Studio** — upload video/photo, multi-clip timeline (video/title/cast tracks), playhead,
  trim / speed / scale / volume / opacity inspector, colour grading (presets + 7 sliders),
  aspect ratios 16:9 · 9:16 · 1:1 · 4:5, text titles with colour/size/position.
- **Record & Export (real)** — captures the live stage canvas to a downloadable **WebM video**,
  plus one-click **PNG frame** export.
- **Character Generator** — procedural SVG characters: 6 species (human, chibi, robot, creature,
  alien, fox), hair, eyes, expressions, outfits, accessories, props, palettes, head sizing,
  6 cast presets, randomiser. 9 live poses (wave, dance, run, jump, hero, talk, sleep, spin, idle).
  Export as **PNG/SVG**, save to cast, send straight to the stage.
- **Photo Lab** — presets + fine adjustments, rotate/flip, crop preview, PNG export via canvas.
- **Animation Styles** — 14 stage-wide styles (Neon Pulse, Anime Bounce, Cinematic Zoom, Glitch,
  Vaporwave, Claymation, VHS, Comic Pop, Dreamy, Cyber, Pixel, Watercolor, Noir, Studio).
- **AI Director** — type a brief (“neon robot DJ…”) and get cast, backdrop, grade, style, title,
  shot list, script, captions & hashtags. Works **offline on-device**; optionally plug any
  OpenAI-compatible endpoint in Settings for generated scripts.
- **Projects & Library** — local persistence, duplicate/delete, JSON import/export, media uploads & URL/Drive-link import.
- **Admin Console** — passcode `LIVELY-ADMIN`: user management (suspend/plan), KPIs, render queue,
  feature flags (incl. maintenance mode), audit trail.
- **Auth (demo-local)** — sign-in modal stores a local profile; upgrade path to Supabase Auth is wired in Settings.


## 🆕 v2.0 — 360° 3D Character Creator + Photoshop Pro
- **Character 3D 360°** (`src/engine/Character3D.jsx`, Three.js): drag-orbit / pinch / scroll in a real-time 3D viewport with turntable, camera presets (Front · ¾ · Side · Back · Top · Hero Low), procedural characters (6 species, proportions — height/head/shoulders/limbs, hair, outfits incl. armour & spacesuit, accessories, hand props), material finishes (matte/glossy/metallic/neon/clay), 4 lighting rigs, animated 3D poses. Exports: **PNG snapshot, 360° turnaround sheet, GLB model**, and “Send render to Live Stage”.
- **Photoshop Pro** (`src/engine/PhotoEditor.jsx`): layered canvas editor (1200×900) — image/paint/text/shape layers with visibility, reorder, duplicate, opacity & 9 blend modes; brush & eraser with size/opacity/colour, eyedropper, move tool, rectangular selection (fill/clear), crop, zoom, undo/redo history, document grade, canvas colour; export **PNG/JPEG**, save/load project JSON, send composition to the Live Stage. Auto-saves locally.

## 🚀 Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
```

## ☁️ Production wiring
| Service | Setup |
|---|---|
| **Supabase** | Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor (creates `lively_*` tables + RLS), then set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (see `.env.example`). App runs fully offline until connected. |
| **Vercel** | `vercel.json` included (Vite preset). Import the GitHub repo or `vercel deploy`. |
| **AI (optional)** | `VITE_AI_BASE_URL`, `VITE_AI_API_KEY`, `VITE_AI_MODEL` — any OpenAI-compatible endpoint. |
| **Linear** | Roadmap board lives in the connected Linear workspace (team `Omniverse.x`). |
| **Google Drive** | Upload exports/assets via the Drive-connected agent workspace; in-app, paste Drive/file links into the Media Library. |

## 🗂 Structure
```
src/App.jsx                  — studio shell: editor, photo lab, AI, library, projects, admin, settings
src/engine/Character.jsx     — procedural animated character engine (SVG) + presets/randomiser
src/engine/aiDirector.js     — brief parser → scene/script/captions + animation style library
src/engine/Character3D.jsx   — Three.js 360° character creator (orbit, materials, lighting, GLB/turnaround export)
src/engine/PhotoEditor.jsx   — Photoshop-grade layered editor (brushes, blends, selection, crop, export)
src/styles.css               — design system + pose & stage keyframes
supabase/schema.sql          — database schema (projects, characters, profiles, renders, audit)
```

## 🔐 Admin demo
Settings → Admin → passcode `LIVELY-ADMIN`. Change before real launch; production admin should
be a Supabase `lively_profiles.role = 'admin'` row enforced by RLS.
