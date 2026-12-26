import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { SWATCHES } from './Character2D.jsx';

/* ============================================================
   LIVELY v7 — Character3D Pro Studio (written from scratch)
   Ultra-realism PBR pipeline · pro editor (outliner, gizmo,
   rig, sculpt, materials, keyframe timeline) · cinematic FX ·
   spring physics · garment tear · touch reactions · exports.
   ============================================================ */

export const CHAR3D_DEFAULT = {
  name: 'Nova-3D', species: 'human', skin: '#f2c49b', hairStyle: 'spiky', hairColor: '#22d3ee',
  outfit: 'hoodie', outfitColor: '#7c3aed', shoeColor: '#facc15',
  accessory: 'headphones', prop: 'mic', pose: 'wave',
  height: 1, headScale: 1, shoulder: 1, limb: 1, belly: 1, chest: 1,
  finish: 'matte', light: 'studio', backdrop: '#171736',
  skinTex: 'natural', skinDetail: 0.6, cheek: 1,
  bottomStyle: 'pants', bottomColor: '#334155',
  jacket: false, jacketColor: '#111827', hood: false, belt: true, cape: false, capeColor: '#dc2626', clothWind: 1,
  sleeveStyle: 'long', collar: 'crew', shoeStyle: 'sneakers', pattern: 'solid', gloves: false,
  acc: [], metal: 'gold', scarfColor: '#dc2626', bagColor: '#92400e',
  quality: 'balanced', envMap: true, exposure: 1.1,
  physics: 'natural', jiggle: 1, bounce: 1, tearMode: false,
  rig: { headTilt: 0, headTurn: 0, armL: 0, armR: 0, legSpread: 0, spineBend: 0, crouch: 0 },
  camFov: 50, bloom: 0, dof: false, partMats: {},
};

export const CHAR3D_PRESETS = [
  { ...CHAR3D_DEFAULT, name: 'Nova-3D', species: 'human', hairStyle: 'spiky', hairColor: '#22d3ee', outfit: 'hoodie', outfitColor: '#7c3aed', accessory: 'headphones', prop: 'mic', pose: 'wave', skinTex: 'glitter', acc: ['necklace', 'earrings', 'watch'], metal: 'gold', jacket: true, jacketColor: '#111827', belt: true, shoeColor: '#facc15' },
  { ...CHAR3D_DEFAULT, name: 'Pixel-3D', species: 'robot', skin: '#cbd5e1', hairStyle: 'mohawk', hairColor: '#f472b6', outfit: 'armor', outfitColor: '#94a3b8', accessory: 'antenna', prop: 'gamepad', pose: 'dance', finish: 'metallic', shoeColor: '#22d3ee', bottomStyle: 'pants', bottomColor: '#475569' },
  { ...CHAR3D_DEFAULT, name: 'Mochi-3D', species: 'creature', skin: '#fbcfe8', hairStyle: 'bun', hairColor: '#a78bfa', outfit: 'dress', outfitColor: '#ec4899', accessory: 'bow', prop: 'star', pose: 'jump', headScale: 1.3, shoeColor: '#f472b6', bottomStyle: 'skirt', bottomColor: '#f472b6', shoeStyle: 'heels', pattern: 'stars' },
  { ...CHAR3D_DEFAULT, name: 'Kai-3D', species: 'human', hairStyle: 'caphair', hairColor: '#111827', outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', prop: 'skateboard', pose: 'run', headScale: 0.95, shoeColor: '#ef4444', bottomStyle: 'shorts', bottomColor: '#f8fafc', shoeStyle: 'sneakers', pattern: 'stripes', sleeveStyle: 'short', acc: ['watch', 'bag'], bagColor: '#dc2626' },
  { ...CHAR3D_DEFAULT, name: 'Zara-3D', species: 'alien', skin: '#a5f3fc', hairStyle: 'twin', hairColor: '#38bdf8', outfit: 'spacesuit', outfitColor: '#f8fafc', accessory: 'glasses', prop: 'sword', pose: 'hero', headScale: 1.15, shoeColor: '#22d3ee', skinTex: 'scales', skinDetail: 0.8 },
  { ...CHAR3D_DEFAULT, name: 'Finn-3D', species: 'fox', skin: '#fb923c', hairStyle: 'bald', hairColor: '#fb923c', outfit: 'hoodie', outfitColor: '#2563eb', accessory: 'sunglasses', prop: 'camera', pose: 'talk', shoeColor: '#f8fafc', bottomStyle: 'pants', bottomColor: '#1e3a8a', acc: ['scarf'], scarfColor: '#facc15', metal: 'silver' },
];

export const WARDROBE_SETS = [
  { name: '👑 Royal Elite', patch: { outfit: 'armor', outfitColor: '#64748b', accessory: 'crown', acc: ['necklace', 'earrings'], cape: true, capeColor: '#7c2d12', belt: true, metal: 'gold', bottomStyle: 'pants', bottomColor: '#1e293b', shoeStyle: 'boots', shoeColor: '#78350f', collar: 'crew', sleeveStyle: 'long', pattern: 'solid', gloves: true } },
  { name: '👜 Street Luxe', patch: { outfit: 'hoodie', outfitColor: '#111827', accessory: 'cap', acc: ['headphones', 'sunglasses', 'watch', 'bag', 'necklace'], jacket: false, bottomStyle: 'pants', bottomColor: '#2563eb', shoeStyle: 'sneakers', shoeColor: '#f8fafc', metal: 'silver', pattern: 'solid', sleeveStyle: 'long', bagColor: '#111827', gloves: false, hood: false } },
  { name: '💎 Gala Elite', patch: { outfit: 'dress', outfitColor: '#7c3aed', accessory: 'bow', acc: ['earrings', 'necklace', 'scarf'], scarfColor: '#facc15', metal: 'gold', bottomStyle: 'skirt', bottomColor: '#7c3aed', shoeStyle: 'heels', shoeColor: '#dc2626', pattern: 'stars', sleeveStyle: 'none', collar: 'none', gloves: false } },
  { name: '🏆 Sport Elite', patch: { outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', acc: ['watch', 'bag'], bottomStyle: 'shorts', bottomColor: '#f8fafc', shoeStyle: 'sneakers', shoeColor: '#ef4444', metal: 'silver', sleeveStyle: 'short', pattern: 'stripes', bagColor: '#dc2626', gloves: false } },
  { name: '🥷 Ninja Luxe', patch: { outfit: 'hoodie', outfitColor: '#0f172a', accessory: 'none', acc: ['scarf', 'bag'], scarfColor: '#111827', hood: true, belt: true, metal: 'silver', bottomStyle: 'pants', bottomColor: '#0f172a', shoeStyle: 'boots', shoeColor: '#111827', sleeveStyle: 'long', collar: 'turtleneck', pattern: 'solid', gloves: true, bagColor: '#111827', jacket: true, jacketColor: '#0f172a' } },
];

export const POSES = ['idle', 'wave', 'dance', 'run', 'jump', 'hero', 'talk', 'sleep', 'spin'];
export const NODE_DEFS = [
  ['root', 'Character Root', '🧍'], ['head', 'Head', '◉'], ['torso', 'Torso', '⬍'], ['hips', 'Hips', '⬌'],
  ['armL', 'Arm · Left', '╲'], ['armR', 'Arm · Right', '╱'], ['legL', 'Leg · Left', '╲'], ['legR', 'Leg · Right', '╱'],
  ['jacket', 'Layered Jacket', '🧥'], ['cape', 'Cape', '🦸'], ['skirt', 'Skirt', '👗'], ['belt', 'Belt', '▭'],
  ['scarf', 'Scarf', '🧣'], ['bag', 'Bag', '👜'], ['lighting', 'Lighting Rig', '💡'],
];

const FINISHES = {
  matte: { roughness: 0.75, metalness: 0.0, clearcoat: 0 },
  glossy: { roughness: 0.22, metalness: 0.05, clearcoat: 0.7 },
  metallic: { roughness: 0.32, metalness: 0.95, clearcoat: 0.2 },
  neon: { roughness: 0.4, metalness: 0.1, clearcoat: 0.3, emissiveBoost: 0.55 },
  clay: { roughness: 1.0, metalness: 0.0, clearcoat: 0 },
};

function mat(color, cfg = CHAR3D_DEFAULT, opts = {}) {
  const f = FINISHES[cfg.finish] || FINISHES.matte;
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness != null ? opts.roughness : f.roughness,
    metalness: f.metalness, clearcoat: f.clearcoat, clearcoatRoughness: 0.35,
    sheen: opts.noSheen ? 0 : 0.35, sheenRoughness: 0.7, sheenColor: new THREE.Color(color),
    envMapIntensity: cfg.quality === 'ultra' ? 1.15 : 0.85,
  });
  if (!opts.noEmissive && f.emissiveBoost) { m.emissive = new THREE.Color(color); m.emissiveIntensity = f.emissiveBoost; }
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = 1.2; }
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity != null ? opts.opacity : 0.9; }
  return m;
}

