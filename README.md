# LIVELY — Noir Atelier (v8.0 Rigged Engine)

**The entire system was deleted and rebuilt from zero.** New architecture, new code in every file (~2,650 lines written fresh), elite feature set, ultra-realism rendering — with every feature from v1–v6 retained and elevated.

Live: https://lively-olive.vercel.app

## What was scrapped → rebuilt
- **Design:** "Noir Atelier" — warm charcoal, bone white, muted champagne hairlines, flat surfaces, serif display type, generous negative space. Applied across every studio.
- **Engines:** `Character2D.jsx` (procedural SVG, full wardrobe/jewellery/patterns/cloth wind), `Character3D.jsx` (Three.js PBR pro studio), `PhotoEditor.jsx` (layered editor + tear), `AIDirector.js` (creative direction), `App.jsx` (Live Studio with WebM recording, Photo Lab, Projects, Library, Admin, Settings).

## v8 Sophisticated 3D Engine — real rigged humanoids
- **Models:** Michelle (Mixamorig rig + Samba Dance clip), X Bot (66-bone Mixamo rig + idle/run/walk clips), RobotExpressive (14 clips) — real skinned GLB humanoids self-hosted in `src/assets/models/`, NOT primitive-glued spheres.
- **Bone rig:** canonical bone map (Mixamorig + RobotExpressive), height-normalised to 1.8u, bone sculpting (head/chest/belly/shoulder/limb), clip playback with crossfade, additive rig pose offsets, TransformControls per bone.
- **Bone-attached wardrobe:** hair/hood/ears, cape, belt, scarf, necklace, watch, bag, headwear (headphones/cap/crown/bow/antenna/earrings), hand props — all follow the skeleton; garment tear + touch reactions preserved.
- **Studio:** 8s keyframe timeline on rig+root, per-part PBR overrides, bloom/DOF, GLB/OBJ/PNG/WebP/turnaround exports.

## Ultra realism pipeline (3D)
- ACES filmic tone mapping + exposure control, sRGB output, PMREM RoomEnvironment IBL
- `MeshPhysicalMaterial` (clearcoat, sheen) finishes: matte/glossy/metallic/neon/clay + per-part overrides
- Procedural quality-scaled textures: 6 skin textures (+bump) and 5 fabric patterns
- Soft PCF shadows, quality tiers (Draft/Balanced/Ultra: pixel ratio, shadow res, texture res)
- Cinematic post: UnrealBloom, Bokeh depth of field, lens FOV 24–90°
- Supersampled exports: PNG/WebP up to 2.5×, 900px turnaround tiles, GLB + OBJ

## Advanced 3D editing
- **Scene Outliner** with raycast click-to-select + gold selection box
- **Transform gizmo** (move/rotate/scale, W/E/R · X, World/Local, per-node reset, persistent edits)
- **Rig & pose offsets** (head, arms, spine, legs, crouch) + **sculpt morphs** (belly, chest, proportions)
- **Animation timeline**: 8s sequencer, scrub, play, ◆ keyframes (rig + root) with interpolation
- **Spring physics** (jiggle/bounce presets), **garment tear** (cloth falls), **touch reactions** with particles
- Wardrobe sets (Royal/Street Luxe/Gala/Sport/Ninja), sleeves, collars, shoe styles, mix-&-match accessories & jewellery metals

## Studios
- **Live Studio** — canvas-composited WebM recording (720p/1080p/1440p), AI Director (14 styles, 9 grades, shot plans, captions), scenes timeline, character overlay with tear/jiggle
- **Character 2D** — full customisation, click-touch hearts, PNG 3×/SVG export
- **Photoshop Pro** — layers, blends, brush/eraser/picker, shapes, text, crop, tear, grades, PNG/JPEG/WebP at 1×/2×/3×
- **Photo Lab, Projects, Library, Admin, Settings** — grading, localStorage persistence, connector status (Supabase/Vercel/Linear/Drive), audit trail, config import/export

## Stack
React 18 · Vite · Three.js (PBR, post-processing) · Supabase (optional sync) · Vercel · Linear
