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


## 🆕 v3.0 — Skin, Touch, Clothes & Interactive Animation
- **Skin system (3D + 2D):** procedural canvas skin textures — natural, freckles, scales, stripes, robot panels, glitter — with detail intensity, bump mapping (3D) and a blush-amount control.
- **Wardrobe system:** interchangeable bottoms (pants / shorts / skirt / none) with segmented 3D legs, layered jacket, hood, belt with buckle and a flowing cape — each with its own colour. **Cloth wind** slider drives cape/skirt sway physics-style animation (CSS in 2D, rigged groups in 3D).
- **Touch interaction:** in 3D, tap directly on the character parts (raycast hit-testing) — head = 💖 poke with squash + blush flare, arms = 👋 wave, legs = ⭐ hop, torso = 😆 tickle wiggle, prop = ✨ 360° spin — with particle bursts and floating emoji sprites. Hovering a body part highlights it in the touch readout. Buttons trigger the same reactions on demand. The 2D stage reacts to clicks with expression/pose swaps + rising hearts.
- **Interaction animation:** changing outfit/skin/finish triggers a squash-and-twirl “pop” on the 3D character; reactions layer over the base pose animation.


## 🆕 v4.0 — Ultra Realism, Tear Feature & Jiggle/Bounce Physics
- **Ultra-realistic rendering (3D):** PBR environment reflections (RoomEnvironment + PMREM), ACES tone mapping, soft 2048px shadows (Ultra), anisotropic skin textures (1024px on Ultra), skin-sheen roughness. **Render quality** selector: Draft / Balanced / Ultra (pixel ratio + shadow resolution).
- **High-quality formats everywhere:** 3D snapshot renders at up to 2.5× resolution, turnaround tiles up to 900px, **WebP** snapshot export, plus PNG, **GLB** and **OBJ** model export. Photoshop exports PNG/JPEG/**WebP** at 1×/2×/3× with high-quality smoothing. Live Studio recording now supports **720p / 1080p / 1440p Ultra**.
- **✂ Tear feature:** in 3D, enable **Tear mode** and tap clothing — cape/jacket/skirt/belt detaches, tumbles to the floor with cloth shards and a burst (change colour/outfit to restore). In Photoshop Pro, the 💥 **Tear tool** drags a jagged rip line (vertical/horizontal, adjustable gap) that splits the composition over paper backing; export captures the rip. The 2D character randomly tears its cape/jacket on tap reactions.
- **Jiggle & bounce physics:** real spring simulation (semi-implicit Euler) driving torso squash, chest jiggle, head-lag, cheek bounce, cape/skirt secondary motion and arm pendulum — with **Natural / Cartoon / Firm / Jelly** presets plus Jiggle & Bounce amount sliders. Touch reactions inject physical impulses into the springs. 2D characters get a squash-and-stretch jiggle animation toggle.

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

## v5.0 — Clothes & Accessories Customisation + Elite System Outlook

**👗 Deep clothes customisation (2D + 3D studios)**
- **One-click Elite Wardrobe Sets** — 👑 Royal Elite, 👜 Street Luxe, 💎 Gala Elite, 🏆 Sport Elite, 🥷 Ninja Luxe (apply outfit, bottoms, shoes, cape/jacket, jewellery, metal, colours & pattern instantly).
- **Sleeve styles** — long (with cuff), short, or none (bare arms) — segmented sleeves in 3D, alpha sleeves in 2D.
- **Collars** — crew ring or turtleneck roll-neck.
- **Fabric patterns** — solid, stripes, checker, camo and stars, procedurally generated as canvas textures in 3D (with bump) and SVG overlays in 2D.
- **Shoe styles** — sneakers, boots (shafted) and heels (with heel cones/spikes).
- **Elite gloves** toggle; full randomiser now rolls sleeves/collar/shoes/pattern/gloves/accessory layers.

**💎 Mix & match accessories & jewellery**
- Toggle any combination of layers simultaneously (legacy single slot still works): 🎧 headphones, 👓 glasses, 🕶 sunglasses, 🧢 cap, 👑 crown, 🎀 bow, 📡 antenna, 💠 earrings, 📿 necklace with glowing gem, ⌚ watch, 🧣 scarf (cloth-wind sway) and 👜 crossbody bag.
- **Jewellery metals** — gold, silver or rose-gold PBR metal for crown/earrings/necklace/watch.
- Dedicated **scarf & bag colour** swatches; accessories persist in saved casts/projects and export with the model.

**✦ Elite system outlook design**
- Whole application re-skinned in a **gold-obsidian** luxury theme: gold-gradient logo, nav, primary buttons, segmented controls, switches, cards, stage frame and scrollbars over deep obsidian panels; gold focus rings and gradient headings.

## v6.0 — Total Rebuild: Luxury Minimal + Advanced 3D Pro Editor

The entire system was scrapped and rebuilt ("scrap it all — keep the features, change everything else"), keeping every v1–v5 feature while adding a professional-grade 3D editing system and a clean **luxury-minimal** outlook: warm charcoal, bone white, muted champagne, hairline borders, flat surfaces and elegant serif display type with generous negative space.

**🏭 Full pro editor (3D Studio)**
- **Scene Outliner** — named hierarchy (root, head, torso, hips, arms, legs, garments, accessories, lighting); click parts in the viewport (raycast) or outliner to select, with a gold selection box.
- **Transform gizmo** — real Three.js TransformControls: Move/Rotate/Scale (W/E/R, X toggles), World/Local space, per-node reset; edits persist across rebuilds.
- **Animation timeline** — 8s sequencer with playhead scrubbing, play/pause, draggable ruler and ◆ keyframes that capture rig pose + root transform and interpolate smoothly.
- **Rig & pose offsets** — head tilt/turn, arm raises, spine bend, leg spread, crouch — all keyframeable.
- **Sculpt morphs** — belly & chest sliders alongside height/head/shoulder/limb proportions.
- **Per-part materials** — override any selected node's finish (matte/glossy/metallic/clay/neon), colour, roughness & metalness; stored in cast/exports.

**🎬 Cinematic system**
- Lens **FOV** control (24°–90°), **bloom** post-processing (UnrealBloom), **depth of field** (BokehPass focused at orbit distance), lighting rigs, camera presets and turntable.

**✦ Luxury minimal outlook**
- Stylesheet rewritten from scratch: serif wordmark/headings, hairline panels, flat champagne controls, calm obsidian-charcoal surfaces — applied consistently to Live Studio, 2D Character, 3D Editor, Photoshop Pro and admin views. All v1–v5 features (wardrobe sets, patterns, jewellery, tear, jiggle physics, ultra exports, AI Director…) retained.