function seededRand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function makeSkinTexture(cfg) {
  const RES = cfg.quality === 'ultra' ? 1024 : cfg.quality === 'draft' ? 256 : 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = RES;
  const x = cv.getContext('2d'); const u = RES / 512; x.scale(u, u);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512);
  const detail = cfg.skinDetail != null ? cfg.skinDetail : 0.6;
  const r = seededRand(1234);
  if (cfg.skinTex === 'freckles') { x.fillStyle = 'rgba(146,64,14,0.55)'; for (let i = 0; i < 260 * detail; i++) { x.beginPath(); x.arc(r() * 512, r() * 512, 1 + r() * 2.4, 0, 7); x.fill(); } }
  if (cfg.skinTex === 'scales') { x.strokeStyle = 'rgba(15,118,110,0.5)'; x.lineWidth = 2.4; for (let yy = 0; yy < 512; yy += 26) for (let xx = 0; xx < 512; xx += 30) { x.beginPath(); x.arc(xx + (yy % 52 ? 15 : 0), yy, 15, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); } }
  if (cfg.skinTex === 'stripes') { x.fillStyle = 'rgba(30,41,59,0.35)'; for (let i = 0; i < 512; i += 64) x.fillRect(0, i, 512, 16 + r() * 8); }
  if (cfg.skinTex === 'panels') { x.strokeStyle = 'rgba(15,23,42,0.55)'; x.lineWidth = 5; x.strokeRect(20, 20, 472, 472); x.beginPath(); x.moveTo(256, 20); x.lineTo(256, 492); x.moveTo(20, 256); x.lineTo(492, 256); x.stroke(); x.strokeStyle = 'rgba(34,211,238,0.7)'; x.lineWidth = 3; x.strokeRect(60, 60, 392, 392); }
  if (cfg.skinTex === 'glitter') { const cols = ['#f5c451', '#f9a8d4', '#67e8f9', '#e2e8f0']; for (let i = 0; i < 500 * detail; i++) { x.fillStyle = cols[i % 4]; const px = r() * 512, py = r() * 512, sz = 2 + r() * 5; x.beginPath(); x.moveTo(px, py - sz); x.lineTo(px + sz * 0.3, py - sz * 0.3); x.lineTo(px + sz, py); x.lineTo(px + sz * 0.3, py + sz * 0.3); x.lineTo(px, py + sz); x.lineTo(px - sz * 0.3, py + sz * 0.3); x.lineTo(px - sz, py); x.lineTo(px - sz * 0.3, py - sz * 0.3); x.fill(); } }
  if (cfg.skinTex === 'natural') { x.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 140 * detail; i++) { x.beginPath(); x.ellipse(r() * 512, r() * 512, 4 + r() * 14, 2 + r() * 7, r() * 3, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeClothTexture(cfg) {
  const RES = cfg.quality === 'ultra' ? 1024 : 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = RES;
  const x = cv.getContext('2d'); x.scale(RES / 512, RES / 512);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512);
  if (cfg.pattern === 'stripes') { x.fillStyle = 'rgba(15,23,42,0.22)'; for (let i = 0; i < 512; i += 72) x.fillRect(0, i, 512, 34); }
  if (cfg.pattern === 'checker') { x.fillStyle = 'rgba(15,23,42,0.18)'; for (let ry = 0; ry < 8; ry++) for (let rx = 0; rx < 8; rx++) if ((rx + ry) % 2) x.fillRect(rx * 64, ry * 64, 64, 64); }
  if (cfg.pattern === 'camo') { const cols = ['rgba(74,222,128,.4)', 'rgba(101,67,33,.4)', 'rgba(34,197,94,.35)', 'rgba(15,23,42,.3)']; const r = seededRand(11); for (let i = 0; i < 90; i++) { x.fillStyle = cols[i % 4]; x.beginPath(); x.ellipse(r() * 512, r() * 512, 18 + r() * 46, 12 + r() * 30, r() * 3, 0, 7); x.fill(); } }
  if (cfg.pattern === 'stars') { x.fillStyle = 'rgba(255,255,255,.55)'; const r = seededRand(5); for (let i = 0; i < 70; i++) { const px = r() * 512, py = r() * 512, sz = 5 + r() * 9; x.beginPath(); x.moveTo(px, py - sz); x.lineTo(px + sz * 0.3, py - sz * 0.3); x.lineTo(px + sz, py); x.lineTo(px + sz * 0.3, py + sz * 0.3); x.lineTo(px, py + sz); x.lineTo(px - sz * 0.3, py + sz * 0.3); x.lineTo(px - sz, py); x.lineTo(px - sz * 0.3, py - sz * 0.3); x.fill(); } }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function M(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function buildCharacter(cfg) {
  const root = new THREE.Group(); root.name = cfg.name;
  const parts = {};
  const skinCol = cfg.species === 'robot' ? '#cbd5e1' : cfg.skin;
  const limbR = 0.13 * cfg.limb, shoulderW = 0.52 * cfg.shoulder;
  const outfitM = mat(cfg.outfitColor, cfg);
  const skinM = mat(skinCol, cfg);
  const hairM = mat(cfg.hairColor, cfg, { noEmissive: true });
  const darkM = mat('#1e293b', cfg, { noEmissive: true });
  const shoeM = mat(cfg.shoeColor, cfg);
  const metalM = mat({ gold: '#f5c451', silver: '#e2e8f0', rose: '#fda4af' }[cfg.metal] || '#f5c451', cfg);

  const skinTex = cfg.skinTex && cfg.skinTex !== 'natural' ? makeSkinTexture(cfg) : null;
  if (skinTex) { skinM.map = skinTex; skinM.bumpMap = skinTex; skinM.bumpScale = 0.55 * (cfg.skinDetail != null ? cfg.skinDetail : 0.6); skinM.needsUpdate = true; }
  else { const nt = makeSkinTexture({ ...cfg, skinTex: 'natural' }); skinM.bumpMap = nt; skinM.bumpScale = 0.18 * (cfg.skinDetail || 0.6); }
  if (cfg.finish === 'matte') skinM.roughness = 0.52;
  const bottomM = mat(cfg.bottomColor || '#334155', cfg);
  if (cfg.pattern && cfg.pattern !== 'solid') {
    const ct = makeClothTexture(cfg);
    outfitM.map = ct; outfitM.bumpMap = ct; outfitM.bumpScale = 0.25; outfitM.needsUpdate = true;
    bottomM.map = ct; bottomM.bumpMap = ct; bottomM.needsUpdate = true;
  }

  /* hips + legs */
  const hips = new THREE.Group(); hips.name = 'part:hips'; hips.position.y = 1.32;
  root.add(hips); parts.hips = hips;
  [['L', -0.2], ['R', 0.2]].forEach(([side, lx]) => {
    const leg = new THREE.Group(); leg.name = 'part:leg' + side; leg.position.set(lx, 0, 0); hips.add(leg);
    const thighM = cfg.bottomStyle === 'pants' || cfg.bottomStyle === 'shorts' ? bottomM : skinM;
    const shinM = cfg.bottomStyle === 'pants' ? bottomM : skinM;
    leg.add(M(new THREE.CapsuleGeometry(limbR * 1.08, 0.3, 6, 14), thighM, 0, -0.3, 0));
    leg.add(M(new THREE.CapsuleGeometry(limbR, cfg.bottomStyle === 'pants' ? 0.62 : 0.55, 6, 14), shinM, 0, -0.88, 0));
    leg.add(M(new THREE.BoxGeometry(0.26, 0.13, 0.46), shoeM, 0, -1.24, 0.08));
    if (cfg.shoeStyle === 'boots') leg.add(M(new THREE.CylinderGeometry(limbR * 1.32, limbR * 1.2, 0.55, 16), shoeM, 0, -0.92, 0));
    if (cfg.shoeStyle === 'heels') { const h = M(new THREE.ConeGeometry(0.06, 0.24, 10), shoeM, 0, -1.36, -0.13); h.rotation.x = Math.PI; leg.add(h); }
    parts['leg' + side] = leg;
  });
  hips.add(M(new THREE.SphereGeometry(0.36, 24, 18), cfg.bottomStyle === 'none' ? skinM : bottomM, 0, 0.08, 0));
  hips.children[hips.children.length - 1].scale.set(1.1, 0.72, 0.85);
  if (cfg.bottomStyle === 'skirt') {
    const sk = new THREE.Group(); sk.name = 'part:skirt'; sk.position.y = 0.12;
    const cone = M(new THREE.CylinderGeometry(0.38, 0.78, 0.62, 24, 1, true), mat(cfg.bottomColor, cfg, { transparent: true, opacity: 0.96 }), 0, -0.3, 0);
    cone.material.side = THREE.DoubleSide; sk.add(cone); hips.add(sk); parts.skirt = sk;
  }
  if (cfg.belt) {
    const bg = new THREE.Group(); bg.name = 'part:belt';
    bg.add(M(new THREE.CylinderGeometry(0.42, 0.44, 0.14, 24), darkM, 0, 0.22, 0));
    bg.add(M(new THREE.BoxGeometry(0.2, 0.13, 0.06), metalM, 0, 0.22, 0.43));
    hips.add(bg); parts.belt = bg;
  }

  /* torso */
  const torso = new THREE.Group(); torso.name = 'part:torso'; torso.position.y = 0.18;
  hips.add(torso); parts.torso = torso;
  let torsoMesh;
  if (cfg.outfit === 'dress') torsoMesh = M(new THREE.CylinderGeometry(0.34, 0.82, 1.25, 28), outfitM, 0, 0.55, 0);
  else if (cfg.outfit === 'armor') torsoMesh = M(new THREE.BoxGeometry(0.88 * cfg.shoulder, 1.15, 0.55), mat('#94a3b8', cfg), 0, 0.68, 0);
  else if (cfg.outfit === 'spacesuit') torsoMesh = M(new THREE.CylinderGeometry(0.46, 0.36, 1.12, 24), mat('#f8fafc', cfg), 0, 0.66, 0);
  else if (cfg.outfit === 'suit') torsoMesh = M(new THREE.BoxGeometry(0.82 * cfg.shoulder, 1.12, 0.5), mat('#1f2937', cfg), 0, 0.66, 0);
  else torsoMesh = M(new THREE.CylinderGeometry(0.44 * cfg.shoulder, 0.34 * cfg.shoulder, 1.12, 24), outfitM, 0, 0.66, 0);
  torso.add(torsoMesh);
  torsoMesh.scale.set(cfg.belly || 1, cfg.chest || 1, cfg.belly || 1);
  if (cfg.outfit === 'spacesuit') torso.add(M(new THREE.BoxGeometry(0.5, 0.7, 0.3), mat('#cbd5e1', cfg), 0, 0.7, -0.42));
  if (cfg.outfit === 'hoodie') torso.add(M(new THREE.BoxGeometry(0.44, 0.3, 0.1), mat(cfg.outfitColor, cfg), 0, 0.3, 0.36));
  if (cfg.collar === 'turtleneck') torso.add(M(new THREE.CylinderGeometry(0.27, 0.31, 0.36, 20), outfitM, 0, 1.28, 0));
  if (cfg.collar === 'crew') { const col = M(new THREE.TorusGeometry(0.28, 0.065, 10, 22), outfitM, 0, 1.24, 0); col.rotation.x = Math.PI / 2; torso.add(col); }

  /* cape + jacket */
  if (cfg.cape) {
    const cp = new THREE.Group(); cp.name = 'part:cape'; cp.position.set(0, 1.18, -0.3);
    const cloth = M(new THREE.BoxGeometry(0.85, 1.5, 0.06), mat(cfg.capeColor, cfg), 0, -0.72, -0.1);
    cloth.rotation.x = 0.16; cp.add(cloth); torso.add(cp); parts.cape = cp;
  }
  if (cfg.jacket) {
    const jm = mat(cfg.jacketColor, cfg);
    const jg = new THREE.Group(); jg.name = 'part:jacket';
    const jb = cfg.bottomStyle === 'skirt' ? 0.1 : -0.5;
    [-1, 1].forEach(s => { const p = M(new THREE.BoxGeometry(0.34, 1.05, 0.58), jm, s * 0.26, 0.62 + jb * 0.3, 0); p.scale.z = 1; p.rotation.y = s * 0.06; jg.add(p); });
    jg.add(M(new THREE.BoxGeometry(0.1, 1.0, 0.04), mat('#e2e8f0', cfg, { emissive: '#e2e8f0' }), 0, 0.66, 0.3));
    torso.add(jg); parts.jacket = jg;
  }

  /* arms (segmented sleeves) */
  const sleeve = cfg.sleeveStyle || 'long';
  [['L', -shoulderW], ['R', shoulderW]].forEach(([side, ax]) => {
    const arm = new THREE.Group(); arm.name = 'part:arm' + side; arm.position.set(ax, 1.08, 0); torso.add(arm);
    arm.add(M(new THREE.SphereGeometry(limbR * 1.5, 16, 12), sleeve === 'none' ? skinM : outfitM, 0, 0, 0));
    arm.add(M(new THREE.CapsuleGeometry(limbR * 1.14, 0.32, 6, 14), sleeve === 'none' ? skinM : outfitM, 0, -0.28, 0));
    arm.add(M(new THREE.CapsuleGeometry(limbR * 1.02, 0.42, 6, 14), sleeve === 'long' ? outfitM : skinM, 0, -0.74, 0));
    if (sleeve === 'long') { const cuff = M(new THREE.TorusGeometry(limbR * 1.12, 0.045, 8, 18), shoeM, 0, -0.58, 0); cuff.rotation.x = Math.PI / 2; arm.add(cuff); }
    arm.add(M(new THREE.SphereGeometry(limbR * 1.25, 14, 12), cfg.gloves ? darkM : skinM, 0, -1.04, 0));
    parts['arm' + side] = arm;
  });
  const handR = new THREE.Group(); handR.position.set(0, -1.08, 0); parts.armR.add(handR); parts.handR = handR;

  /* head */
  const head = new THREE.Group(); head.name = 'part:head'; head.position.y = 1.78;
  torso.add(head); parts.head = head;
  const hs = (cfg.headScale || 1) * (cfg.species === 'chibi' ? 1.35 : 1);
  let headMesh;
  if (cfg.species === 'robot') {
    headMesh = M(new THREE.BoxGeometry(0.95, 0.9, 0.85), mat('#cbd5e1', cfg), 0, 0.18, 0);
    const face = M(new THREE.BoxGeometry(0.7, 0.5, 0.06), mat('#0f172a', cfg, { noEmissive: true }), 0, 0.2, 0.44);
    head.add(face);
    [-0.17, 0.17].forEach(ex => head.add(M(new THREE.SphereGeometry(0.075, 12, 10), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), ex, 0.24, 0.48)));
    head.add(M(new THREE.TorusGeometry(0.13, 0.03, 8, 16, Math.PI), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 0.06, 0.47));
  } else {
    const hr = 0.52 * hs;
    headMesh = M(new THREE.SphereGeometry(hr, 28, 22), skinM, 0, 0.18, 0);
    if (cfg.species === 'alien') headMesh.scale.set(0.9, 1.28, 0.95);
    if (cfg.species === 'creature') headMesh.scale.set(1.18, 0.95, 1);
    head.add(headMesh);
    /* creature / fox ears */
    if (cfg.species === 'creature' || cfg.species === 'fox') {
      const earM = cfg.species === 'fox' ? mat('#fb923c', cfg) : skinM;
      [-0.42, 0.42].forEach(ex => {
        const ear = M(new THREE.ConeGeometry(0.16 * hs, 0.42 * hs, 8), earM, ex * hs, 0.55 * hs, 0);
        ear.rotation.z = ex < 0 ? 0.35 : -0.35; head.add(ear);
        const inner = M(new THREE.ConeGeometry(0.08 * hs, 0.24 * hs, 8), mat('#f9a8d4', cfg), ex * 0.92 * hs, 0.52 * hs, 0.1);
        inner.rotation.z = ear.rotation.z; head.add(inner);
      });
    }
    if (cfg.species === 'fox') head.add(M(new THREE.ConeGeometry(0.16, 0.34, 12), mat('#ffedd5', cfg), 0, 0.02, 0.5 * hs));
    /* eyes, cheeks, mouth */
    const eyeBig = cfg.species === 'alien' ? 1.5 : 1;
    const eyeM = mat('#111827', cfg, { noEmissive: true, roughness: 0.15 });
    [-0.19, 0.19].forEach(ex => {
      const eye = M(new THREE.SphereGeometry(0.075 * hs * eyeBig, 14, 12), eyeM, ex * hs, 0.22 * hs, 0.47 * hs);
      eye.scale.z = 0.55; head.add(eye);
      head.add(M(new THREE.SphereGeometry(0.028 * hs, 10, 8), mat('#ffffff', cfg, { emissive: '#ffffff' }), ex * hs + 0.03, 0.26 * hs, 0.53 * hs));
    });
    const cheekM = mat('#fb7185', cfg, { transparent: true, opacity: 0.55 * (cfg.cheek != null ? cfg.cheek : 1) });
    parts.cheeks = [];
    [-0.3, 0.3].forEach(cx => {
      const ch = M(new THREE.SphereGeometry(0.11 * hs, 12, 10), cheekM, cx * hs, 0.08 * hs, 0.42 * hs);
      const b = cfg.cheek != null ? cfg.cheek : 1; ch.scale.set(b, 0.7 * b, 0.4); ch.castShadow = false;
      head.add(ch); parts.cheeks.push(ch);
    });
    const mouth = M(new THREE.TorusGeometry(0.1 * hs, 0.028, 8, 18, Math.PI), mat('#881337', cfg, { noEmissive: true }), 0, 0.0, 0.5 * hs);
    mouth.rotation.z = Math.PI; head.add(mouth);
  }
  parts.headMesh = headMesh;

  /* hair */
  const hm = hairM;
  if (cfg.hairStyle === 'spiky' && cfg.species !== 'robot') {
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.9; const spike = M(new THREE.ConeGeometry(0.1 * hs, 0.42 * hs, 7), hm, Math.sin(a) * 0.36 * hs, 0.55 * hs, Math.cos(a) * 0.08); spike.rotation.z = -a * 0.7; spike.rotation.x = -0.25; head.add(spike); }
  } else if (cfg.hairStyle === 'bob' && cfg.species !== 'robot') {
    const bob = M(new THREE.SphereGeometry(0.57 * hs, 24, 18), hm, 0, 0.3 * hs, -0.06); bob.scale.set(1, 1.05, 1); head.add(bob);
    if (headMesh) { bob.scale.multiplyScalar(1.001); headMesh.position.z = 0.055 * hs; }
  } else if (cfg.hairStyle === 'bun' && cfg.species !== 'robot') {
    head.add(M(new THREE.SphereGeometry(0.2 * hs, 16, 12), hm, 0, 0.68 * hs, -0.08));
    const cap2 = M(new THREE.SphereGeometry(0.54 * hs, 24, 16, 0, Math.PI * 2, 0, 1.5), hm, 0, 0.24 * hs, -0.03); head.add(cap2);
  } else if (cfg.hairStyle === 'mohawk') {
    const fin = M(new THREE.BoxGeometry(0.12, 0.55 * hs, 0.6 * hs), hm, 0, 0.62 * hs, 0); head.add(fin);
  } else if (cfg.hairStyle === 'twin' && cfg.species !== 'robot') {
    [-0.52, 0.52].forEach(tx => head.add(M(new THREE.SphereGeometry(0.24 * hs, 16, 12), hm, tx * hs, 0.32 * hs, 0)));
    const cap3 = M(new THREE.SphereGeometry(0.54 * hs, 24, 16, 0, Math.PI * 2, 0, 1.4), hm, 0, 0.24 * hs, -0.03); head.add(cap3);
  } else if (cfg.hairStyle === 'long' && cfg.species !== 'robot') {
    const back = M(new THREE.CapsuleGeometry(0.34 * hs, 0.7 * hs, 6, 14), hm, 0, -0.15, -0.3 * hs); back.scale.z = 0.55; head.add(back);
    const cap4 = M(new THREE.SphereGeometry(0.54 * hs, 24, 16, 0, Math.PI * 2, 0, 1.6), hm, 0, 0.24 * hs, -0.03); head.add(cap4);
  } else if (cfg.hairStyle === 'caphair' && cfg.species !== 'robot') {
    const cap5 = M(new THREE.SphereGeometry(0.54 * hs, 24, 16, 0, Math.PI * 2, 0, 1.5), hm, 0, 0.26 * hs, -0.02); head.add(cap5);
  }
  if (cfg.hood) {
    const hoodM2 = M(new THREE.SphereGeometry(0.62 * hs, 20, 14, 0, Math.PI * 2, 0, 2.2), outfitM, 0, 0.2 * hs, -0.08);
    hoodM2.material = outfitM; head.add(hoodM2);
  }

  /* accessories — mix & match layers */
  function addAcc(kind) {
    if (kind === 'headphones') {
      const band = M(new THREE.TorusGeometry(0.56 * hs, 0.07, 10, 24, Math.PI), darkM, 0, 0.14, 0); head.add(band);
      [-0.55, 0.55].forEach(ax => {
        const cup = M(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 18), darkM, ax * hs, 0.18, 0); cup.rotation.z = Math.PI / 2; head.add(cup);
        const pad = M(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), ax * 1.18 * hs, 0.18, 0); pad.rotation.z = Math.PI / 2; head.add(pad);
      });
    }
    if (kind === 'glasses' || kind === 'sunglasses') {
      const gm = kind === 'glasses' ? darkM : mat('#111827', cfg, { noEmissive: true, roughness: 0.15 });
      [-0.19, 0.19].forEach(ex => head.add(M(new THREE.TorusGeometry(0.135, 0.026, 8, 20), gm, ex * hs, 0.24, 0.52 * hs)));
      head.add(M(new THREE.BoxGeometry(0.17, 0.04, 0.04), gm, 0, 0.25, 0.52 * hs));
    }
    if (kind === 'cap') {
      head.add(M(new THREE.SphereGeometry(0.55 * hs, 24, 14, 0, Math.PI * 2, 0, 1.3), outfitM, 0, 0.3 * hs, 0));
      const brim = M(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 20), outfitM, 0, 0.42 * hs, 0.55 * hs); brim.scale.set(1, 1, 1.4); head.add(brim);
    }
    if (kind === 'crown') {
      head.add(M(new THREE.CylinderGeometry(0.34 * hs, 0.38 * hs, 0.22, 8), metalM, 0, 0.62 * hs, 0));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; head.add(M(new THREE.ConeGeometry(0.07, 0.2, 4), metalM, Math.cos(a) * 0.32 * hs, 0.8 * hs, Math.sin(a) * 0.32 * hs)); }
      head.add(M(new THREE.OctahedronGeometry(0.07), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 0.62 * hs, 0.38 * hs));
    }
    if (kind === 'bow') {
      [-0.16, 0.16].forEach(bx => { const b = M(new THREE.ConeGeometry(0.13, 0.3, 4), mat('#ec4899', cfg), bx * hs, 0.62 * hs, 0.2); b.rotation.z = bx > 0 ? -Math.PI / 2.3 : Math.PI / 2.3; head.add(b); });
      head.add(M(new THREE.SphereGeometry(0.08, 12, 10), mat('#ec4899', cfg), 0, 0.62 * hs, 0.22));
    }
    if (kind === 'antenna') {
      head.add(M(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), mat('#94a3b8', cfg, { noEmissive: true }), 0, 0.8 * hs, 0));
      head.add(M(new THREE.SphereGeometry(0.1, 14, 12), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 1.08 * hs, 0));
    }
    if (kind === 'earrings') [-0.54, 0.54].forEach(ex => {
      const e = M(new THREE.TorusGeometry(0.075, 0.022, 8, 18), metalM, ex * hs, 0.02 * hs, 0); e.rotation.y = Math.PI / 2; head.add(e);
      head.add(M(new THREE.SphereGeometry(0.045, 10, 8), metalM, ex * hs, -0.1 * hs, 0));
    });
    if (kind === 'necklace') {
      const n = M(new THREE.TorusGeometry(0.3, 0.035, 10, 26), metalM, 0, 1.24, 0.1); n.rotation.x = 1.3; torso.add(n);
      torso.add(M(new THREE.OctahedronGeometry(0.09), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 1.0, 0.42));
    }
    if (kind === 'watch' && parts.armL) {
      parts.armL.add(M(new THREE.CylinderGeometry(limbR * 1.32, limbR * 1.32, 0.1, 18), metalM, 0, -0.82, 0));
      const face = M(new THREE.CylinderGeometry(limbR * 0.85, limbR * 0.85, 0.04, 18), darkM, 0, -0.82, limbR * 1.08); face.rotation.x = Math.PI / 2; parts.armL.add(face);
    }
    if (kind === 'scarf') {
      const sm = mat(cfg.scarfColor || '#dc2626', cfg);
      const sg = new THREE.Group(); sg.position.set(0, 1.3, 0.02);
      const band = M(new THREE.TorusGeometry(0.3, 0.095, 12, 24), sm, 0, 0, 0); band.rotation.x = Math.PI / 2; sg.add(band);
      sg.add(M(new THREE.BoxGeometry(0.2, 0.55, 0.06), sm, 0.17, -0.32, 0.34));
      torso.add(sg); parts.scarf = sg;
    }
    if (kind === 'bag') {
      const bm = mat(cfg.bagColor || '#92400e', cfg);
      const bg3 = new THREE.Group(); bg3.position.set(0.56, 0.0, 0.02);
      bg3.add(M(new THREE.BoxGeometry(0.36, 0.44, 0.2), bm, 0, 0, 0));
      bg3.add(M(new THREE.BoxGeometry(0.38, 0.16, 0.22), darkM, 0, 0.2, 0));
      bg3.add(M(new THREE.BoxGeometry(0.12, 0.08, 0.04), metalM, 0, 0.06, 0.12));
      hips.add(bg3); parts.bag = bg3;
      const strap = M(new THREE.BoxGeometry(0.07, 1.15, 0.03), bm, 0.05, 0.72, 0.46); strap.rotation.z = -0.55; torso.add(strap);
    }
  }
  [...new Set([cfg.accessory && cfg.accessory !== 'none' ? cfg.accessory : null, ...(cfg.acc || [])].filter(Boolean))].forEach(addAcc);

  /* prop in right hand */
  if (cfg.prop && cfg.prop !== 'none') {
    const propM = mat('#334155', cfg);
    if (cfg.prop === 'mic') {
      const g = new THREE.Group();
      g.add(M(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 10), propM, 0, -0.1, 0));
      g.add(M(new THREE.SphereGeometry(0.09, 16, 12), mat('#64748b', cfg), 0, 0.14, 0));
      handR.add(g);
    }
    if (cfg.prop === 'gamepad') {
      const g = new THREE.Group();
      g.add(M(new THREE.BoxGeometry(0.36, 0.16, 0.1), mat('#7c3aed', cfg), 0, 0, 0));
      g.add(M(new THREE.SphereGeometry(0.045, 10, 8), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), -0.09, 0.02, 0.07));
      g.add(M(new THREE.SphereGeometry(0.04, 10, 8), mat('#f43f5e', cfg), 0.1, 0.03, 0.07));
      handR.add(g);
    }
    if (cfg.prop === 'camera') {
      const g = new THREE.Group();
      g.add(M(new THREE.BoxGeometry(0.34, 0.22, 0.16), mat('#111827', cfg), 0, 0, 0));
      const lens = M(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 18), mat('#0f172a', cfg, { roughness: 0.15 }), 0, 0, 0.14); lens.rotation.x = Math.PI / 2; g.add(lens);
      handR.add(g);
    }
    if (cfg.prop === 'sword') {
      const g = new THREE.Group();
      const blade = M(new THREE.BoxGeometry(0.09, 0.85, 0.025), mat('#cbd5e1', cfg, { roughness: 0.2 }), 0, 0.55, 0); g.add(blade);
      g.add(M(new THREE.BoxGeometry(0.3, 0.06, 0.06), metalM, 0, 0.12, 0));
      g.add(M(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), mat('#78350f', cfg), 0, -0.02, 0));
      g.rotation.z = 0.5; handR.add(g);
    }
    if (cfg.prop === 'star') {
      const star = M(new THREE.OctahedronGeometry(0.18), mat('#facc15', cfg, { emissive: '#facc15' }), 0, 0.15, 0);
      star.scale.set(1, 1.3, 0.5); handR.add(star);
    }
    if (cfg.prop === 'skateboard') {
      const g = new THREE.Group();
      const board = M(new THREE.BoxGeometry(0.85, 0.06, 0.26), mat('#dc2626', cfg), 0, 0, 0); g.add(board);
      [-0.28, 0.28].forEach(wx => { const w = M(new THREE.SphereGeometry(0.07, 12, 10), darkM, wx, -0.07, 0); g.add(w); });
      g.position.set(0.15, -0.28, 0.1); g.rotation.z = 0.35; handR.add(g);
    }
  }

  const nodeMap = { root, head: parts.head, torso: parts.torso, hips: parts.hips, armL: parts.armL, armR: parts.armR, legL: parts.legL, legR: parts.legR, jacket: parts.jacket, cape: parts.cape, skirt: parts.skirt, belt: parts.belt, scarf: parts.scarf, bag: parts.bag };
  Object.entries(nodeMap).forEach(([id, o]) => { if (o) o.userData.nodeId = id; });
  return { group: root, parts, nodeMap };
}

function applyPose(parts, cfg, t) {
  const { armL, armR, legL, legR, head, torso, hips } = parts;
  if (!armL || !head) return;
  armL.rotation.set(0, 0, 0.22); armR.rotation.set(0, 0, -0.22);
  legL.rotation.set(0, 0, 0.07); legR.rotation.set(0, 0, -0.07);
  head.rotation.set(0, 0, 0); hips.position.y = 1.32; torso.rotation.set(0, 0, 0);
  const s = Math.sin(t * 2.2), s2 = Math.sin(t * 4.4);
  switch (cfg.pose) {
    case 'wave': armR.rotation.z = -2.5 + Math.sin(t * 5) * 0.35; hips.position.y = 1.32 + Math.abs(s) * 0.04; head.rotation.z = Math.sin(t * 2.2) * 0.06; break;
    case 'dance': armR.rotation.z = -2.2 + s * 0.5; armL.rotation.z = 1.6 + s2 * 0.4; hips.position.y = 1.32 + Math.abs(Math.sin(t * 5.2)) * 0.11; torso.rotation.y = Math.sin(t * 5.2) * 0.22; legL.rotation.x = Math.sin(t * 5.2) * 0.35; legR.rotation.x = -Math.sin(t * 5.2) * 0.35; break;
    case 'run': legL.rotation.x = Math.sin(t * 8) * 0.75; legR.rotation.x = -Math.sin(t * 8) * 0.75; armL.rotation.x = -Math.sin(t * 8) * 0.7 - 0.4; armR.rotation.x = Math.sin(t * 8) * 0.7 - 0.4; torso.rotation.x = 0.16; hips.position.y = 1.34 + Math.abs(Math.sin(t * 8)) * 0.09; break;
    case 'jump': armL.rotation.z = 2.6; armR.rotation.z = -2.6; legL.rotation.x = 0.3; legR.rotation.x = -0.25; hips.position.y = 1.32 + Math.abs(Math.sin(t * 3.4)) * 0.42; break;
    case 'hero': armR.rotation.z = -3.0; armL.rotation.z = 0.7; legL.rotation.z = 0.3; legR.rotation.z = -0.3; hips.position.y = 1.38 + Math.sin(t * 2) * 0.03; head.rotation.x = -0.08; break;
    case 'talk': armR.rotation.x = -0.9 + Math.sin(t * 3.2) * 0.25; armR.rotation.z = -0.5; head.rotation.y = Math.sin(t * 1.6) * 0.14; head.rotation.z = Math.sin(t * 3.2) * 0.05; hips.position.y = 1.32 + Math.sin(t * 3.2) * 0.025; break;
    case 'sleep': head.rotation.z = 0.32 + Math.sin(t * 0.9) * 0.07; head.rotation.x = 0.22; armL.rotation.z = 0.12; armR.rotation.z = -0.12; torso.rotation.x = 0.07; hips.position.y = 1.31 + Math.sin(t * 0.9) * 0.02; break;
    case 'spin': armL.rotation.z = 1.4; armR.rotation.z = -1.4; hips.position.y = 1.34 + Math.abs(Math.sin(t * 4)) * 0.06; break;
    default: hips.position.y = 1.32 + Math.sin(t * 2.2) * 0.035; armL.rotation.x = Math.sin(t * 2.2) * 0.08; armR.rotation.x = -Math.sin(t * 2.2) * 0.08;
  }
  const rig = cfg.rig || {};
  head.rotation.z += rig.headTilt || 0; head.rotation.y += rig.headTurn || 0;
  armL.rotation.z += rig.armL || 0; armR.rotation.z += rig.armR || 0;
  legL.rotation.z += rig.legSpread || 0; legR.rotation.z -= rig.legSpread || 0;
  torso.rotation.x += rig.spineBend || 0; torso.rotation.z += (rig.spineBend || 0) * 0.4;
  hips.position.y -= (rig.crouch || 0) * 0.45;
  const wind = cfg.clothWind != null ? cfg.clothWind : 1;
  if (parts.cape) { parts.cape.rotation.x = 0.14 * wind + Math.sin(t * 2.7) * 0.1 * wind; parts.cape.rotation.z = Math.sin(t * 2.2) * 0.05 * wind; }
  if (parts.skirt) { parts.skirt.rotation.x = Math.sin(t * 3.1) * 0.06 * wind; parts.skirt.rotation.z = Math.sin(t * 2.4) * 0.07 * wind; }
  if (parts.scarf) parts.scarf.rotation.x = Math.sin(t * 2.9) * 0.1 * wind;
  if (parts.bag) parts.bag.rotation.x = Math.sin(t * 2.3) * 0.07 * wind;
}

const REACT = {
  poke: { dur: 700, emoji: '💖', tint: '#f9a8d4' }, tickle: { dur: 1200, emoji: '😆', tint: '#fde68a' },
  hug: { dur: 1000, emoji: '🫶', tint: '#fca5a5' }, hop: { dur: 800, emoji: '⭐', tint: '#facc15' },
  wave: { dur: 1400, emoji: '👋', tint: '#67e8f9' }, spin: { dur: 1100, emoji: '✨', tint: '#c4b5fd' },
  tear: { dur: 900, emoji: '✂️', tint: '#fca5a5' },
};
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

export function random3D(base = {}) {
  return {
    ...CHAR3D_DEFAULT, ...base,
    name: rnd(['Nova-3D', 'Zed-3D', 'Luna-3D', 'Rio-3D', 'Mika-3D', 'Onyx-3D', 'Sora-3D']),
    species: rnd(['human', 'human', 'chibi', 'robot', 'creature', 'alien', 'fox']),
    skin: rnd(SWATCHES.skin), hairStyle: rnd(['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair']),
    hairColor: rnd(SWATCHES.hair), outfit: rnd(['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']),
    outfitColor: rnd(SWATCHES.outfit), accessory: rnd(['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']),
    prop: rnd(['none', 'mic', 'gamepad', 'camera', 'star', 'sword', 'skateboard']),
    pose: rnd(POSES), finish: rnd(['matte', 'matte', 'glossy', 'metallic', 'clay']),
    light: rnd(['studio', 'studio', 'neon', 'sunset', 'noir']), backdrop: rnd(['#171736', '#0b1026', '#2b1030', '#052e16', '#3b1d0a', '#101a3a']),
    height: +(0.8 + Math.random() * 0.45).toFixed(2), headScale: +(0.8 + Math.random() * 0.6).toFixed(2),
    shoulder: +(0.75 + Math.random() * 0.5).toFixed(2), limb: +(0.7 + Math.random() * 0.6).toFixed(2),
    belly: +(0.85 + Math.random() * 0.4).toFixed(2), chest: +(0.85 + Math.random() * 0.35).toFixed(2),
    shoeColor: rnd(SWATCHES.hair), skinTex: rnd(['natural', 'natural', 'freckles', 'scales', 'stripes', 'panels', 'glitter']),
    skinDetail: +(0.2 + Math.random() * 0.8).toFixed(2), cheek: +(0.3 + Math.random() * 1.4).toFixed(2),
    bottomStyle: rnd(['pants', 'pants', 'shorts', 'skirt']), bottomColor: rnd(SWATCHES.outfit),
    jacket: Math.random() > 0.55, jacketColor: rnd(SWATCHES.outfit), hood: Math.random() > 0.7,
    belt: Math.random() > 0.5, cape: Math.random() > 0.75, capeColor: rnd(['#dc2626', '#7c3aed', '#2563eb', '#111827', '#b45309']),
    clothWind: +(0.3 + Math.random() * 1.6).toFixed(2),
    quality: rnd(['draft', 'balanced', 'balanced', 'ultra']), envMap: Math.random() > 0.3, exposure: +(0.85 + Math.random() * 0.6).toFixed(2),
    physics: rnd(['natural', 'cartoon', 'firm', 'jelly']), jiggle: +(0.5 + Math.random() * 1.5).toFixed(2), bounce: +(0.5 + Math.random() * 1.3).toFixed(2),
    sleeveStyle: rnd(['long', 'long', 'short', 'none']), collar: rnd(['crew', 'turtleneck', 'none']),
    shoeStyle: rnd(['sneakers', 'boots', 'heels']), pattern: rnd(['solid', 'solid', 'stripes', 'checker', 'camo', 'stars']),
    gloves: Math.random() > 0.65,
    acc: [...new Set(Array.from({ length: Math.floor(Math.random() * 4) }, () => rnd(['headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'earrings', 'necklace', 'watch', 'scarf', 'bag'])))],
    metal: rnd(['gold', 'silver', 'rose']), scarfColor: rnd(SWATCHES.outfit), bagColor: rnd(SWATCHES.outfit),
    rig: { headTilt: +(Math.random() * 0.3 - 0.15).toFixed(2), headTurn: +(Math.random() * 0.5 - 0.25).toFixed(2), armL: +(Math.random() * 0.4 - 0.2).toFixed(2), armR: +(Math.random() * 0.4 - 0.2).toFixed(2), legSpread: +(Math.random() * 0.2).toFixed(2), spineBend: +(Math.random() * 0.2 - 0.1).toFixed(2), crouch: +(Math.random() * 0.3).toFixed(2) },
    camFov: rnd([35, 50, 50, 65]), bloom: rnd([0, 0, 0.45, 0.8]), dof: Math.random() > 0.8, partMats: {},
  };
}

/* ================= STUDIO ================= */
export default function Character3DStudio({ say, onSendToStage }) {
  const mountRef = useRef(null), apiRef = useRef({});
  const [cfg, setCfg] = useState(() => { try { return { ...CHAR3D_DEFAULT, ...(JSON.parse(localStorage.getItem('lively_char3d_v7') || '{}')) }; } catch { return CHAR3D_DEFAULT; } });
  const [cast, setCast] = useState(() => { try { return JSON.parse(localStorage.getItem('lively_cast3d_v7') || '[]'); } catch { return []; } });
  const [turntable, setTurntable] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showGround, setShowGround] = useState(true);
  const [viewLabel, setViewLabel] = useState('¾ View');
  const [touchLabel, setTouchLabel] = useState('👆 Tap the character — parts react & select');
  const [selNode, setSelNode] = useState('root');
  const [gizmoMode, setGizmoMode] = useState('translate');
  const [gizmoSpace, setGizmoSpace] = useState('world');
  const [gizmoOn, setGizmoOn] = useState(true);
  const [keys, setKeys] = useState([]);
  const [tlTime, setTlTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const TL_DUR = 8;

  const stateRef = useRef({});
  stateRef.current = { cfg, turntable, wireframe, showGround, selNode, gizmoMode, gizmoSpace, gizmoOn, keys, tlTime, playing };
  useEffect(() => { try { localStorage.setItem('lively_char3d_v7', JSON.stringify(cfg)); } catch {} }, [cfg]);
  const set = (patch) => setCfg(c => ({ ...c, ...patch }));

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    const el = renderer.domElement;
    el.style.cursor = 'grab'; el.style.touchAction = 'none'; el.style.display = 'block'; el.style.width = '100%'; el.style.height = '100%';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171736');
    scene.fog = new THREE.Fog(new THREE.Color('#171736'), 14, 30);
    const camera = new THREE.PerspectiveCamera(50, 1.2, 0.1, 100);
    const orbit = { theta: 0.65, phi: 1.12, radius: 6.4, target: new THREE.Vector3(0, 1.25, 0) };
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const lightGroup = new THREE.Group(); scene.add(lightGroup);
    function applyLights(kind) {
      while (lightGroup.children.length) { const c = lightGroup.children[0]; lightGroup.remove(c); }
      const add = (l) => lightGroup.add(l);
      if (kind === 'studio') { add(new THREE.AmbientLight(0xffffff, 0.5)); const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(4, 7, 5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0004; add(k); const f = new THREE.DirectionalLight(0xbfdbfe, 0.7); f.position.set(-5, 3, 2); add(f); const r = new THREE.DirectionalLight(0xd8c690, 0.9); r.position.set(0, 4, -6); add(r); }
      if (kind === 'neon') { add(new THREE.AmbientLight(0x334155, 0.7)); const p = new THREE.PointLight(0xec4899, 60, 30); p.position.set(-5, 3, 3); add(p); const c = new THREE.PointLight(0x22d3ee, 60, 30); c.position.set(5, 2.5, 3); add(c); const t = new THREE.PointLight(0xa78bfa, 40, 30); t.position.set(0, 5, -4); add(t); }
      if (kind === 'sunset') { add(new THREE.AmbientLight(0xffedd5, 0.5)); const s = new THREE.DirectionalLight(0xfb923c, 2.8); s.position.set(-6, 3.5, 3); s.castShadow = true; s.shadow.bias = -0.0004; add(s); const f = new THREE.DirectionalLight(0xf9a8d4, 0.8); f.position.set(5, 2, -3); add(f); }
      if (kind === 'noir') { add(new THREE.AmbientLight(0xffffff, 0.12)); const k = new THREE.DirectionalLight(0xffffff, 3.2); k.position.set(3, 7, 2); k.castShadow = true; k.shadow.bias = -0.0004; add(k); }
    }
    const ground = M(new THREE.CylinderGeometry(3.4, 3.4, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x17152a, roughness: 0.9 }), 0, -0.04, 0);
    ground.castShadow = false; scene.add(ground);

    let char = null, parts = null, nodeMap = {};
    const nodeXforms = {}, baseXforms = {};
    let tc = null, composer = null, bloomPass = null, bokehPass = null, userRootRotY = 0;

    function nodeObj(id) { if (!id || id === 'root') return char; if (id === 'lighting') return lightGroup; return (nodeMap && nodeMap[id]) || char; }
    function applyStoredXforms() {
      Object.entries(nodeXforms).forEach(([id, x]) => { const o = nodeObj(id); if (!o) return; o.position.fromArray(x.p); if (o !== char) o.rotation.fromArray(x.r); else userRootRotY = x.r[1] || 0; o.scale.fromArray(x.s); });
    }
    function applyPartMats(c) {
      Object.entries(c.partMats || {}).forEach(([id, ov]) => {
        const obj = nodeObj(id); if (!obj || id === 'lighting' || id === 'root') return;
        obj.traverse(o => {
          if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
          const m = o.material.clone(); const fin = ov.finish || 'matte';
          if (fin === 'glossy') { m.roughness = 0.22; m.metalness = 0.05; m.clearcoat = 0.7; }
          else if (fin === 'metallic') { m.roughness = 0.3; m.metalness = 0.95; }
          else if (fin === 'clay') { m.roughness = 1; m.metalness = 0; }
          else if (fin === 'neon') { m.roughness = 0.4; m.metalness = 0.1; m.emissive = new THREE.Color(ov.color || '#bfa05f'); m.emissiveIntensity = 1.15; }
          else { m.roughness = 0.85; m.metalness = 0; }
          if (ov.color && fin !== 'neon') m.color.set(ov.color);
          if (ov.rough != null) m.roughness = ov.rough;
          if (ov.metal != null) m.metalness = ov.metal;
          o.material = m;
        });
      });
    }
    function applyQuality(q) {
      const pr = q === 'ultra' ? Math.min(window.devicePixelRatio || 1, 2.5) : q === 'draft' ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pr);
      const ss = q === 'ultra' ? 2048 : q === 'draft' ? 512 : 1024;
      lightGroup.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.shadow.mapSize.set(ss, ss); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } } });
      if (composer) composer.setPixelRatio(pr);
      resize();
    }
    function rebuild(c) {
      if (char) { scene.remove(char); char.traverse(o => { o.geometry?.dispose?.(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map?.dispose?.(); m.bumpMap?.dispose?.(); m.dispose?.(); }); }); }
      const built = buildCharacter(c);
      char = built.group; parts = built.parts; nodeMap = built.nodeMap || {};
      scene.add(char);
      Object.entries(nodeMap).forEach(([id, o]) => { if (o && o.position) baseXforms[id] = { p: o.position.toArray(), r: o.rotation.toArray(), s: o.scale.toArray() }; });
      applyStoredXforms(); applyPartMats(c);
      char.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.wireframe = stateRef.current.wireframe); });
    }
    function setCam() {
      const sp = Math.sin(orbit.phi);
      camera.position.set(orbit.target.x + orbit.radius * sp * Math.sin(orbit.theta), orbit.target.y + orbit.radius * Math.cos(orbit.phi), orbit.target.z + orbit.radius * sp * Math.cos(orbit.theta));
      camera.lookAt(orbit.target);
    }
    function resize() {
      const w = mount.clientWidth || 600, h = mount.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      if (composer) composer.setSize(w, h);
      setCam();
    }
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();

    /* orbit input */
    const pointers = new Map(); let dragging = false, lx = 0, ly = 0, pinchD = 0, downX = 0, downY = 0;
    el.addEventListener('pointerdown', e => {
      downX = e.clientX; downY = e.clientY;
      if (tc && tc.dragging) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]); dragging = true; lx = e.clientX; ly = e.clientY;
      try { el.setPointerCapture(e.pointerId); } catch {}
      el.style.cursor = 'grabbing';
    });
    el.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinchD) orbit.radius = THREE.MathUtils.clamp(orbit.radius * (pinchD / d), 3.2, 14); pinchD = d; return; }
      if (!dragging) return;
      orbit.theta -= (e.clientX - lx) * 0.008;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi - (e.clientY - ly) * 0.006, 0.15, Math.PI - 0.25);
      lx = e.clientX; ly = e.clientY;
    });
    const up = e => { pointers.delete(e.pointerId); pinchD = 0; if (!pointers.size) { dragging = false; el.style.cursor = 'grab'; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); orbit.radius = THREE.MathUtils.clamp(orbit.radius + e.deltaY * 0.01, 3.2, 14); }, { passive: false });

    /* particles + emoji sprites */
    const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const bursts = [], sprites = [], falling = [];
    function burst(pos, colorHex) {
      const n = 42, geo = new THREE.BufferGeometry();
      const arr = new Float32Array(n * 3), vel = [];
      for (let i = 0; i < n; i++) { arr.set([pos.x, pos.y, pos.z], i * 3); const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 0.8 + Math.random() * 1.8; vel.push([sp * Math.sin(ph) * Math.cos(th), sp * Math.cos(ph) + 0.8, sp * Math.sin(ph) * Math.sin(th)]); }
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const matP = new THREE.PointsMaterial({ color: new THREE.Color(colorHex), size: 0.09, map: softTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const pts = new THREE.Points(geo, matP); scene.add(pts);
      bursts.push({ pts, vel, t0: performance.now() });
    }
    function emojiSprite(emoji, pos) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'); g.font = '92px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 64, 70);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      sp.position.copy(pos).add(new THREE.Vector3(0, 0.35, 0)); sp.scale.setScalar(0.55);
      scene.add(sp); sprites.push({ sp, t0: performance.now() });
    }
    function updateFx(now, dt) {
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i], age = (now - b.t0) / 1000;
        const pos = b.pts.geometry.attributes.position;
        for (let j = 0; j < b.vel.length; j++) { const v = b.vel[j]; v[1] -= 2.2 * dt; pos.setXYZ(j, pos.getX(j) + v[0] * dt, pos.getY(j) + v[1] * dt, pos.getZ(j) + v[2] * dt); }
        pos.needsUpdate = true; b.pts.material.opacity = Math.max(0, 1 - age / 0.9);
        if (age > 0.9) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); bursts.splice(i, 1); }
      }
      for (let i = sprites.length - 1; i >= 0; i--) {
        const s = sprites[i], k = (now - s.t0) / 1100;
        s.sp.position.y += dt * 0.7; s.sp.scale.setScalar(0.55 + k * 0.3); s.sp.material.opacity = 1 - k;
        if (k >= 1) { scene.remove(s.sp); s.sp.material.map.dispose(); s.sp.material.dispose(); sprites.splice(i, 1); }
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.vel.y -= 4.5 * dt;
        f.obj.position.addScaledVector(f.vel, dt);
        f.obj.rotation.x += f.spin.x * dt; f.obj.rotation.z += f.spin.z * dt;
        f.life -= dt;
        if (f.obj.position.y < -3 || f.life <= 0) { scene.remove(f.obj); falling.splice(i, 1); }
      }
    }

    /* spring physics */
    const springs = { squash: { x: 0, v: 0 }, bounce: { x: 0, v: 0 } };
    const PHYS_PRESETS = { natural: { k: 90, d: 9 }, cartoon: { k: 60, d: 5 }, firm: { k: 160, d: 16 }, jelly: { k: 45, d: 3.5 } };
    function springStep(s, dt, preset) {
      const p = PHYS_PRESETS[preset] || PHYS_PRESETS.natural;
      const a = -p.k * s.x - p.d * s.v;
      s.v += a * dt; s.x += s.v * dt;
    }
    function impulse(mag = 1) { springs.squash.v += 3.2 * mag; springs.bounce.v += 4.2 * mag; }
    function applyPhysics(dt) {
      if (!parts) return;
      const cfg = stateRef.current.cfg;
      springStep(springs.squash, dt, cfg.physics); springStep(springs.bounce, dt, cfg.physics);
      const jig = cfg.jiggle != null ? cfg.jiggle : 1, bnc = cfg.bounce != null ? cfg.bounce : 1;
      const sq = THREE.MathUtils.clamp(springs.squash.x, -0.6, 0.6) * jig;
      const bo = THREE.MathUtils.clamp(springs.bounce.x, -0.7, 0.7) * bnc;
      if (parts.torso) parts.torso.scale.set(1 + sq * 0.14, 1 - sq * 0.1, 1 + sq * 0.14);
      if (parts.head) { const hs2 = 1 + sq * 0.1; parts.head.scale.set(hs2, 2 - hs2 + (1 - sq * 0.12), hs2); parts.head.scale.y = 1 - sq * 0.12; }
      if (parts.hips) parts.hips.position.y += bo * 0.07;
    }

    /* touch reactions + tear */
    const raycaster = new THREE.Raycaster();
    let reaction = null, popStart = 0, lastStyleKey = '';
    function findPartName(obj) {
      let o = obj;
      while (o) { if (o.name && o.name.startsWith('part:')) return o.name.slice(5); o = o.parent; }
      return 'torso';
    }
    function worldPosOf(obj) { const v = new THREE.Vector3(); obj.getWorldPosition(v); return v; }
    function tearGarment(id) {
      const g = nodeMap[id]; if (!g || g.userData.torn) return false;
      const clone = g.clone(true);
      clone.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material && o.material.clone) o.material = o.material.clone(); } });
      const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3();
      g.getWorldPosition(wp); g.getWorldQuaternion(wq); g.getWorldScale(ws);
      clone.position.copy(wp); clone.quaternion.copy(wq); clone.scale.copy(ws);
      scene.add(clone);
      falling.push({ obj: clone, vel: new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.6, 0.4), spin: { x: 2 + Math.random() * 3, z: (Math.random() - 0.5) * 4 }, life: 3 });
      g.visible = false; g.userData.torn = true;
      burst(wp, '#fca5a5');
      return true;
    }
    function triggerReaction(kind) {
      const now = performance.now();
      if (kind === 'tear') {
        const order = ['cape', 'jacket', 'skirt', 'belt'];
        let done = false;
        for (const id of order) { if (nodeMap[id] && !nodeMap[id].userData.torn) { done = tearGarment(id); if (done) break; } }
        reaction = { kind: 'poke', start: now };
        if (done) { emojiSprite('✂️', worldPosOf(parts.torso || char)); setTouchLabel('✂️ Garment torn! Change outfit to restore.'); }
        else setTouchLabel('Nothing left to tear — switch outfit to restore clothes 👕');
        impulse(0.8); return;
      }
      reaction = { kind, start: now };
      impulse(kind === 'hop' ? 1.3 : 0.9);
      const anchor = parts.head || char;
      if (anchor) { const p = worldPosOf(anchor); burst(p, REACT[kind].tint); emojiSprite(REACT[kind].emoji, p); }
      const labels = { poke: '💖 Poke! Squishy!', tickle: '😆 Tickle tickle!', hug: '🫶 Hug received!', hop: '⭐ Boing!', wave: '👋 Hello there!', spin: '✨ Wheee!' };
      setTouchLabel(labels[kind] || '💖');
    }
    function applyReaction(now) {
      if (!char || !parts) return;
      const cfg = stateRef.current.cfg;
      let rotY = 0;
      const styleKey = `${cfg.outfit}|${cfg.bottomStyle}|${cfg.skinTex}|${cfg.finish}|${cfg.species}`;
      if (lastStyleKey && styleKey !== lastStyleKey) popStart = now;
      lastStyleKey = styleKey;
      const pk = popStart ? (now - popStart) / 600 : 2;
      if (pk < 1) { const e = 1 - Math.pow(1 - pk, 3); rotY += e * Math.PI * 2; const sq = Math.sin(pk * Math.PI) * 0.1; char.scale.set(cfg.height * (1 + sq), cfg.height * (1 - sq), cfg.height * (1 + sq)); }
      else char.scale.setScalar(cfg.height);
      if (reaction) {
        const R = REACT[reaction.kind], el2 = now - reaction.start, k = el2 / R.dur;
        if (k >= 1) { reaction = null; if (parts.head) parts.head.scale.set(1, 1, 1); if (parts.cheeks) parts.cheeks.forEach(c => { const b = cfg.cheek != null ? cfg.cheek : 1; c.scale.set(b, 0.7 * b, 0.4); }); }
        else {
          const env = Math.sin(Math.PI * Math.min(1, k));
          if (reaction.kind === 'poke' && parts.head) { parts.head.scale.set(1 + env * 0.16, 1 - env * 0.22, 1 + env * 0.16); if (parts.cheeks) parts.cheeks.forEach(c => { const b = (cfg.cheek != null ? cfg.cheek : 1) * (1 + env * 0.9); c.scale.set(b, 0.7 * b, 0.4); }); }
          if (reaction.kind === 'tickle') { parts.torso.rotation.z = Math.sin(el2 * 0.045) * 0.09 * (1 - k); parts.hips.position.y += Math.abs(Math.sin(el2 * 0.03)) * 0.07 * (1 - k); }
          if (reaction.kind === 'hug') { parts.armL.rotation.z += env * 1.75; parts.armR.rotation.z -= env * 1.75; parts.head.rotation.z += env * 0.16; }
          if (reaction.kind === 'hop') parts.hips.position.y += Math.sin(Math.PI * k) * 0.5;
          if (reaction.kind === 'wave') parts.armR.rotation.z = -2.5 + Math.sin(el2 * 0.012) * 0.55;
          if (reaction.kind === 'spin') rotY += (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
        }
      }
      char.rotation.y = rotY + userRootRotY;
    }
    el.addEventListener('pointerup', e => {
      if ((tc && tc.dragging) || !char || !parts) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = el.getBoundingClientRect();
      const nd = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(nd, camera);
      const hits = raycaster.intersectObject(char, true);
      if (!hits.length) return;
      let o = hits[0].object;
      while (o && !o.userData.nodeId) o = o.parent;
      if (o && o.userData.nodeId) setSelNode(o.userData.nodeId);
      const part = findPartName(hits[0].object);
      const p = hits[0].point;
      if (stateRef.current.cfg.tearMode && ['cape', 'jacket', 'skirt', 'belt'].includes(part)) {
        if (tearGarment(part)) { setTouchLabel(`✂️ Tore the ${part}!`); emojiSprite('✂️', p); impulse(0.7); return; }
      }
      burst(p, '#f9a8d4');
      const map = { head: 'poke', torso: 'tickle', hips: 'hop', armL: 'wave', armR: 'wave', legL: 'hop', legR: 'hop' };
      const kind = map[part] || 'poke';
      reaction = { kind, start: performance.now() };
      impulse(0.85);
      emojiSprite(REACT[kind].emoji, p);
      const pretty = { head: 'head', torso: 'torso', hips: 'hips', armL: 'left arm', armR: 'right arm', legL: 'left leg', legR: 'right leg' };
      setTouchLabel(`${REACT[kind].emoji} Tap: ${pretty[part] || part} — ${kind}!`);
    });

    /* exports */
    function captureAt(mult) {
      const w = mount.clientWidth || 800, h = mount.clientHeight || 600;
      const pr = renderer.getPixelRatio();
      const wasSel = selBox.visible; selBox.visible = false;
      const wasTc = tc ? tc.visible : false; if (tc) tc.visible = false;
      renderer.setPixelRatio(pr * mult); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); setCam(); renderer.render(scene, camera);
      const tc2 = document.createElement('canvas'); tc2.width = renderer.domElement.width; tc2.height = renderer.domElement.height;
      tc2.getContext('2d').drawImage(renderer.domElement, 0, 0);
      renderer.setPixelRatio(pr); resize();
      selBox.visible = wasSel; if (tc) tc.visible = wasTc;
      return tc2;
    }
    apiRef.current = {
      setView(theta, phi, label) { orbit.theta = theta; orbit.phi = phi; setViewLabel(label); },
      triggerReaction(kind) { triggerReaction(kind); },
      selectNode(id) { setSelNode(id); },
      resetNode(id) {
        const o = nodeObj(id); const b = baseXforms[id];
        if (o && b) { o.position.fromArray(b.p); if (o !== char) o.rotation.fromArray(b.r); else userRootRotY = b.r[1] || 0; o.scale.fromArray(b.s); }
        delete nodeXforms[id];
      },
      resetAllNodes() { Object.keys(nodeXforms).forEach(id => apiRef.current.resetNode(id)); },
      addKeyframe(t) {
        const snap = { t: +t.toFixed(2), rig: { ...(stateRef.current.cfg.rig || {}) }, root: char ? { p: char.position.toArray(), ry: userRootRotY } : { p: [0, 0, 0], ry: 0 } };
        setKeys(prev => [...prev.filter(k => Math.abs(k.t - t) > 0.01), snap].sort((a, b) => a.t - b.t));
      },
      capturePNG() { const q = stateRef.current.cfg.quality; return captureAt(q === 'ultra' ? 2.5 : q === 'draft' ? 1 : 1.6).toDataURL('image/png'); },
      captureWebP() { const q = stateRef.current.cfg.quality; const c = captureAt(q === 'ultra' ? 2.5 : q === 'draft' ? 1 : 1.6); return new Promise(r => c.toBlob(r, 'image/webp', 0.95)); },
      captureTurnaround() {
        const q = stateRef.current.cfg.quality;
        const TILE = q === 'ultra' ? 900 : q === 'draft' ? 500 : 700;
        const saved = orbit.theta; const tiles = [];
        const wasSel = selBox.visible; selBox.visible = false;
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => {
          orbit.theta = a; orbit.phi = 1.18; setCam(); renderer.render(scene, camera);
          const tc3 = document.createElement('canvas'); tc3.width = tc3.height = TILE;
          const gx = tc3.getContext('2d'); gx.fillStyle = '#' + new THREE.Color(stateRef.current.cfg.backdrop).getHexString(); gx.fillRect(0, 0, TILE, TILE);
          gx.drawImage(renderer.domElement, 0, 0, TILE, TILE); tiles.push(tc3);
        });
        orbit.theta = saved; selBox.visible = wasSel;
        const out = document.createElement('canvas'); out.width = TILE * 4; out.height = TILE;
        const cx = out.getContext('2d');
        tiles.forEach((t, i) => { cx.drawImage(t, i * TILE, 0); cx.fillStyle = 'rgba(255,255,255,.95)'; cx.font = `700 ${Math.round(TILE * 0.055)}px Arial`; cx.textAlign = 'center'; cx.fillText(['FRONT', 'SIDE →', '← BACK', 'SIDE'][i], i * TILE + TILE / 2, TILE - TILE * 0.05); });
        return out.toDataURL('image/png');
      },
      exportGLB() { const ex = new GLTFExporter(); return ex.parseAsync(char, { binary: true }); },
      exportOBJ() { const ex = new OBJExporter(); return ex.parse(char); },
    };

    /* post FX */
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(800, 600), 0, 0.55, 0.82);
      composer.addPass(bloomPass);
      bokehPass = new BokehPass(scene, camera, { focus: 6.0, aperture: 0.0009, maxblur: 0.008 });
      bokehPass.enabled = false;
      composer.addPass(bokehPass);
    } catch (e) { composer = null; }

    /* gizmo */
    try {
      tc = new TransformControls(camera, el);
      tc.size = 0.85;
      scene.add(tc.getHelper ? tc.getHelper() : tc);
      tc.addEventListener('objectChange', () => {
        const o = tc.object; if (!o) return;
        const id = o.userData.nodeId || (o === lightGroup ? 'lighting' : 'root');
        if (o === char) userRootRotY = o.rotation.y;
        nodeXforms[id] = { p: o.position.toArray(), r: o.rotation.toArray(), s: o.scale.toArray() };
      });
    } catch (e) { tc = null; }
    const selBox = new THREE.Box3Helper(new THREE.Box3(), 0xbfa05f);
    selBox.visible = false; scene.add(selBox);

    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'w' || e.key === 'W') setGizmoMode('translate');
      if (e.key === 'e' || e.key === 'E') setGizmoMode('rotate');
      if (e.key === 'r' || e.key === 'R') setGizmoMode('scale');
      if (e.key === 'x' || e.key === 'X') setGizmoOn(v => !v);
    };
    window.addEventListener('keydown', onKey);

    function keysAt(t) {
      const ks = stateRef.current.keys || [];
      if (!ks.length) return null;
      const sorted = [...ks].sort((a, b) => a.t - b.t);
      let a = sorted[0], b = sorted[sorted.length - 1];
      if (t <= a.t) return { rig: a.rig, root: a.root };
      if (t >= b.t) return { rig: b.rig, root: b.root };
      for (let i = 0; i < sorted.length - 1; i++) { if (t >= sorted[i].t && t <= sorted[i + 1].t) { a = sorted[i]; b = sorted[i + 1]; break; } }
      const k = (t - a.t) / Math.max(0.0001, b.t - a.t), L = (u, v) => u + (v - u) * k;
      const rig = {};
      Object.keys(a.rig || {}).forEach(key => { rig[key] = L(a.rig[key] || 0, b.rig[key] != null ? b.rig[key] : (a.rig[key] || 0)); });
      return { rig, root: { p: [0, 1, 2].map(i => L(a.root.p[i], b.root.p[i])), ry: L(a.root.ry || 0, b.root.ry || 0) } };
    }

    rebuild(stateRef.current.cfg);
    applyLights(stateRef.current.cfg.light);
    applyQuality(stateRef.current.cfg.quality);

    let raf = 0, last = performance.now(), lastCfg = '';
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const st = stateRef.current;
      const cfgKey = JSON.stringify(st.cfg) + '|' + st.wireframe + '|' + st.showGround;
      if (cfgKey !== lastCfg) {
        lastCfg = cfgKey;
        rebuild(st.cfg); applyLights(st.cfg.light); applyQuality(st.cfg.quality);
        scene.environment = st.cfg.envMap ? envTex : null;
        scene.background = new THREE.Color(st.cfg.backdrop);
        if (scene.fog) scene.fog.color = new THREE.Color(st.cfg.backdrop);
        ground.visible = st.showGround;
      }
      renderer.toneMappingExposure = st.cfg.exposure != null ? st.cfg.exposure : 1.1;
      if ((st.turntable || st.cfg.pose === 'spin') && !dragging && !(tc && tc.dragging)) orbit.theta += dt * (st.cfg.pose === 'spin' ? 1.6 : 0.55);
      if (st.playing) { let nt = st.tlTime + dt; if (nt > TL_DUR) nt = 0; stateRef.current.tlTime = nt; if (!loop._lt || Math.abs(nt - loop._lt) > 0.03) { loop._lt = nt; setTlTime(nt); } }
      if (parts) {
        const ki = keysAt(st.tlTime);
        if (ki && char) { applyPose(parts, { ...st.cfg, rig: ki.rig }, now / 1000); char.position.set(ki.root.p[0], ki.root.p[1], ki.root.p[2]); userRootRotY = ki.root.ry || 0; }
        else applyPose(parts, st.cfg, now / 1000);
      }
      applyReaction(now);
      applyPhysics(dt);
      updateFx(now, dt);
      if (tc) {
        const gk = st.selNode + '|' + st.gizmoMode + '|' + st.gizmoSpace + '|' + st.gizmoOn;
        if (gk !== loop._gk) { loop._gk = gk; tc.setMode(st.gizmoMode); tc.setSpace(st.gizmoSpace); tc.visible = !!st.gizmoOn; tc.enabled = !!st.gizmoOn; const o = nodeObj(st.selNode); if (st.gizmoOn && o) tc.attach(o); else { try { tc.detach(); } catch (e) {} } }
      }
      if (char && st.selNode) { const so = nodeObj(st.selNode); if (so) { selBox.visible = true; selBox.box.setFromObject(so); } else selBox.visible = false; }
      setCam();
      const fov = st.cfg.camFov || 50;
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      if (composer && ((st.cfg.bloom || 0) > 0 || st.cfg.dof)) {
        if (bloomPass) bloomPass.strength = st.cfg.bloom || 0;
        if (bokehPass) { bokehPass.enabled = !!st.cfg.dof; try { if (bokehPass.uniforms && bokehPass.uniforms['focus']) bokehPass.uniforms['focus'].value = orbit.radius; } catch (e) {} }
        composer.render();
      } else renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', onKey); try { tc && tc.detach && tc.detach(); tc && tc.dispose && tc.dispose(); } catch (e) {} renderer.dispose(); el.remove(); };
  }, []);

  const dl = (href, name) => { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); };
  const dlBlob = (content, name, type) => { const u = URL.createObjectURL(new Blob([content], { type })); dl(u, name); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const doPNG = () => { dl(apiRef.current.capturePNG(), `${cfg.name}-ultra.png`); say('Ultra PNG exported 📸'); };
  const doTurnaround = () => { dl(apiRef.current.captureTurnaround(), `${cfg.name}-turnaround.png`); say('360° turnaround sheet exported 🔄'); };
  const doWebP = async () => { const b = await apiRef.current.captureWebP(); if (b) { const u = URL.createObjectURL(b); dl(u, `${cfg.name}-ultra.webp`); setTimeout(() => URL.revokeObjectURL(u), 5000); say('Ultra WebP exported 🖼️'); } };
  const doOBJ = () => { dlBlob(apiRef.current.exportOBJ(), `${cfg.name}.obj`, 'text/plain'); say('OBJ exported 🧊'); };
  const doGLB = async () => { try { const r = await apiRef.current.exportGLB(); const blob = r instanceof ArrayBuffer ? new Blob([r], { type: 'model/gltf-binary' }) : new Blob([JSON.stringify(r)], { type: 'model/gltf+json' }); const u = URL.createObjectURL(blob); dl(u, `${cfg.name}.glb`); setTimeout(() => URL.revokeObjectURL(u), 5000); say('GLB exported 🧊'); } catch (e) { say('GLB export failed: ' + e.message); } };
  const sendToStage = () => { const url = apiRef.current.capturePNG(); onSendToStage?.(url, `${cfg.name} 3D render`); };
  const saveCast = () => { const list = [{ ...cfg, id: Date.now() }, ...cast].slice(0, 24); setCast(list); try { localStorage.setItem('lively_cast3d_v7', JSON.stringify(list)); } catch {} say(`Saved “${cfg.name}” to 3D cast`); };

  const Seg = ({ label, val, opts, on }) => <div className="field"><label>{label}</label><div className="seg">{opts.map(o => <button key={o} className={val === o ? 'on' : ''} onClick={() => on(o)}>{o}</button>)}</div></div>;
  const Slider = ({ label, k, mn, mx, st = 0.05, u = '×' }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={cfg[k]} onChange={e => set({ [k]: +e.target.value })} /><b>{Number(cfg[k]).toFixed(2)}{u}</b></div>;
  const InSlider = ({ label, val, mn, mx, st = 0.01, on, fmt }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={val} onChange={e => on(+e.target.value)} /><b>{fmt ? fmt(val) : Number(val).toFixed(2)}</b></div>;
  const RigSlider = ({ label, k, mn = -1, mx = 1 }) => { const rig = cfg.rig || {}; return <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={0.02} value={rig[k] || 0} onChange={e => set({ rig: { ...rig, [k]: +e.target.value } })} /><b>{Number(rig[k] || 0).toFixed(2)}</b></div>; };
  const selOv = (cfg.partMats || {})[selNode] || {};
  const setMat = (patch) => set({ partMats: { ...(cfg.partMats || {}), [selNode]: { ...selOv, ...patch } } });
  const clearMat = () => { const pm = { ...(cfg.partMats || {}) }; delete pm[selNode]; set({ partMats: pm }); };
  const visFlag = { jacket: cfg.jacket, cape: cfg.cape, belt: cfg.belt, skirt: cfg.bottomStyle === 'skirt', scarf: (cfg.acc || []).includes('scarf'), bag: (cfg.acc || []).includes('bag') };
  const visibleNodes = NODE_DEFS.filter(([id]) => (id in visFlag ? visFlag[id] : true));
  const selLabel = (NODE_DEFS.find(n => n[0] === selNode) || [])[1] || selNode;
  const Sw = ({ label, colors, val, onPick, custom }) => <div className="field"><label>{label}</label><div className="swatches">{colors.map(c => <button key={c} className={`sw ${val === c ? 'on' : ''}`} style={{ background: c }} onClick={() => onPick(c)} />)}{custom && <input type="color" className="sw" value={val} onChange={e => onPick(e.target.value)} />}</div></div>;

  return <div>
    <div className="preset-row">{CHAR3D_PRESETS.map((p, i) => <button key={i} className="preset" onClick={() => setCfg({ ...CHAR3D_DEFAULT, ...p })}><div style={{ fontSize: 34, padding: '14px 0' }}>{i === 1 ? '🤖' : i === 2 ? '🧸' : i === 5 ? '🦊' : i === 4 ? '👽' : i === 3 ? '🛹' : '🎧'}</div><div className="small"><b>{p.name}</b><br /><span className="muted">{p.species} · {p.finish}</span></div></button>)}</div>
    <div className="ed-grid">
      <div>
        <div className="ed-panel">
          <p className="ed-panel-head">Scene Outliner</p>
          <div className="outliner">
            {visibleNodes.map(([id, label, icon]) => <button key={id} className={`node-row ${selNode === id ? 'sel' : ''}`} onClick={() => setSelNode(id)}><span className="nic">{icon}</span><span>{label}</span>{(cfg.partMats || {})[id] && <span className="nkey">◆mat</span>}<span className="nkey">{id}</span></button>)}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Click a part in the viewport or outliner to select it. Gold box = selection.</p>
          <div className="ed-sec" style={{ marginTop: 18 }}>
            <p className="ed-panel-head">Transform Gizmo</p>
            <div className="gizmo-bar">
              <div className="seg">
                <button className={gizmoMode === 'translate' ? 'on' : ''} onClick={() => setGizmoMode('translate')}>✥ Move · W</button>
                <button className={gizmoMode === 'rotate' ? 'on' : ''} onClick={() => setGizmoMode('rotate')}>⟳ Rotate · E</button>
                <button className={gizmoMode === 'scale' ? 'on' : ''} onClick={() => setGizmoMode('scale')}>⤢ Scale · R</button>
              </div>
              <div className="seg">
                <button className={gizmoSpace === 'world' ? 'on' : ''} onClick={() => setGizmoSpace('world')}>World</button>
                <button className={gizmoSpace === 'local' ? 'on' : ''} onClick={() => setGizmoSpace('local')}>Local</button>
              </div>
            </div>
            <div className="toggle-row"><span className="small"><b>Gizmo visible</b> <span className="muted">(X)</span></span><button className={`switch ${gizmoOn ? 'on' : ''}`} onClick={() => setGizmoOn(v => !v)} /></div>
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn sm" onClick={() => { apiRef.current.resetNode?.(selNode); say(`Reset ${selLabel} transform`); }}>⟲ Reset node</button>
              <button className="btn sm" onClick={() => { apiRef.current.resetAllNodes?.(); say('All node transforms reset'); }}>Reset all</button>
            </div>
            <p className="small muted mono" style={{ marginTop: 12 }}>selected: {selNode} · {selLabel}</p>
          </div>
        </div>
      </div>
      <div>
        <div className="stage-wrap" style={{ position: 'relative', height: 560 }}>
          <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />
          <div className="viewport-hud">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="chip">🧭 {viewLabel}</span>
              <span className="chip">◆ {selLabel}</span>
              <span className="chip muted" style={{ color: '#a79b88' }}>Drag orbit · scroll zoom · pinch · click part to select</span>
            </div>
            <span className="chip" style={{ background: 'rgba(191,160,95,.88)', color: '#171207' }}>{touchLabel}</span>
          </div>
          <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: 7, flexWrap: 'wrap', zIndex: 4 }}>
            {[['Front', 0, 1.2], ['¾ View', 0.65, 1.12], ['Side', Math.PI / 2, 1.2], ['Back', Math.PI, 1.2], ['Top', 0.4, 0.35], ['Hero Low', 0.5, 1.45]].map(([l, th, ph]) => <button key={l} className="btn sm" onClick={() => apiRef.current.setView?.(th, ph, l)}>{l}</button>)}
          </div>
        </div>
        <div className="tl-editor">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="small" style={{ letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 700 }}>🎬 Animation Timeline</span>
            <span className="mono small muted">{tlTime.toFixed(2)}s / {TL_DUR.toFixed(2)}s · {keys.length} keyframe{keys.length === 1 ? '' : 's'}</span>
          </div>
          <div className="row" style={{ marginTop: 9 }}>
            <button className="btn sm primary" onClick={() => setPlaying(v => !v)}>{playing ? '⏸ Pause' : '▶ Play'}</button>
            <button className="btn sm" onClick={() => setTlTime(0)}>⏮ Start</button>
            <button className="btn sm" onClick={() => { apiRef.current.addKeyframe?.(tlTime); say(`◆ Keyframe set at ${tlTime.toFixed(2)}s — rig + root captured`); }}>◆ Set Keyframe</button>
            <button className="btn sm danger" onClick={() => setKeys([])}>Clear keys</button>
          </div>
          <div className="tl-bar" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setTlTime(Math.min(TL_DUR, Math.max(0, (e.clientX - r.left) / r.width * TL_DUR))); }}>
            <div className="tl-fill" style={{ width: `${tlTime / TL_DUR * 100}%` }} />
            {keys.map((k, i) => <span key={i} className="kf" style={{ left: `${k.t / TL_DUR * 100}%` }} title={`${k.t.toFixed(2)}s`} onClick={ev => { ev.stopPropagation(); setTlTime(k.t); }} />)}
          </div>
          <div className="tl-ruler"><span>0s</span><span>2s</span><span>4s</span><span>6s</span><span>8s</span></div>
          <input type="range" min="0" max={TL_DUR} step="0.01" value={tlTime} onChange={e => setTlTime(+e.target.value)} style={{ width: '100%', marginTop: 4 }} />
          <p className="small muted" style={{ margin: '2px 0 0' }}>Pose the rig and/or move the root with the gizmo, scrub the playhead, then ◆ at key moments — playback interpolates rig + root motion.</p>
        </div>
        <div className="row" style={{ marginTop: 12, justifyContent: 'center' }}>
          <button className="btn" onClick={() => setCfg(c => random3D(c))}>🎲 Randomise 3D</button>
          <button className="btn" onClick={saveCast}>💾 Save to 3D cast</button>
          <button className="btn cyan" onClick={doPNG}>📸 Ultra PNG</button>
          <button className="btn primary" onClick={doTurnaround}>🔄 Turnaround Sheet</button>
          <button className="btn lime" onClick={doGLB}>🧊 Export GLB</button>
          <button className="btn" onClick={doOBJ}>Export OBJ</button>
          <button className="btn cyan" onClick={doWebP}>🖼️ WebP Ultra</button>
          <button className="btn" onClick={sendToStage}>🎬 Send render to Live Stage</button>
        </div>
        <div className="row" style={{ marginTop: 10, justifyContent: 'center' }}><span className="small muted">👆 Touch test:</span>
          {['poke', 'tickle', 'hug', 'hop', 'wave', 'spin', 'tear'].map(k => <button key={k} className="btn sm" onClick={() => apiRef.current.triggerReaction?.(k)}>{k === 'poke' ? '💖' : k === 'tickle' ? '😆' : k === 'hug' ? '🫶' : k === 'hop' ? '⭐' : k === 'wave' ? '👋' : k === 'tear' ? '✂️' : '✨'} {k}</button>)}
        </div>
        <div className="card" style={{ marginTop: 16 }}><h3>🧍 Saved 3D cast</h3><div className="sub">Click to load a saved character.</div>
          {cast.length === 0 ? <p className="muted small">None yet — customise and hit “Save to 3D cast”.</p> :
            <div className="seg">{cast.map(c => <button key={c.id} onClick={() => setCfg({ ...CHAR3D_DEFAULT, ...c })}>{c.species === 'robot' ? '🤖' : c.species === 'fox' ? '🦊' : '🧍'} {c.name}</button>)}</div>}
        </div>
      </div>
      <div className="ed-panel">
        <div className="ed-sec">
          <p className="ed-panel-head">Character</p>
          <div className="field"><label>Character name</label><input className="input" value={cfg.name} onChange={e => set({ name: e.target.value })} /></div>
          <Seg label="Species / body" val={cfg.species} opts={['human', 'chibi', 'robot', 'creature', 'alien', 'fox']} on={v => set({ species: v })} />
          <Seg label="Pose (animated in 3D)" val={cfg.pose} opts={POSES} on={v => set({ pose: v })} />
          <Seg label="Hair style" val={cfg.hairStyle} opts={['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair', 'bald']} on={v => set({ hairStyle: v })} />
          <Seg label="Prop in hand" val={cfg.prop} opts={['none', 'mic', 'gamepad', 'camera', 'skateboard', 'star', 'sword']} on={v => set({ prop: v })} />
          <Seg label="Material finish (base)" val={cfg.finish} opts={['matte', 'glossy', 'metallic', 'neon', 'clay']} on={v => set({ finish: v })} />
          <Slider label="Height" k="height" mn={0.7} mx={1.3} />
          <Slider label="Head size" k="headScale" mn={0.7} mx={1.5} />
          <Slider label="Shoulders" k="shoulder" mn={0.7} mx={1.4} />
          <Slider label="Limb thickness" k="limb" mn={0.6} mx={1.5} />
          <Slider label="Sculpt · Belly" k="belly" mn={0.65} mx={1.6} />
          <Slider label="Sculpt · Chest" k="chest" mn={0.7} mx={1.45} />
          <Sw label="Skin / shell" colors={SWATCHES.skin} val={cfg.skin} onPick={c => set({ skin: c })} custom />
          <Sw label="Hair colour" colors={SWATCHES.hair} val={cfg.hairColor} onPick={c => set({ hairColor: c })} custom />
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Wardrobe & Clothes</p>
          <div className="field"><label>👗 Elite wardrobe sets (one-click outfits)</label><div className="seg elite-sets">{WARDROBE_SETS.map(w => <button key={w.name} onClick={() => set(w.patch)}>{w.name}</button>)}</div></div>
          <Seg label="Outfit" val={cfg.outfit} opts={['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']} on={v => set({ outfit: v })} />
          <Seg label="Sleeves" val={cfg.sleeveStyle || 'long'} opts={['long', 'short', 'none']} on={v => set({ sleeveStyle: v })} />
          <Seg label="Collar" val={cfg.collar || 'crew'} opts={['crew', 'turtleneck', 'none']} on={v => set({ collar: v })} />
          <Seg label="Fabric pattern" val={cfg.pattern || 'solid'} opts={['solid', 'stripes', 'checker', 'camo', 'stars']} on={v => set({ pattern: v })} />
          <Seg label="Shoes" val={cfg.shoeStyle || 'sneakers'} opts={['sneakers', 'boots', 'heels']} on={v => set({ shoeStyle: v })} />
          <Seg label="Bottoms (clothes)" val={cfg.bottomStyle} opts={['pants', 'shorts', 'skirt', 'none']} on={v => set({ bottomStyle: v })} />
          {[['Layered jacket', 'jacket'], ['Hood up', 'hood'], ['Belt', 'belt'], ['Flowing cape', 'cape'], ['Elite gloves', 'gloves'], ['Realistic env reflections', 'envMap'], ['✂ Tear mode (tap clothes to rip)', 'tearMode']].map(([l, k]) =>
            <div className="toggle-row" key={k}><span className="small"><b>{l}</b></span><button className={`switch ${cfg[k] ? 'on' : ''}`} onClick={() => set({ [k]: !cfg[k] })} /></div>)}
          <Slider label="Cloth wind" k="clothWind" mn={0} mx={2.2} u="" />
          <Sw label="Outfit colour" colors={SWATCHES.outfit} val={cfg.outfitColor} onPick={c => set({ outfitColor: c })} custom />
          <Sw label="Shoe colour" colors={SWATCHES.hair} val={cfg.shoeColor} onPick={c => set({ shoeColor: c })} custom />
          <Sw label="Bottoms colour" colors={SWATCHES.outfit} val={cfg.bottomColor} onPick={c => set({ bottomColor: c })} custom />
          <Sw label="Jacket colour" colors={SWATCHES.outfit} val={cfg.jacketColor} onPick={c => set({ jacketColor: c })} custom />
          <Sw label="Cape colour" colors={['#dc2626', '#7c3aed', '#2563eb', '#111827', '#ec4899', '#b45309']} val={cfg.capeColor} onPick={c => set({ capeColor: c })} />
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Accessories & Jewellery</p>
          <Seg label="Accessory (base slot)" val={cfg.accessory} opts={['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']} on={v => set({ accessory: v })} />
          <div className="field"><label>💎 Mix & match accessories (tap to toggle layers)</label><div className="seg elite-sets">{[['🎧', 'headphones'], ['👓', 'glasses'], ['🕶', 'sunglasses'], ['🧢', 'cap'], ['👑', 'crown'], ['🎀', 'bow'], ['📡', 'antenna'], ['💠 Earrings', 'earrings'], ['📿 Necklace', 'necklace'], ['⌚ Watch', 'watch'], ['🧣 Scarf', 'scarf'], ['👜 Bag', 'bag']].map(([e, k]) => { const on = (cfg.acc || []).includes(k); return <button key={k} className={on ? 'on' : ''} onClick={() => set({ acc: on ? (cfg.acc || []).filter(a => a !== k) : [...(cfg.acc || []), k] })}>{e} {k}</button>; })}</div></div>
          <Seg label="Jewellery metal" val={cfg.metal || 'gold'} opts={['gold', 'silver', 'rose']} on={v => set({ metal: v })} />
          <Sw label="Scarf colour" colors={SWATCHES.outfit} val={cfg.scarfColor} onPick={c => set({ scarfColor: c })} custom />
          <Sw label="Bag colour" colors={SWATCHES.outfit} val={cfg.bagColor} onPick={c => set({ bagColor: c })} custom />
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Rig & Pose Offsets</p>
          <RigSlider label="Head tilt" k="headTilt" mn={-0.7} mx={0.7} />
          <RigSlider label="Head turn" k="headTurn" mn={-1.1} mx={1.1} />
          <RigSlider label="Arm · Left raise" k="armL" mn={-1.6} mx={1.6} />
          <RigSlider label="Arm · Right raise" k="armR" mn={-1.6} mx={1.6} />
          <RigSlider label="Spine bend" k="spineBend" mn={-0.7} mx={0.7} />
          <RigSlider label="Leg spread" k="legSpread" mn={0} mx={0.9} />
          <RigSlider label="Crouch" k="crouch" mn={0} mx={0.9} />
          <button className="btn sm" onClick={() => set({ rig: { headTilt: 0, headTurn: 0, armL: 0, armR: 0, legSpread: 0, spineBend: 0, crouch: 0 } })}>⟲ Reset rig</button>
          <span className="small muted"> Keyframe these on the timeline ▶</span>
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Material · {selLabel}</p>
          {selNode === 'root' || selNode === 'lighting' ? <p className="small muted">Select a part (head, torso, arm, garment…) in the outliner or viewport to override its material.</p> : <>
            <div className="mat-preview" style={{ background: selOv.finish === 'metallic' ? 'linear-gradient(135deg,#d8c690,#6b5316)' : selOv.finish === 'neon' ? (selOv.color || '#bfa05f') : selOv.finish === 'glossy' ? 'linear-gradient(135deg,#5a5040,#241f19)' : selOv.finish === 'clay' ? '#4a3f30' : 'linear-gradient(135deg,#3a332a,#171512)' }} />
            <Seg label="Finish override" val={selOv.finish || 'matte'} opts={['matte', 'glossy', 'metallic', 'clay', 'neon']} on={v => setMat({ finish: v })} />
            <Sw label="Colour override" colors={SWATCHES.outfit} val={selOv.color || '#bfa05f'} onPick={c => setMat({ color: c })} custom />
            <InSlider label="Roughness" val={selOv.rough != null ? selOv.rough : 0.85} mn={0} mx={1} on={v => setMat({ rough: v })} />
            <InSlider label="Metalness" val={selOv.metal != null ? selOv.metal : 0} mn={0} mx={1} on={v => setMat({ metal: v })} />
            <button className="btn sm danger" onClick={clearMat}>✕ Clear override</button>
          </>}
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Camera & Cinematic</p>
          <Seg label="Lighting rig" val={cfg.light} opts={['studio', 'neon', 'sunset', 'noir']} on={v => set({ light: v })} />
          <InSlider label="Lens FOV" val={cfg.camFov || 50} mn={24} mx={90} st={1} fmt={v => Math.round(v) + '°'} on={v => set({ camFov: v })} />
          <InSlider label="Exposure" val={cfg.exposure || 1.1} mn={0.4} mx={2} on={v => set({ exposure: v })} fmt={v => Number(v).toFixed(2)} />
          <InSlider label="Bloom glow" val={cfg.bloom || 0} mn={0} mx={1.6} on={v => set({ bloom: v })} />
          <div className="toggle-row"><span className="small"><b>Depth of field</b></span><button className={`switch ${cfg.dof ? 'on' : ''}`} onClick={() => set({ dof: !cfg.dof })} /></div>
          <div style={{ marginTop: 10 }}><Sw label="Backdrop" colors={['#171736', '#0b1026', '#2b1030', '#052e16', '#3b1d0a', '#101a3a', '#450a0a', '#f8fafc', '#0b0a09', '#1a1714']} val={cfg.backdrop} onPick={c => set({ backdrop: c })} custom /></div>
          {[['Turntable auto-rotate', turntable, setTurntable], ['Wireframe X-ray', wireframe, setWireframe], ['Studio floor', showGround, setShowGround]].map(([l, v, fn]) =>
            <div className="toggle-row" key={l}><span className="small"><b>{l}</b></span><button className={`switch ${v ? 'on' : ''}`} onClick={() => fn(!v)} /></div>)}
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Physics, Skin & Quality</p>
          <Seg label="Render quality" val={cfg.quality} opts={['draft', 'balanced', 'ultra']} on={v => set({ quality: v })} />
          <Seg label="Physics preset" val={cfg.physics} opts={['natural', 'cartoon', 'firm', 'jelly']} on={v => { const pr = { natural: [1, 1], cartoon: [1.4, 1.3], firm: [0.35, 0.5], jelly: [1.9, 1.6] }[v] || [1, 1]; set({ physics: v, jiggle: pr[0], bounce: pr[1] }); }} />
          <Slider label="Jiggle physics" k="jiggle" mn={0} mx={2.2} />
          <Slider label="Bounce physics" k="bounce" mn={0} mx={2.2} />
          <Seg label="Skin texture" val={cfg.skinTex} opts={['natural', 'freckles', 'scales', 'stripes', 'panels', 'glitter']} on={v => set({ skinTex: v })} />
          <Slider label="Skin detail" k="skinDetail" mn={0} mx={1} />
          <Slider label="Blush amount" k="cheek" mn={0} mx={2.2} />
        </div>
      </div>
    </div>
  </div>;
}
