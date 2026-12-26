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
import { SWATCHES } from './Character.jsx';

export const CHAR3D_DEFAULT = {
  name: 'Nova-3D', species: 'human', skin: '#f2c49b', hairStyle: 'spiky', hairColor: '#22d3ee',
  outfit: 'hoodie', outfitColor: '#7c3aed', shoeColor: '#facc15', accessory: 'headphones', prop: 'mic',
  pose: 'wave', height: 1, headScale: 1, shoulder: 1, limb: 1, finish: 'matte', light: 'studio', backdrop: '#171736',
  skinTex: 'natural', skinDetail: 0.6, cheek: 1,
  bottomStyle: 'pants', bottomColor: '#334155', jacket: false, jacketColor: '#111827', hood: false, belt: false, cape: false, capeColor: '#dc2626', clothWind: 1,
  quality: 'balanced', envMap: true, physics: 'natural', jiggle: 1, bounce: 1, tearMode: false,
  sleeveStyle: 'long', collar: 'crew', shoeStyle: 'sneakers', pattern: 'solid', gloves: false,
  acc: [], metal: 'gold', scarfColor: '#dc2626', bagColor: '#92400e',
  belly: 1, chest: 1, rig: { headTilt: 0, headTurn: 0, armL: 0, armR: 0, legSpread: 0, spineBend: 0, crouch: 0 },
  camFov: 50, bloom: 0, dof: false, partMats: {}
};
export const NODE_DEFS = [
  ['root', 'Character Root', '🧍'], ['head', 'Head', '◉'], ['torso', 'Torso', '⬍'], ['hips', 'Hips', '⬌'],
  ['armL', 'Arm · Left', '╲'], ['armR', 'Arm · Right', '╱'], ['legL', 'Leg · Left', '╲'], ['legR', 'Leg · Right', '╱'],
  ['jacket', 'Layered Jacket', '🧥'], ['cape', 'Cape', '🦸'], ['skirt', 'Skirt', '👗'], ['belt', 'Belt', '▭'],
  ['scarf', 'Scarf', '🧣'], ['bag', 'Bag', '👜'], ['lighting', 'Lighting Rig', '💡'],
];
export const CHAR3D_PRESETS = [
  { ...CHAR3D_DEFAULT, name: 'Nova-3D', species: 'human', hairStyle: 'spiky', outfit: 'hoodie', outfitColor: '#7c3aed', accessory: 'headphones', prop: 'mic', pose: 'wave', finish: 'matte', light: 'neon', backdrop: '#0b1026', skinTex: 'glitter', acc: ['necklace', 'earrings', 'watch'], metal: 'gold', jacket: true, jacketColor: '#111827', cape: true, capeColor: '#7c3aed', belt: true, bottomStyle: 'pants', bottomColor: '#1e3a8a', clothWind: 1.2, quality: 'ultra', physics: 'cartoon', jiggle: 1.4, bounce: 1.3 },
  { ...CHAR3D_DEFAULT, name: 'Pixel-3D', species: 'robot', skin: '#dbeafe', hairStyle: 'mohawk', hairColor: '#f472b6', outfit: 'armor', outfitColor: '#94a3b8', accessory: 'antenna', prop: 'gamepad', pose: 'dance', finish: 'metallic', light: 'neon', backdrop: '#020617' },
  { ...CHAR3D_DEFAULT, name: 'Mochi-3D', species: 'creature', skin: '#fbcfe8', hairStyle: 'bun', hairColor: '#a78bfa', outfit: 'dress', outfitColor: '#ec4899', accessory: 'bow', prop: 'star', pose: 'jump', headScale: 1.25, finish: 'clay', light: 'studio', backdrop: '#2b1030' },
  { ...CHAR3D_DEFAULT, name: 'Kai-3D', species: 'chibi', skin: '#8d5524', hairStyle: 'caphair', hairColor: '#111827', outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', prop: 'skateboard', pose: 'run', headScale: 1.3, limb: 0.85, finish: 'glossy', light: 'sunset', backdrop: '#3b1d0a' },
  { ...CHAR3D_DEFAULT, name: 'Zara-3D', species: 'alien', skin: '#a5f3fc', hairStyle: 'twin', hairColor: '#38bdf8', outfit: 'spacesuit', outfitColor: '#f8fafc', accessory: 'glasses', prop: 'sword', pose: 'hero', finish: 'glossy', light: 'studio', backdrop: '#101a3a' },
  { ...CHAR3D_DEFAULT, name: 'Finn-3D', species: 'fox', skin: '#fb923c', hairStyle: 'bald', hairColor: '#fb923c', outfit: 'hoodie', outfitColor: '#2563eb', accessory: 'sunglasses', prop: 'camera', pose: 'talk', finish: 'neon', light: 'sunset', backdrop: '#052e16', skinTex: 'stripes', bottomStyle: 'shorts', bottomColor: '#f97316', hood: true, quality: 'ultra', physics: 'jelly', jiggle: 1.8, bounce: 1.5 },
];
export const WARDROBE_SETS = [
  { name: '👑 Royal Elite', patch: { outfit: 'armor', outfitColor: '#64748b', accessory: 'crown', acc: ['necklace', 'earrings'], cape: true, capeColor: '#7c2d12', belt: true, metal: 'gold', bottomStyle: 'pants', bottomColor: '#1e293b', shoeStyle: 'boots', shoeColor: '#78350f', collar: 'crew', sleeveStyle: 'long', pattern: 'solid', gloves: true } },
  { name: '👜 Street Luxe', patch: { outfit: 'hoodie', outfitColor: '#111827', accessory: 'cap', acc: ['headphones', 'sunglasses', 'watch', 'bag', 'necklace'], jacket: false, bottomStyle: 'pants', bottomColor: '#2563eb', shoeStyle: 'sneakers', shoeColor: '#f8fafc', metal: 'silver', pattern: 'solid', sleeveStyle: 'long', bagColor: '#111827', gloves: false } },
  { name: '💎 Gala Elite', patch: { outfit: 'dress', outfitColor: '#7c3aed', accessory: 'bow', acc: ['earrings', 'necklace', 'scarf'], scarfColor: '#facc15', metal: 'gold', bottomStyle: 'skirt', bottomColor: '#7c3aed', shoeStyle: 'heels', shoeColor: '#dc2626', pattern: 'stars', sleeveStyle: 'none', collar: 'none', gloves: false } },
  { name: '🏆 Sport Elite', patch: { outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', acc: ['watch', 'bag'], bottomStyle: 'shorts', bottomColor: '#f8fafc', shoeStyle: 'sneakers', shoeColor: '#ef4444', metal: 'silver', sleeveStyle: 'short', pattern: 'stripes', bagColor: '#dc2626', gloves: false } },
  { name: '🥷 Ninja Luxe', patch: { outfit: 'hoodie', outfitColor: '#0f172a', accessory: 'none', acc: ['scarf', 'bag'], scarfColor: '#111827', hood: true, belt: true, metal: 'silver', bottomStyle: 'pants', bottomColor: '#0f172a', shoeStyle: 'boots', shoeColor: '#111827', sleeveStyle: 'long', collar: 'turtleneck', pattern: 'solid', gloves: true, bagColor: '#111827' } },
];
const POSES = ['idle', 'wave', 'dance', 'run', 'jump', 'hero', 'talk', 'sleep', 'spin'];
const rnd = a => a[Math.floor(Math.random() * a.length)];
function random3D(base) {
  return {
    ...CHAR3D_DEFAULT, ...base, name: (base.name || 'Nova').replace(/-3D$/, '') + '-3D',
    species: rnd(['human', 'chibi', 'robot', 'creature', 'alien', 'fox']),
    skin: rnd(SWATCHES.skin), hairStyle: rnd(['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair', 'bald']),
    hairColor: rnd(SWATCHES.hair), outfit: rnd(['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']),
    outfitColor: rnd(SWATCHES.outfit), shoeColor: rnd(SWATCHES.hair),
    accessory: rnd(['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']),
    prop: rnd(['none', 'mic', 'gamepad', 'camera', 'skateboard', 'star', 'sword']),
    pose: rnd(POSES), finish: rnd(['matte', 'glossy', 'metallic', 'neon', 'clay']),
    light: rnd(['studio', 'neon', 'sunset', 'noir']), backdrop: rnd(['#171736', '#0b1026', '#2b1030', '#052e16', '#3b1d0a', '#101a3a']),
    headScale: +(0.85 + Math.random() * 0.5).toFixed(2), shoulder: +(0.85 + Math.random() * 0.35).toFixed(2),
    skinTex: rnd(['natural','natural','freckles','scales','stripes','panels','glitter']), skinDetail: +(0.3+Math.random()*0.7).toFixed(2), cheek: +(0.4+Math.random()*1.4).toFixed(2),
    bottomStyle: rnd(['pants','shorts','skirt','none']), bottomColor: rnd(SWATCHES.outfit),
    jacket: Math.random() > 0.55, jacketColor: rnd(SWATCHES.outfit), hood: Math.random() > 0.7, belt: Math.random() > 0.6,
    cape: Math.random() > 0.72, capeColor: rnd(['#dc2626','#7c3aed','#2563eb','#111827','#ec4899']), clothWind: +(0.3+Math.random()*1.7).toFixed(1),
    quality: rnd(['draft','balanced','balanced','ultra']), envMap: Math.random() > 0.3, physics: rnd(['natural','cartoon','firm','jelly']), jiggle: +(0.5+Math.random()*1.5).toFixed(2), bounce: +(0.5+Math.random()*1.3).toFixed(2),
    sleeveStyle: rnd(['long','long','short','none']), collar: rnd(['crew','turtleneck','none']), shoeStyle: rnd(['sneakers','boots','heels']),
    pattern: rnd(['solid','solid','stripes','checker','camo','stars']), gloves: Math.random() > 0.65,
    acc: [...new Set(Array.from({length: Math.floor(Math.random()*4)}, () => rnd(['headphones','glasses','sunglasses','cap','crown','bow','earrings','necklace','watch','scarf','bag'])))],
    metal: rnd(['gold','silver','rose']), scarfColor: rnd(SWATCHES.outfit), bagColor: rnd(SWATCHES.outfit),
    belly: +(0.85+Math.random()*0.4).toFixed(2), chest: +(0.85+Math.random()*0.35).toFixed(2),
    rig: { headTilt: +(Math.random()*0.3-0.15).toFixed(2), headTurn: +(Math.random()*0.5-0.25).toFixed(2), armL: +(Math.random()*0.4-0.2).toFixed(2), armR: +(Math.random()*0.4-0.2).toFixed(2), legSpread: +(Math.random()*0.2).toFixed(2), spineBend: +(Math.random()*0.2-0.1).toFixed(2), crouch: +(Math.random()*0.3).toFixed(2) },
    camFov: rnd([35, 50, 50, 65]), bloom: rnd([0, 0, 0.45, 0.8]), dof: Math.random() > 0.75, partMats: {}
  };
}

/* ---------------- procedural 3D character builder ---------------- */
function mat(color, cfg, opts = {}) {
  const f = cfg.finish;
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(opts.color || color),
    roughness: f === 'glossy' ? 0.22 : f === 'metallic' ? 0.32 : f === 'clay' ? 1 : 0.72,
    metalness: f === 'metallic' ? 0.9 : f === 'glossy' ? 0.15 : 0.04,
    flatShading: f === 'clay',
    emissive: new THREE.Color(opts.emissive || color), emissiveIntensity: f === 'neon' && !opts.noEmissive ? 0.5 : 0,
    transparent: !!opts.transparent, opacity: opts.opacity ?? 1
  });
  return m;
}
function mesh(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }

function makeSkinTexture(cfg) {
  const RES = cfg.quality === 'ultra' ? 1024 : 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = RES;
  const x = cv.getContext('2d'); const d = cfg.skinDetail ?? 0.6; x.scale(RES / 512, RES / 512);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512);
  if (cfg.skinTex === 'freckles') { x.fillStyle = 'rgba(146,64,14,0.85)'; let seed = 42; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260 * d; i++) { x.beginPath(); x.arc(r() * 512, r() * 512, 1 + r() * 3.2, 0, 7); x.fill(); } }
  if (cfg.skinTex === 'scales') { x.strokeStyle = `rgba(15,118,110,${0.35 + d * 0.5})`; x.lineWidth = 4; for (let ry = 0; ry < 16; ry++) for (let rx = 0; rx < 16; rx++) { x.beginPath(); x.arc(rx * 32 + (ry % 2 ? 16 : 0), ry * 32, 17, 0, Math.PI); x.stroke(); } }
  if (cfg.skinTex === 'stripes') { x.strokeStyle = `rgba(146,64,14,${0.3 + d * 0.45})`; x.lineWidth = 7 + d * 6; x.lineCap = 'round'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-10, 40 + i * 56); x.bezierCurveTo(170, 20 + i * 56, 340, 80 + i * 56, 522, 40 + i * 56); x.stroke(); } }
  if (cfg.skinTex === 'panels') { x.strokeStyle = `rgba(51,65,85,${0.4 + d * 0.5})`; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } x.fillStyle = 'rgba(71,85,105,.8)'; for (let ry = 0; ry < 4; ry++) for (let rx = 0; rx < 4; rx++) [[14,14],[114,14],[14,114],[114,114]].forEach(([ox,oy]) => { x.beginPath(); x.arc(rx*128+ox, ry*128+oy, 5, 0, 7); x.fill(); }); }
  if (cfg.skinTex === 'glitter') { const cols = ['#facc15','#ec4899','#22d3ee','#a78bfa']; let seed = 7; const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 220 * d; i++) { x.fillStyle = cols[i % 4]; const px = r()*512, py = r()*512, sz = 3 + r()*6; x.beginPath(); x.moveTo(px, py-sz); x.lineTo(px+sz*.3, py-sz*.3); x.lineTo(px+sz, py); x.lineTo(px+sz*.3, py+sz*.3); x.lineTo(px, py+sz); x.lineTo(px-sz*.3, py+sz*.3); x.lineTo(px-sz, py); x.lineTo(px-sz*.3, py-sz*.3); x.fill(); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeClothTexture(cfg) {
  const RES = cfg.quality === 'ultra' ? 1024 : 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = RES;
  const x = cv.getContext('2d'); x.scale(RES / 512, RES / 512);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512);
  if (cfg.pattern === 'stripes') { x.fillStyle = 'rgba(15,23,42,0.22)'; for (let i = 0; i < 512; i += 72) x.fillRect(0, i, 512, 34); }
  if (cfg.pattern === 'checker') { x.fillStyle = 'rgba(15,23,42,0.18)'; for (let ry = 0; ry < 8; ry++) for (let rx = 0; rx < 8; rx++) if ((rx + ry) % 2) x.fillRect(rx * 64, ry * 64, 64, 64); }
  if (cfg.pattern === 'camo') { const cols = ['rgba(74,222,128,.4)', 'rgba(101,67,33,.4)', 'rgba(34,197,94,.35)', 'rgba(15,23,42,.3)']; let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { x.fillStyle = cols[i % 4]; x.beginPath(); x.ellipse(r() * 512, r() * 512, 18 + r() * 46, 12 + r() * 30, r() * 3, 0, 7); x.fill(); } }
  if (cfg.pattern === 'stars') { x.fillStyle = 'rgba(255,255,255,.55)'; let seed = 5; const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const px = r() * 512, py = r() * 512, sz = 5 + r() * 9; x.beginPath(); x.moveTo(px, py - sz); x.lineTo(px + sz * .3, py - sz * .3); x.lineTo(px + sz, py); x.lineTo(px + sz * .3, py + sz * .3); x.lineTo(px, py + sz); x.lineTo(px - sz * .3, py + sz * .3); x.lineTo(px - sz, py); x.lineTo(px - sz * .3, py - sz * .3); x.fill(); } }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildCharacter(cfg) {
  const root = new THREE.Group(); root.name = cfg.name;
  const skin = cfg.species === 'robot' ? '#cbd5e1' : cfg.skin;
  const limbR = 0.13 * cfg.limb, shoulderW = 0.52 * cfg.shoulder;
  const outfitM = mat(cfg.outfitColor, cfg), skinM = mat(skin, cfg), hairM = mat(cfg.hairColor, cfg, { noEmissive: true });
  const skinTexC = cfg.skinTex && cfg.skinTex !== 'natural' ? makeSkinTexture(cfg) : null;
  if (skinTexC) { skinM.map = skinTexC; skinM.bumpMap = skinTexC; skinM.bumpScale = 0.6 * (cfg.skinDetail ?? 0.6); skinM.needsUpdate = true; }
  if (cfg.finish === 'matte') skinM.roughness = 0.52; // skin-like sheen under env light
  const bottomM = mat(cfg.bottomColor || '#334155', cfg);
  if (cfg.pattern && cfg.pattern !== 'solid') { const ct = makeClothTexture(cfg); outfitM.map = ct; outfitM.bumpMap = ct; outfitM.bumpScale = 0.25; outfitM.needsUpdate = true; }
  if (cfg.pattern && cfg.pattern !== 'solid') bottomM.map = outfitM.map;
  const darkM = mat('#1e293b', cfg, { noEmissive: true }), shoeM = mat(cfg.shoeColor, cfg);
  const parts = {};

  const hips = new THREE.Group(); hips.name = 'part:hips'; hips.position.y = 1.32; root.add(hips); parts.hips = hips;
  // legs (pivot at hip)
  [['L', -0.2], ['R', 0.2]].forEach(([side, x]) => {
    const leg = new THREE.Group(); leg.name = 'part:leg' + side; leg.position.set(x, 0, 0); hips.add(leg);
    const thighM = cfg.bottomStyle === 'pants' ? bottomM : cfg.bottomStyle === 'shorts' ? bottomM : skinM;
    const shinM = cfg.bottomStyle === 'pants' ? bottomM : skinM;
    leg.add(mesh(new THREE.CapsuleGeometry(limbR * 1.08, 0.3, 6, 14), thighM, 0, -0.3, 0));
    leg.add(mesh(new THREE.CapsuleGeometry(limbR, cfg.bottomStyle === 'pants' ? 0.62 : 0.55, 6, 14), shinM, 0, -0.88, 0));
    const shoe = mesh(new THREE.BoxGeometry(0.26, 0.13, 0.46), shoeM, 0, -1.24, 0.08); leg.add(shoe);
    if (cfg.shoeStyle === 'boots') leg.add(mesh(new THREE.CylinderGeometry(limbR * 1.32, limbR * 1.2, 0.55, 16), shoeM, 0, -0.92, 0));
    if (cfg.shoeStyle === 'heels') { const heel = mesh(new THREE.ConeGeometry(0.06, 0.24, 10), shoeM, 0, -1.36, -0.13); heel.rotation.x = Math.PI; leg.add(heel); }
    parts['leg' + side] = leg;
  });
  // pelvis + torso
  hips.add(mesh(new THREE.SphereGeometry(0.36, 24, 18), cfg.bottomStyle === 'none' ? skinM : cfg.bottomStyle === 'skirt' ? bottomM : bottomM, 0, 0.08, 0));
  if (cfg.bottomStyle === 'skirt') { const sk = new THREE.Group(); sk.name = 'part:skirt'; sk.position.y = 0.12; const cone = mesh(new THREE.CylinderGeometry(0.38, 0.78, 0.62, 24, 1, true), mat(cfg.bottomColor, cfg, { transparent: true, opacity: 0.96 }), 0, -0.3, 0); cone.material.side = THREE.DoubleSide; sk.add(cone); hips.add(sk); parts.skirt = sk; }
  if (cfg.belt) { const bg2 = new THREE.Group(); bg2.name = 'part:belt'; const belt = mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.14, 24), darkM, 0, 0.22, 0); bg2.add(belt); bg2.add(mesh(new THREE.BoxGeometry(0.2, 0.13, 0.06), mat('#facc15', cfg), 0, 0.22, 0.43)); hips.add(bg2); parts.belt = bg2; }
  const torso = new THREE.Group(); torso.name = 'part:torso'; torso.position.y = 0.18; hips.add(torso); parts.torso = torso;
  let torsoMesh;
  if (cfg.outfit === 'dress') { torsoMesh = mesh(new THREE.CylinderGeometry(0.34, 0.82, 1.25, 28), outfitM, 0, 0.55, 0); }
  else if (cfg.outfit === 'armor') { torsoMesh = mesh(new THREE.BoxGeometry(0.88 * cfg.shoulder, 1.15, 0.55), mat('#94a3b8', cfg), 0, 0.68, 0); }
  else { torsoMesh = mesh(new THREE.CylinderGeometry(0.44 * cfg.shoulder, 0.34 * cfg.shoulder, 1.12, 24), outfitM, 0, 0.66, 0); }
  torso.add(torsoMesh);
  torsoMesh.scale.set(cfg.belly || 1, cfg.chest || 1, cfg.belly || 1);
  if (cfg.collar === 'turtleneck') torso.add(mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.36, 20), outfitM, 0, 1.28, 0));
  if (cfg.collar === 'crew') { const col = mesh(new THREE.TorusGeometry(0.28, 0.065, 10, 22), outfitM, 0, 1.24, 0); col.rotation.x = Math.PI / 2; torso.add(col); }
  if (cfg.outfit === 'armor') {
    torso.add(mesh(new THREE.SphereGeometry(0.24, 18, 14), mat('#f59e0b', cfg), -0.55 * cfg.shoulder, 1.08, 0));
    torso.add(mesh(new THREE.SphereGeometry(0.24, 18, 14), mat('#f59e0b', cfg), 0.55 * cfg.shoulder, 1.08, 0));
    torso.add(mesh(new THREE.BoxGeometry(0.3, 0.34, 0.08), mat('#22d3ee', cfg), 0, 0.72, 0.3));
  }
  if (cfg.outfit === 'spacesuit') {
    torso.add(mesh(new THREE.BoxGeometry(0.55, 0.6, 0.3), mat('#e2e8f0', cfg), 0, 0.62, -0.42));
    const panel = mesh(new THREE.BoxGeometry(0.4, 0.3, 0.06), darkM, 0, 0.72, 0.4); torso.add(panel);
    [[-0.1, '#22d3ee'], [0.02, '#f472b6'], [0.14, '#facc15']].forEach(([x, c]) => torso.add(mesh(new THREE.SphereGeometry(0.035, 10, 10), mat(c, cfg), x, 0.76, 0.44)));
  }
  if (cfg.outfit === 'suit') {
    torso.add(mesh(new THREE.BoxGeometry(0.34, 0.62, 0.05), mat('#f8fafc', cfg), 0, 0.88, 0.38));
    torso.add(mesh(new THREE.BoxGeometry(0.13, 0.5, 0.06), mat('#dc2626', cfg), 0, 0.78, 0.42));
  }
  if (cfg.outfit === 'jersey' || cfg.outfit === 'hoodie') {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const cx = cv.getContext('2d'); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(128, 128, 104, 0, 7); cx.fill();
    cx.fillStyle = '#f59e0b'; cx.font = '900 120px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText(cfg.outfit === 'jersey' ? (cfg.name || 'L').slice(0, 2).toUpperCase() : '★', 128, 134);
    const tex = new THREE.CanvasTexture(cv);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.21, 24), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 }));
    logo.position.set(0, 0.72, 0.43); torso.add(logo);
  }
  if (cfg.cape) { const cp = new THREE.Group(); cp.name = 'part:cape'; cp.position.set(0, 1.18, -0.34); const cm = mat(cfg.capeColor || '#dc2626', cfg, { transparent: true, opacity: 0.97 }); cm.side = THREE.DoubleSide; const cloth = mesh(new THREE.BoxGeometry(0.9, 1.55, 0.05), cm, 0, -0.78, 0); cp.add(cloth); torso.add(cp); parts.cape = cp; }
  if (cfg.jacket) { const jg = new THREE.Group(); jg.name = 'part:jacket'; const jm = mat(cfg.jacketColor || '#111827', cfg); const jl = mesh(new THREE.BoxGeometry(0.3, 1.02, 0.1), jm, -0.3 * cfg.shoulder, 0.62, 0.36); jl.rotation.y = 0.18; jg.add(jl); const jr = mesh(new THREE.BoxGeometry(0.3, 1.02, 0.1), jm, 0.3 * cfg.shoulder, 0.62, 0.36); jr.rotation.y = -0.18; jg.add(jr); jg.add(mesh(new THREE.BoxGeometry(0.78 * cfg.shoulder, 0.9, 0.08), jm, 0, 0.72, -0.36)); torso.add(jg); parts.jacket = jg; }
  // arms (pivot at shoulder)
  [['L', -1], ['R', 1]].forEach(([side, dir]) => {
    const arm = new THREE.Group(); arm.name = 'part:arm' + side; arm.position.set(dir * shoulderW, 1.12, 0); torso.add(arm);
    const sleeve = cfg.sleeveStyle || 'long';
    arm.add(mesh(new THREE.CapsuleGeometry(limbR * 1.14, 0.32, 6, 14), sleeve === 'none' ? skinM : outfitM, 0, -0.28, 0));
    arm.add(mesh(new THREE.CapsuleGeometry(limbR * 1.02, 0.42, 6, 14), sleeve === 'long' ? outfitM : skinM, 0, -0.74, 0));
    if (sleeve === 'long') { const cuff = mesh(new THREE.TorusGeometry(limbR * 1.12, 0.045, 8, 18), shoeM, 0, -0.58, 0); cuff.rotation.x = Math.PI / 2; arm.add(cuff); }
    arm.add(mesh(new THREE.SphereGeometry(limbR * 1.25, 14, 12), cfg.gloves ? darkM : skinM, 0, -1.04, 0));
    parts['arm' + side] = arm;
  });
  // neck + head
  torso.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 14), skinM, 0, 1.32, 0));
  const head = new THREE.Group(); head.name = 'part:head'; head.position.y = 1.78; torso.add(head); parts.head = head;
  const hs = cfg.headScale;
  if (cfg.species === 'robot') {
    head.add(mesh(new THREE.BoxGeometry(0.98 * hs, 0.88 * hs, 0.9 * hs), mat('#e2e8f0', cfg), 0, 0, 0));
    head.add(mesh(new THREE.BoxGeometry(0.74 * hs, 0.5 * hs, 0.06), darkM, 0, 0.02, 0.47 * hs));
    [-0.18, 0.18].forEach(x => head.add(mesh(new THREE.SphereGeometry(0.075, 12, 12), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), x * hs, 0.08, 0.5 * hs)));
    const mouth = mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 20, Math.PI), mat('#22d3ee', cfg), 0, -0.08, 0.5 * hs); mouth.rotation.z = Math.PI; head.add(mouth);
  } else {
    head.add(mesh(new THREE.SphereGeometry(0.52 * hs, 32, 26), skinM, 0, 0, 0));
    [-0.18, 0.18].forEach(x => { const e = mesh(new THREE.SphereGeometry(0.062, 12, 12), mat(cfg.species === 'alien' ? '#0891b2' : '#111827', cfg, { noEmissive: true }), x * hs, 0.06, 0.48 * hs); head.add(e);
      head.add(mesh(new THREE.SphereGeometry(0.02, 8, 8), mat('#ffffff', cfg, { noEmissive: true }), x * hs + 0.02, 0.09, 0.53 * hs)); });
    head.add(mesh(new THREE.ConeGeometry(0.055, 0.16, 10), skinM, 0, -0.06, 0.52 * hs)).children;
    head.children[head.children.length - 1].rotation.x = Math.PI / 2;
    parts.cheeks = [];
    [-0.33, 0.33].forEach(x => { const ch = mesh(new THREE.SphereGeometry(0.09, 12, 10), mat('#fb7185', cfg, { noEmissive: true }), x * hs, -0.14, 0.4 * hs); const ck = cfg.cheek ?? 1; ch.scale.set(ck, 0.7 * ck, 0.4); head.add(ch); parts.cheeks.push(ch); });
    if (cfg.hood) { const hd = mesh(new THREE.SphereGeometry(0.6 * hs, 20, 14, 0, Math.PI * 2, 0, 1.7), outfitM, 0, 0.14 * hs, -0.14 * hs); hd.rotation.x = -0.5; head.add(hd); }
    const mouth = mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 20, Math.PI), mat('#7c2d12', cfg, { noEmissive: true }), 0, -0.18, 0.48 * hs); mouth.rotation.z = Math.PI; head.add(mouth);
  }
  // species ears / extras
  if (cfg.species === 'creature' || cfg.species === 'fox') {
    const earC = cfg.species === 'fox' ? '#fb923c' : cfg.skin;
    [-0.3, 0.3].forEach(x => { const e = mesh(new THREE.ConeGeometry(0.16 * hs, 0.42 * hs, 4), mat(earC, cfg), x * hs, 0.55 * hs, 0); e.rotation.z = x > 0 ? -0.25 : 0.25; head.add(e); });
    if (cfg.species === 'fox') { const tail = mesh(new THREE.ConeGeometry(0.3, 1.1, 14), mat('#fb923c', cfg), 0, 0.45, -0.55); tail.rotation.x = -0.7; hips.add(tail); }
  }
  if (cfg.species === 'alien') [-0.52, 0.52].forEach(x => { const e = mesh(new THREE.SphereGeometry(0.16, 14, 12), skinM, x * hs, -0.05, 0); e.scale.set(0.5, 1.3, 0.6); e.rotation.z = x > 0 ? -0.4 : 0.4; head.add(e); });
  // hair
  const hair = new THREE.Group(); head.add(hair);
  if (cfg.hairStyle === 'spiky') for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.8; const s = mesh(new THREE.ConeGeometry(0.13, 0.42, 6), hairM, Math.sin(a) * 0.3 * hs, 0.52 * hs, Math.cos(a * 0.6) * 0.12); s.rotation.z = -a * 0.55; hair.add(s); }
  if (cfg.hairStyle === 'mohawk') { for (let i = 0; i < 5; i++) { const s = mesh(new THREE.ConeGeometry(0.11, 0.4, 4), hairM, 0, 0.58 * hs, -0.24 + i * 0.12); hair.add(s); } }
  if (cfg.hairStyle === 'bun') { hair.add(mesh(new THREE.SphereGeometry(0.48 * hs, 24, 16, 0, Math.PI * 2, 0, 1.35), hairM, 0, 0.1 * hs, -0.04)); hair.add(mesh(new THREE.SphereGeometry(0.2 * hs, 16, 12), hairM, 0, 0.56 * hs, -0.12)); }
  if (cfg.hairStyle === 'bob') { const b = mesh(new THREE.SphereGeometry(0.56 * hs, 24, 18, 0, Math.PI * 2, 0, 2.1), hairM, 0, 0.06, -0.05); hair.add(b); }
  if (cfg.hairStyle === 'long') { hair.add(mesh(new THREE.SphereGeometry(0.55 * hs, 24, 16, 0, Math.PI * 2, 0, 1.5), hairM, 0, 0.08, -0.05)); hair.add(mesh(new THREE.BoxGeometry(0.8 * hs, 1.05 * hs, 0.24), hairM, 0, -0.45 * hs, -0.42 * hs)); }
  if (cfg.hairStyle === 'twin') { hair.add(mesh(new THREE.SphereGeometry(0.3 * hs, 18, 14), hairM, -0.52 * hs, 0.18, 0)); hair.add(mesh(new THREE.SphereGeometry(0.3 * hs, 18, 14), hairM, 0.52 * hs, 0.18, 0)); }
  if (cfg.hairStyle === 'caphair') hair.add(mesh(new THREE.SphereGeometry(0.54 * hs, 24, 14, 0, Math.PI * 2, 0, 1.15), hairM, 0, 0.1 * hs, 0));
  // accessories — mix & match layers (legacy slot + acc[] list)
  const metalCol = { gold: '#facc15', silver: '#e2e8f0', rose: '#fda4af' }[cfg.metal] || '#facc15';
  const metalM = mat(metalCol, cfg);
  function addAcc(kind) {
    if (kind === 'headphones') { const band = mesh(new THREE.TorusGeometry(0.56 * hs, 0.07, 10, 24, Math.PI), darkM, 0, 0.08, 0); head.add(band); [-0.55, 0.55].forEach(x => { const cup = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 18), darkM, x * hs, 0, 0); cup.rotation.z = Math.PI / 2; head.add(cup); const pad = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16), mat('#22d3ee', cfg), x * 1.15 * hs, 0, 0); pad.rotation.z = Math.PI / 2; head.add(pad); }); }
    if (kind === 'glasses' || kind === 'sunglasses') { const gm = kind === 'glasses' ? darkM : mat('#111827', cfg, { noEmissive: true }); [-0.18, 0.18].forEach(x => head.add(mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 20), gm, x * hs, 0.06, 0.52 * hs))); head.add(mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), gm, 0, 0.07, 0.52 * hs)); }
    if (kind === 'cap') { head.add(mesh(new THREE.SphereGeometry(0.55 * hs, 24, 14, 0, Math.PI * 2, 0, 1.3), outfitM, 0, 0.12 * hs, 0)); const brim = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 20), outfitM, 0, 0.36 * hs, 0.55 * hs); brim.scale.set(1, 1, 1.4); head.add(brim); }
    if (kind === 'crown') { const cr = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.22, 8), metalM, 0, 0.55 * hs, 0); head.add(cr); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; head.add(mesh(new THREE.ConeGeometry(0.07, 0.2, 4), metalM, Math.cos(a) * 0.32 * hs, 0.72 * hs, Math.sin(a) * 0.32 * hs)); } }
    if (kind === 'bow') { [-0.16, 0.16].forEach(x => { const b = mesh(new THREE.ConeGeometry(0.13, 0.3, 4), mat('#ec4899', cfg), x * hs, 0.52 * hs, 0.18); b.rotation.z = x > 0 ? -Math.PI / 2.3 : Math.PI / 2.3; head.add(b); }); head.add(mesh(new THREE.SphereGeometry(0.08, 12, 10), mat('#ec4899', cfg), 0, 0.52 * hs, 0.2)); }
    if (kind === 'antenna') { head.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), mat('#94a3b8', cfg, { noEmissive: true }), 0, 0.72 * hs, 0)); head.add(mesh(new THREE.SphereGeometry(0.1, 14, 12), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 1.0 * hs, 0)); }
    if (kind === 'earrings') [-0.54, 0.54].forEach(x => { const e = mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 18), metalM, x * hs, -0.24 * hs, 0); e.rotation.y = Math.PI / 2; head.add(e); head.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), metalM, x * hs, -0.34 * hs, 0)); });
    if (kind === 'necklace') { const n = mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 26), metalM, 0, 1.2, 0.08); n.rotation.x = 1.25; torso.add(n); torso.add(mesh(new THREE.OctahedronGeometry(0.09), mat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, 0.98, 0.4)); }
    if (kind === 'watch' && parts.armL) { const w = mesh(new THREE.CylinderGeometry(limbR * 1.3, limbR * 1.3, 0.1, 18), metalM, 0, -0.8, 0); parts.armL.add(w); const face = mesh(new THREE.CylinderGeometry(limbR * 0.85, limbR * 0.85, 0.04, 18), darkM, 0, -0.8, limbR * 1.05); face.rotation.x = Math.PI / 2; parts.armL.add(face); }
    if (kind === 'scarf') { const scarfM = mat(cfg.scarfColor || '#dc2626', cfg); const sg = new THREE.Group(); sg.position.set(0, 1.28, 0.02); const band = mesh(new THREE.TorusGeometry(0.3, 0.095, 12, 24), scarfM, 0, 0, 0); band.rotation.x = Math.PI / 2; sg.add(band); sg.add(mesh(new THREE.BoxGeometry(0.2, 0.55, 0.06), scarfM, 0.17, -0.32, 0.34)); torso.add(sg); parts.scarf = sg; }
    if (kind === 'bag') { const bg3 = new THREE.Group(); bg3.position.set(0.54, -0.02, 0.02); const bm = mat(cfg.bagColor || '#92400e', cfg); bg3.add(mesh(new THREE.BoxGeometry(0.36, 0.44, 0.2), bm, 0, 0, 0)); bg3.add(mesh(new THREE.BoxGeometry(0.38, 0.16, 0.22), darkM, 0, 0.2, 0)); bg3.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.04), metalM, 0, 0.06, 0.12)); hips.add(bg3); parts.bag = bg3; const strap = mesh(new THREE.BoxGeometry(0.07, 1.15, 0.03), bm, 0.05, 0.72, 0.44); strap.rotation.z = -0.55; torso.add(strap); }
  }
  const enabledAcc = [...new Set([cfg.accessory && cfg.accessory !== 'none' ? cfg.accessory : null, ...(cfg.acc || [])].filter(Boolean))];
  enabledAcc.forEach(addAcc);
  // prop in right hand
  const hand = new THREE.Group(); hand.position.set(0, -1.02, 0); parts.armR.add(hand);
  if (cfg.prop === 'mic') { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 10), darkM, 0, -0.1, 0.1)); g.add(mesh(new THREE.SphereGeometry(0.13, 16, 12), mat('#334155', cfg), 0, 0.16, 0.1)); hand.add(g); }
  if (cfg.prop === 'gamepad') { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.62, 0.3, 0.16), darkM, 0, 0, 0.12)); [[-0.16, '#22d3ee'], [0.16, '#f472b6'], [0.26, '#facc15']].forEach(([x, c], i) => g.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), mat(c, cfg), x, 0.05 - i * 0.05, 0.22)).children); hand.add(g); }
  if (cfg.prop === 'camera') { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(0.5, 0.34, 0.22), darkM, 0, 0, 0.14)); const lens = mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 18), mat('#0ea5e9', cfg), 0, 0, 0.32); lens.rotation.x = Math.PI / 2; g.add(lens); hand.add(g); }
  if (cfg.prop === 'sword') { const g = new THREE.Group(); const blade = mesh(new THREE.ConeGeometry(0.09, 0.95, 4), mat('#e2e8f0', cfg), 0, 0.45, 0.15); blade.rotation.x = 0.5; g.add(blade); g.add(mesh(new THREE.BoxGeometry(0.42, 0.07, 0.1), mat('#f59e0b', cfg), 0, -0.02, 0.15)); g.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.28, 10), mat('#7c2d12', cfg, { noEmissive: true }), 0, -0.18, 0.15)); hand.add(g); }
  if (cfg.prop === 'star') hand.add(mesh(new THREE.OctahedronGeometry(0.22), mat('#facc15', cfg, { emissive: '#facc15' }), 0, 0.18, 0.12));
  if (cfg.prop === 'skateboard') { const b = mesh(new THREE.BoxGeometry(1.15, 0.07, 0.36), mat('#f97316', cfg), 0.1, -1.18, 0.3); parts.armR.parent.add(b); /* attached near feet via torso group coords */ b.position.set(0.3, -1.40, 0.2); [-0.35, 0.35].forEach(x => { const w = mesh(new THREE.SphereGeometry(0.09, 12, 10), darkM, 0.3 + x, -1.41, 0.2); parts.armR.parent.add(w); }); }
  root.scale.setScalar(cfg.height);
  // pro-editor node identities (outliner / gizmo / raycast selection)
  const nodeMap = { root, head: parts.head, torso: parts.torso, hips: parts.hips, armL: parts.armL, armR: parts.armR, legL: parts.legL, legR: parts.legR, jacket: parts.jacket, cape: parts.cape, skirt: parts.skirt, belt: parts.belt, scarf: parts.scarf, bag: parts.bag };
  Object.entries(nodeMap).forEach(([id, obj]) => { if (obj) obj.userData.nodeId = id; });
  return { group: root, parts, nodeMap };
}

function applyPose(parts, cfg, t) {
  const { armL, armR, legL, legR, head, torso, hips } = parts;
  if (!armL) return;
  armL.rotation.set(0, 0, 0.22); armR.rotation.set(0, 0, -0.22); legL.rotation.set(0, 0, 0.07); legR.rotation.set(0, 0, -0.07);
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
    case 'spin': /* handled by turntable via pose flag */ armL.rotation.z = 1.4; armR.rotation.z = -1.4; hips.position.y = 1.34 + Math.abs(Math.sin(t * 4)) * 0.06; break;
    default: hips.position.y = 1.32 + Math.sin(t * 2.2) * 0.035; armL.rotation.x = Math.sin(t * 2.2) * 0.08; armR.rotation.x = -Math.sin(t * 2.2) * 0.08;
  }
  const rig = cfg.rig || {};
  head.rotation.z += rig.headTilt || 0; head.rotation.y += rig.headTurn || 0;
  armL.rotation.z += rig.armL || 0; armR.rotation.z += rig.armR || 0;
  legL.rotation.z += rig.legSpread || 0; legR.rotation.z -= rig.legSpread || 0;
  torso.rotation.x += rig.spineBend || 0; torso.rotation.z += (rig.spineBend || 0) * 0.4;
  hips.position.y -= (rig.crouch || 0) * 0.45;
  const wind = cfg.clothWind ?? 1;
  if (parts.cape) { parts.cape.rotation.x = 0.14 * wind + Math.sin(t * 2.7) * 0.1 * wind + Math.abs(Math.sin(t * 5.2)) * 0.08 * wind; parts.cape.rotation.z = Math.sin(t * 2.2) * 0.05 * wind; }
  if (parts.skirt) { parts.skirt.rotation.x = Math.sin(t * 3.1) * 0.06 * wind; parts.skirt.rotation.z = Math.sin(t * 2.4) * 0.07 * wind; }
  if (parts.scarf) parts.scarf.rotation.x = Math.sin(t * 2.9) * 0.1 * wind;
  if (parts.bag) parts.bag.rotation.x = Math.sin(t * 2.3) * 0.07 * wind;
}

/* ---------------- Studio component ---------------- */
export default function Character3DStudio({ say, onSendToStage }) {
  const mountRef = useRef(null), apiRef = useRef({});
  const [cfg, setCfg] = useState(() => { try { return { ...CHAR3D_DEFAULT, ...(JSON.parse(localStorage.getItem('lively_char3d') || '{}')) }; } catch { return CHAR3D_DEFAULT; } });
  const [cast, setCast] = useState(() => { try { return JSON.parse(localStorage.getItem('lively_cast3d') || '[]'); } catch { return []; } });
  const [turntable, setTurntable] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showGround, setShowGround] = useState(true);
  const [viewLabel, setViewLabel] = useState('¾ View');
  const [touchLabel, setTouchLabel] = useState('👆 Tap the character — head, torso, arms & legs all react!');
  const [selNode, setSelNode] = useState('root');
  const [gizmoMode, setGizmoMode] = useState('translate');
  const [gizmoSpace, setGizmoSpace] = useState('world');
  const [gizmoOn, setGizmoOn] = useState(true);
  const [keys, setKeys] = useState([]);
  const [tlTime, setTlTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const TL_DUR = 8;
  const stateRef = useRef({ cfg, turntable, wireframe, showGround });
  stateRef.current = { cfg, turntable, wireframe, showGround, selNode, gizmoMode, gizmoSpace, gizmoOn, keys, tlTime, playing };
  useEffect(() => localStorage.setItem('lively_char3d', JSON.stringify(cfg)), [cfg]);
  const set = p => setCfg(c => ({ ...c, ...p }));

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex; if ('environmentIntensity' in scene) scene.environmentIntensity = 0.55;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab';

    const orbit = { theta: 0.65, phi: 1.12, radius: 7.4, target: new THREE.Vector3(0, 1.75, 0) };
    const lightGroup = new THREE.Group(); scene.add(lightGroup);
    const ground = new THREE.Group(); scene.add(ground);
    const groundDisc = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshStandardMaterial({ color: 0x23234d, roughness: 0.95 }));
    groundDisc.rotation.x = -Math.PI / 2; groundDisc.receiveShadow = true; ground.add(groundDisc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.015, 8, 80), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; ground.add(ring);
    let char = null, parts = null, nodeMap = {};
    const nodeXforms = {}, baseXforms = {};
    let tc = null, composer = null, bloomPass = null, bokehPass = null, userRootRotY = 0;

    function applyLights(kind) {
      while (lightGroup.children.length) { const c = lightGroup.children.pop(); lightGroup.remove(c); }
      const add = (l) => lightGroup.add(l);
      if (kind === 'studio') { add(new THREE.AmbientLight(0xffffff, 0.55)); const k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(4, 7, 5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); add(k); const f = new THREE.DirectionalLight(0xbfdbfe, 0.7); f.position.set(-5, 3, 2); add(f); const r = new THREE.DirectionalLight(0xc4b5fd, 0.9); r.position.set(0, 4, -6); add(r); }
      if (kind === 'neon') { add(new THREE.AmbientLight(0x334155, 0.7)); const p = new THREE.PointLight(0xec4899, 60, 30); p.position.set(-5, 3, 3); add(p); const c = new THREE.PointLight(0x22d3ee, 60, 30); c.position.set(5, 2.5, 3); add(c); const t = new THREE.PointLight(0xa78bfa, 40, 30); t.position.set(0, 5, -4); add(t); }
      if (kind === 'sunset') { add(new THREE.AmbientLight(0xffedd5, 0.5)); const s = new THREE.DirectionalLight(0xfb923c, 2.6); s.position.set(-6, 3.5, 3); s.castShadow = true; add(s); const f = new THREE.DirectionalLight(0xf9a8d4, 0.8); f.position.set(5, 2, -3); add(f); }
      if (kind === 'noir') { add(new THREE.AmbientLight(0xffffff, 0.12)); const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(3, 7, 2); k.castShadow = true; add(k); }
    }
    function applyQuality(q) {
      const pr = q === 'ultra' ? Math.min(window.devicePixelRatio || 1, 2.5) : q === 'draft' ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pr);
      const ss = q === 'ultra' ? 2048 : q === 'draft' ? 512 : 1024;
      lightGroup.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.shadow.mapSize.set(ss, ss); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } } });
      resize();
    }
    function rebuild(c) {
      if (char) { scene.remove(char); char.traverse(o => { o.geometry?.dispose?.(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.map?.dispose?.(); m.dispose?.(); }); }); }
      const built = buildCharacter(c); char = built.group; parts = built.parts; nodeMap = built.nodeMap || {}; scene.add(char);
      Object.entries(nodeMap).forEach(([id, o]) => { if (o && o.position) baseXforms[id] = { p: o.position.toArray(), r: o.rotation.toArray(), s: o.scale.toArray() }; });
      applyStoredXforms(); applyPartMats(c);
      char.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.wireframe = stateRef.current.wireframe); });
    }
    function setCam() {
      const sp = Math.sin(orbit.phi), x = orbit.radius * sp * Math.sin(orbit.theta), y = orbit.radius * Math.cos(orbit.phi), z = orbit.radius * sp * Math.cos(orbit.theta);
      camera.position.set(orbit.target.x + x, orbit.target.y + y, orbit.target.z + z); camera.lookAt(orbit.target);
    }
    function resize() { const w = mount.clientWidth || 600, h = mount.clientHeight || 500; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (composer) composer.setSize(w, h); }
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();

    // orbit controls (custom, pointer + pinch + wheel)
    const pointers = new Map(); let dragging = false, lx = 0, ly = 0, pinchD = 0;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', e => { if (tc && tc.dragging) return; pointers.set(e.pointerId, [e.clientX, e.clientY]); dragging = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
    el.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinchD) orbit.radius = THREE.MathUtils.clamp(orbit.radius * (pinchD / d), 3.2, 14); pinchD = d; return; }
      if (!dragging) return;
      orbit.theta -= (e.clientX - lx) * 0.008; orbit.phi = THREE.MathUtils.clamp(orbit.phi - (e.clientY - ly) * 0.006, 0.15, Math.PI - 0.25);
      lx = e.clientX; ly = e.clientY;
    });
    const up = e => { pointers.delete(e.pointerId); pinchD = 0; if (!pointers.size) { dragging = false; el.style.cursor = 'grab'; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); orbit.radius = THREE.MathUtils.clamp(orbit.radius + e.deltaY * 0.01, 3.2, 14); }, { passive: false });

    /* ===== TOUCH INTERACTION: particles, emoji bursts, reactions, raycast taps ===== */
    const raycaster = new THREE.Raycaster();
    const bursts = [], sprites = [];
    let reaction = null, popStart = 0, lastStyleKey = '';
    const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const emojiCache = new Map();
    const spawnBurst = (point, colorHex) => {
      const N = 90, pos = new Float32Array(N * 3), vel = [];
      for (let i = 0; i < N; i++) { pos.set([point.x, point.y, point.z], i * 3);
        const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 0.8 + Math.random() * 2.2;
        vel.push([Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp + 1.2, Math.sin(ph) * Math.sin(th) * sp]); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ size: 0.16, map: softTex, color: new THREE.Color(colorHex), transparent: true, depthWrite: false });
      const pts = new THREE.Points(geo, m); scene.add(pts);
      bursts.push({ pts, vel, start: performance.now(), life: 950 });
    };
    const spawnEmoji = (point, emoji) => {
      if (!emojiCache.has(emoji)) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.font = '190px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 128, 140); emojiCache.set(emoji, new THREE.CanvasTexture(c)); }
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiCache.get(emoji), transparent: true, depthWrite: false }));
      sp.position.copy(point); sp.scale.set(0.9, 0.9, 1); scene.add(sp);
      sprites.push({ sp, start: performance.now(), life: 1100 });
    };
    const REACT = {
      poke:  { emoji: '💖', color: '#ec4899', dur: 750,  msg: '💖 Poke! Head squash + heart burst' },
      tickle:{ emoji: '😆', color: '#facc15', dur: 1200, msg: '😆 Tickle! Giggle wiggle' },
      hug:   { emoji: '🫶', color: '#fb7185', dur: 1300, msg: '🫶 Hug! Arms wrap in' },
      hop:   { emoji: '⭐', color: '#22d3ee', dur: 800,  msg: '⭐ Boing! Little hop' },
      wave:  { emoji: '👋', color: '#a78bfa', dur: 1500, msg: '👋 Wave back!' },
      spin:  { emoji: '✨', color: '#34d399', dur: 900,  msg: '✨ Spin! 360° twirl' },
      tear:  { emoji: '✂️', color: '#f8fafc', dur: 900,  msg: '💥 RIP! Torn!' },
    };
    /* ===== SPRING PHYSICS: jiggle / bounce secondary motion ===== */
    const PHYS = { natural: { k: 95, d: 11, jig: 1 }, cartoon: { k: 72, d: 7, jig: 1.5 }, firm: { k: 170, d: 24, jig: 0.35 }, jelly: { k: 52, d: 4.2, jig: 2.1 } };
    const springs = { squash: { x: 0, v: 0 }, headLag: { x: 0, v: 0 }, chest: { x: 0, v: 0 }, capeLag: { x: 0, v: 0 }, skirtLag: { x: 0, v: 0 } };
    function springStep(sp, target, k, damp, dt) { sp.v += ((target - sp.x) * k - sp.v * damp) * dt; sp.x += sp.v * dt; sp.x = THREE.MathUtils.clamp(sp.x, -2.2, 2.2); sp.v = THREE.MathUtils.clamp(sp.v, -24, 24); }
    function jiggleImpulse(amount) { const b = stateRef.current.cfg.bounce ?? 1; springs.squash.v += amount * 5.5 * b; springs.chest.v += amount * 4.5 * b; springs.headLag.v += amount * 2.4 * b; springs.capeLag.v += amount * 2.0; springs.skirtLag.v += amount * 2.0; }
    const falling = [];
    function tearGarment(targetPart, point) {
      if (!char || !parts) return false;
      const cfgNow = stateRef.current.cfg;
      const map = { cape: parts.cape, jacket: parts.jacket, skirt: parts.skirt, belt: parts.belt };
      const colors = { cape: cfgNow.capeColor, jacket: cfgNow.jacketColor, skirt: cfgNow.bottomColor, belt: '#facc15' };
      const key = (targetPart && map[targetPart]) ? targetPart : (parts.cape ? 'cape' : parts.jacket ? 'jacket' : parts.skirt ? 'skirt' : parts.belt ? 'belt' : null);
      if (!key) { setTouchLabel('✂️ Nothing to tear — enable a cape, jacket, skirt or belt first!'); return false; }
      const g = map[key]; const wp = point ? point.clone() : new THREE.Vector3(0, 2 * (cfgNow.height || 1), 0);
      scene.attach(g);
      falling.push({ g, vy: 0.4, avx: (Math.random() - 0.5) * 7, avz: (Math.random() - 0.5) * 7, settled: false });
      // cloth shards
      for (let i = 0; i < 5; i++) {
        const shard = new THREE.Mesh(new THREE.PlaneGeometry(0.16 + Math.random() * 0.22, 0.12 + Math.random() * 0.2), new THREE.MeshStandardMaterial({ color: new THREE.Color(colors[key] || '#dc2626'), side: THREE.DoubleSide, roughness: 0.9 }));
        shard.position.copy(wp).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, Math.random() * 0.3, (Math.random() - 0.5) * 0.5));
        shard.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); shard.castShadow = true; scene.add(shard);
        falling.push({ g: shard, vy: 0.6 + Math.random(), avx: (Math.random() - 0.5) * 12, avz: (Math.random() - 0.5) * 12, settled: false });
      }
      if (key === 'cape') parts.cape = null; if (key === 'jacket') parts.jacket = null; if (key === 'skirt') parts.skirt = null; if (key === 'belt') parts.belt = null;
      spawnBurst(wp, colors[key] || '#f8fafc'); spawnEmoji(wp.clone().add(new THREE.Vector3(0, 0.5, 0)), '✂️');
      jiggleImpulse(1.25);
      setTouchLabel(`💥 RIP! The ${key} tore off! Pick a new colour/outfit to restore it.`);
      return true;
    }
    function updateFalling(dt) {
      for (const f of falling) {
        if (f.settled) continue;
        f.vy += 7.5 * dt; f.g.position.y -= f.vy * dt; f.g.rotation.x += f.avx * dt; f.g.rotation.z += f.avz * dt;
        if (f.g.position.y < 0.09) { f.g.position.y = 0.09; f.settled = true; }
      }
    }
    function applyPhysics(now, dt) {
      if (!parts) return;
      const cfgNow = stateRef.current.cfg;
      const P = PHYS[cfgNow.physics] || PHYS.natural;
      const jig = (cfgNow.jiggle ?? 1) * P.jig, bnc = cfgNow.bounce ?? 1;
      const t = now / 1000;
      const energy = ['dance', 'run', 'jump'].includes(cfgNow.pose) ? 1 : cfgNow.pose === 'wave' ? 0.35 : 0.14;
      springs.squash.v += Math.cos(t * 7.5) * dt * 2.6 * energy * bnc * (0.5 + jig * 0.4);
      springs.chest.v += Math.sin(t * 9.2) * dt * 2.0 * energy * bnc * jig;
      const wind = cfgNow.clothWind ?? 1;
      for (let i = 0; i < 2; i++) {
        springStep(springs.squash, 0, P.k, P.d, dt / 2);
        springStep(springs.chest, Math.sin(t * 9.2) * 0.35 * energy, P.k * 1.25, P.d * 0.9, dt / 2);
        springStep(springs.headLag, -Math.sin(t * 2.2) * 0.4 * energy, P.k * 0.7, P.d * 0.8, dt / 2);
        springStep(springs.capeLag, Math.sin(t * 2.7) * 0.5 * wind, P.k * 0.55, P.d * 0.7, dt / 2);
        springStep(springs.skirtLag, Math.sin(t * 3.1) * 0.4 * wind, P.k * 0.6, P.d * 0.75, dt / 2);
      }
      const sq = springs.squash.x * 0.055 * jig, ch = springs.chest.x * 0.05 * jig;
      if (parts.torso) parts.torso.scale.set(1 + sq + ch, 1 - sq * 0.85, 1 + sq + ch);
      if (parts.head) { parts.head.rotation.z += springs.headLag.x * 0.16 * jig; parts.head.position.y = 1.78 + springs.squash.x * 0.045 * jig * bnc; }
      if (parts.cheeks) parts.cheeks.forEach(c => { const b = (cfgNow.cheek ?? 1) * (1 + springs.chest.x * 0.12 * jig); c.scale.set(b, 0.7 * b, 0.4); });
      if (parts.cape) parts.cape.rotation.x += springs.capeLag.x * 0.22;
      if (parts.skirt) parts.skirt.rotation.z += springs.skirtLag.x * 0.18;
      if (parts.armL && parts.armR) { parts.armL.rotation.x += springs.squash.x * 0.05 * jig; parts.armR.rotation.x -= springs.squash.x * 0.05 * jig; }
    }
    function triggerReaction(kind, point) {
      if (!char || !REACT[kind]) return;
      const p = point || new THREE.Vector3(0, 2.15 * (stateRef.current.cfg.height || 1), 0.75);
      if (kind === 'tear') { tearGarment(null, point); return; }
      reaction = { kind, start: performance.now() };
      jiggleImpulse({ poke: 1, tickle: 1.5, hug: 0.7, hop: 1.7, wave: 0.4, spin: 0.9 }[kind] || 1);
      spawnBurst(p, REACT[kind].color); spawnEmoji(p.clone().add(new THREE.Vector3(0, 0.55, 0)), REACT[kind].emoji);
      setTouchLabel(REACT[kind].msg);
    }
    function partAt(e) {
      const r = mount.getBoundingClientRect();
      const nd = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(nd, camera);
      if (!char) return null;
      const hits = raycaster.intersectObject(char, true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o && !(o.name && o.name.startsWith('part:'))) o = o.parent;
      return { part: o ? o.name.slice(5) : 'torso', point: hits[0].point };
    }
    const PART_KIND = { head: 'poke', torso: 'tickle', hips: 'tickle', armL: 'wave', armR: 'wave', legL: 'hop', legR: 'hop', prop: 'spin' };
    let downInfo = null, lastHoverT = 0, lastHoverPart = '';
    el.addEventListener('pointerdown', e => { downInfo = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    el.addEventListener('pointerup', e => {
      if (!downInfo) return;
      const moved = Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y), dt = performance.now() - downInfo.t; downInfo = null;
      if (moved < 8 && dt < 400) { const hit = partAt(e); if (hit) { if (stateRef.current.cfg.tearMode) tearGarment(hit.part, hit.point); else triggerReaction(PART_KIND[hit.part] || 'poke', hit.point); } }
    });
    el.addEventListener('pointermove', e => {
      if (e.buttons || performance.now() - lastHoverT < 90) return; lastHoverT = performance.now();
      const hit = partAt(e);
      el.style.cursor = hit ? 'pointer' : 'grab';
      const part = hit ? hit.part : '';
      if (part !== lastHoverPart) { lastHoverPart = part; if (hit) setTouchLabel(`👆 You're touching the ${part} — tap for a reaction!`); }
    });
    function updateFx(now) {
      for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i], age = (now - b.start) / 1000;
        if (age * 1000 > b.life) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); bursts.splice(i, 1); continue; }
        const pos = b.pts.geometry.attributes.position;
        for (let j = 0; j < b.vel.length; j++) { b.vel[j][1] -= 3.2 * 0.016; pos.setXYZ(j, pos.getX(j) + b.vel[j][0] * 0.016, pos.getY(j) + b.vel[j][1] * 0.016, pos.getZ(j) + b.vel[j][2] * 0.016); }
        pos.needsUpdate = true; b.pts.material.opacity = 1 - age * 1000 / b.life; }
      for (let i = sprites.length - 1; i >= 0; i--) { const s = sprites[i], k = (now - s.start) / s.life;
        if (k >= 1) { scene.remove(s.sp); s.sp.material.dispose(); sprites.splice(i, 1); continue; }
        s.sp.position.y += 0.012; const sc = 0.9 + Math.sin(k * Math.PI) * 0.5; s.sp.scale.set(sc, sc, 1); s.sp.material.opacity = 1 - k * k; }
    }
    function applyReaction(now) {
      if (!char || !parts) return;
      // outfit-change pop + spin
      let rotY = 0;
      const styleKey = `${stateRef.current.cfg.outfit}|${stateRef.current.cfg.bottomStyle}|${stateRef.current.cfg.skinTex}|${stateRef.current.cfg.finish}`;
      if (lastStyleKey && styleKey !== lastStyleKey) popStart = now;
      lastStyleKey = styleKey;
      const pk = popStart ? (now - popStart) / 600 : 2;
      if (pk < 1) { const e = 1 - Math.pow(1 - pk, 3); rotY += e * Math.PI * 2; const sq = Math.sin(pk * Math.PI) * 0.1; char.scale.set(stateRef.current.cfg.height * (1 + sq), stateRef.current.cfg.height * (1 - sq), stateRef.current.cfg.height * (1 + sq)); }
      else char.scale.setScalar(stateRef.current.cfg.height);
      if (reaction) {
        const R = REACT[reaction.kind], el2 = now - reaction.start, k = el2 / R.dur;
        if (k >= 1) { reaction = null; if (parts.head) parts.head.scale.set(1, 1, 1); if (parts.cheeks) parts.cheeks.forEach(c => { const base = stateRef.current.cfg.cheek ?? 1; c.scale.set(base, 0.7 * base, 0.4); }); }
        else {
          const env = Math.sin(Math.PI * Math.min(1, k));
          if (reaction.kind === 'poke' && parts.head) { parts.head.scale.set(1 + env * 0.16, 1 - env * 0.22, 1 + env * 0.16); if (parts.cheeks) parts.cheeks.forEach(c => { const b = (stateRef.current.cfg.cheek ?? 1) * (1 + env * 0.9); c.scale.set(b, 0.7 * b, 0.4); }); }
          if (reaction.kind === 'tickle') { parts.torso.rotation.z = Math.sin(el2 * 0.045) * 0.09 * (1 - k); parts.hips.position.y += Math.abs(Math.sin(el2 * 0.03)) * 0.07 * (1 - k); }
          if (reaction.kind === 'hug') { parts.armL.rotation.z += env * 1.75; parts.armR.rotation.z -= env * 1.75; parts.head.rotation.z += env * 0.16; }
          if (reaction.kind === 'hop') parts.hips.position.y += Math.sin(Math.PI * k) * 0.5;
          if (reaction.kind === 'wave') parts.armR.rotation.z = -2.5 + Math.sin(el2 * 0.012) * 0.55;
          if (reaction.kind === 'spin') rotY += (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
        }
      }
      char.rotation.y = rotY + userRootRotY;
    }

    function captureAt(mult) {
      const w = mount.clientWidth || 800, h = mount.clientHeight || 600;
      const pr = renderer.getPixelRatio();
      renderer.setPixelRatio(pr * mult); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); setCam(); renderer.render(scene, camera);
      const tc = document.createElement('canvas'); tc.width = renderer.domElement.width; tc.height = renderer.domElement.height;
      tc.getContext('2d').drawImage(renderer.domElement, 0, 0);
      renderer.setPixelRatio(pr); resize();
      return tc;
    }
    apiRef.current = {
      setView(theta, phi, label) { orbit.theta = theta; orbit.phi = phi; setViewLabel(label); },
      triggerReaction(kind) { triggerReaction(kind); },
      selectNode(id) { setSelNode(id); },
      resetNode(id) { const o = nodeObj(id); const b = baseXforms[id]; if (o && b) { o.position.fromArray(b.p); if (o !== char) o.rotation.fromArray(b.r); else userRootRotY = b.r[1] || 0; o.scale.fromArray(b.s); } delete nodeXforms[id]; },
      resetAllNodes() { Object.keys(nodeXforms).forEach(id => apiRef.current.resetNode(id)); },
      addKeyframe(t) {
        const snap = { t: +t.toFixed(2), rig: { ...(stateRef.current.cfg.rig || {}) }, root: char ? { p: char.position.toArray(), ry: userRootRotY } : { p: [0, 0, 0], ry: 0 } };
        setKeys(prev => [...prev.filter(k => Math.abs(k.t - t) > 0.01), snap].sort((a, b) => a.t - b.t));
      },
      capturePNG() {
        const q = stateRef.current.cfg.quality;
        return captureAt(q === 'ultra' ? 2.5 : q === 'draft' ? 1 : 1.6).toDataURL('image/png');
      },
      captureWebP() {
        const q = stateRef.current.cfg.quality;
        const c = captureAt(q === 'ultra' ? 2.5 : q === 'draft' ? 1 : 1.6);
        return new Promise(r => c.toBlob(r, 'image/webp', 0.92));
      },
      captureTurnaround() {
        const q = stateRef.current.cfg.quality;
        const TILE = q === 'ultra' ? 900 : q === 'draft' ? 500 : 700;
        const saved = orbit.theta; const tiles = [];
        [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach(a => { orbit.theta = a; orbit.phi = 1.18; setCam(); renderer.render(scene, camera); const tc = document.createElement('canvas'); tc.width = tc.height = TILE; const gx = tc.getContext('2d'); gx.fillStyle = '#' + new THREE.Color(stateRef.current.cfg.backdrop).getHexString(); gx.fillRect(0,0,TILE,TILE); gx.drawImage(renderer.domElement, 0, 0, TILE, TILE); tiles.push(tc); });
        orbit.theta = saved;
        const out = document.createElement('canvas'); out.width = TILE * 4; out.height = TILE; const cx = out.getContext('2d');
        tiles.forEach((t, i) => { cx.drawImage(t, i * TILE, 0); cx.fillStyle = 'rgba(255,255,255,.95)'; cx.font = `700 ${Math.round(TILE * 0.055)}px Arial`; cx.textAlign = 'center'; cx.fillText(['FRONT', 'SIDE →', '← BACK', 'SIDE'][i], i * TILE + TILE / 2, TILE - TILE * 0.05); });
        return out.toDataURL('image/png');
      },
      exportOBJ() { return new OBJExporter().parse(char); },
      async exportGLB() {
        const ex = new GLTFExporter();
        return new Promise((res, rej) => ex.parse(char, r => res(r), e => rej(e), { binary: true }));
      }
    };

    /* ===== PRO EDITOR: transform gizmo, selection, post FX, keyframes ===== */
    function nodeObj(id) { if (!id || id === 'root') return char; if (id === 'lighting') return lightGroup; return (nodeMap && nodeMap[id]) || char; }
    function applyStoredXforms() {
      Object.entries(nodeXforms).forEach(([id, x]) => { const o = nodeObj(id); if (!o) return; o.position.fromArray(x.p); if (o !== char) o.rotation.fromArray(x.r); else userRootRotY = x.r[1] || 0; o.scale.fromArray(x.s); });
    }
    function applyPartMats(c) {
      const pm = c.partMats || {};
      Object.entries(pm).forEach(([id, ov]) => {
        const obj = nodeObj(id); if (!obj || id === 'lighting' || id === 'root') return;
        obj.traverse(o => {
          if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
          const m = o.material.clone(); const fin = ov.finish || 'matte';
          if (fin === 'glossy') { m.roughness = 0.22; m.metalness = 0.05; }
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
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(800, 600), 0, 0.55, 0.82);
      composer.addPass(bloomPass);
      bokehPass = new BokehPass(scene, camera, { focus: 6.0, aperture: 0.0009, maxblur: 0.008 });
      bokehPass.enabled = false;
      composer.addPass(bokehPass);
    } catch (e) { composer = null; }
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
    const selBox = new THREE.Box3Helper(new THREE.Box3(), 0xbfa05f); selBox.visible = false; scene.add(selBox);
    // click-to-select node (small movements only, so orbiting still works)
    let downX = 0, downY = 0;
    el.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
    el.addEventListener('pointerup', e => {
      if (tc && tc.dragging) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6 || !char) return;
      const rect = el.getBoundingClientRect();
      const nd = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(nd, camera);
      const hit = raycaster.intersectObject(char, true)[0];
      if (!hit) return;
      let o = hit.object;
      while (o && !o.userData.nodeId) o = o.parent;
      if (o && o.userData.nodeId) setSelNode(o.userData.nodeId);
    });
    // keyboard: W/E/R gizmo modes, X toggle gizmo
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

    rebuild(stateRef.current.cfg); applyLights(stateRef.current.cfg.light); applyQuality(stateRef.current.cfg.quality);
    scene.background = new THREE.Color(stateRef.current.cfg.backdrop);
    scene.fog = new THREE.Fog(new THREE.Color(stateRef.current.cfg.backdrop), 12, 26);

    let raf, last = performance.now(), lastCfg = '';
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const st = stateRef.current;
      const cfgKey = JSON.stringify(st.cfg) + '|' + st.wireframe + '|' + st.showGround;
      if (cfgKey !== lastCfg) {
        lastCfg = cfgKey;
        const core = { ...st.cfg }; delete core.light; delete core.backdrop;
        rebuild(st.cfg); applyLights(st.cfg.light); applyQuality(st.cfg.quality); scene.environment = st.cfg.envMap ? envTex : null;
        scene.background = new THREE.Color(st.cfg.backdrop); if (scene.fog) scene.fog.color = new THREE.Color(st.cfg.backdrop);
        ground.visible = st.showGround;
      }
      if ((st.turntable || st.cfg.pose === 'spin') && !dragging && !tc?.dragging) orbit.theta += dt * (st.cfg.pose === 'spin' ? 1.6 : 0.55);
      if (st.playing) { let nt = st.tlTime + dt; if (nt > 8) nt = 0; stateRef.current.tlTime = nt; if (!loop._lt || Math.abs(nt - loop._lt) > 0.03) { loop._lt = nt; setTlTime(nt); } }
      if (parts) {
        const ki = keysAt(st.tlTime);
        if (ki && char) { applyPose(parts, { ...st.cfg, rig: ki.rig }, now / 1000); char.position.set(ki.root.p[0], ki.root.p[1], ki.root.p[2]); userRootRotY = ki.root.ry || 0; }
        else applyPose(parts, st.cfg, now / 1000);
      }
      applyReaction(now); updateFx(now); applyPhysics(now, dt); updateFalling(dt);
      if (tc) {
        const gk = st.selNode + '|' + st.gizmoMode + '|' + st.gizmoSpace + '|' + st.gizmoOn;
        if (gk !== loop._gk) { loop._gk = gk; tc.setMode(st.gizmoMode); tc.setSpace(st.gizmoSpace); tc.visible = !!st.gizmoOn; tc.enabled = !!st.gizmoOn; const o = nodeObj(st.selNode); if (st.gizmoOn && o) tc.attach(o); else { try { tc.detach(); } catch (e) {} } }
      }
      if (char && st.selNode) { const so = nodeObj(st.selNode); if (so) { selBox.visible = true; selBox.box.setFromObject(so); } else selBox.visible = false; }
      setCam();
      const fov = st.cfg.camFov || 50; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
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
  const doPNG = () => { dl(apiRef.current.capturePNG(), `${cfg.name}-360.png`); say('3D snapshot exported 📸'); };
  const doTurnaround = () => { dl(apiRef.current.captureTurnaround(), `${cfg.name}-turnaround.png`); say('360° turnaround sheet exported 🔄'); };
  const doWebP = async () => { const b = await apiRef.current.captureWebP(); if (b) { const u = URL.createObjectURL(b); dl(u, `${cfg.name}-ultra.webp`); setTimeout(() => URL.revokeObjectURL(u), 5000); say('Ultra WebP snapshot exported 🖼️'); } };
  const doOBJ = () => { const txt = apiRef.current.exportOBJ(); downloadBlobUrl(txt, `${cfg.name}.obj`, 'text/plain'); say('OBJ model exported 🧊'); };
  const downloadBlobUrl = (content, name, type) => { const u = URL.createObjectURL(new Blob([content], { type })); dl(u, name); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  const doGLB = async () => { try { const r = await apiRef.current.exportGLB(); const blob = r instanceof ArrayBuffer ? new Blob([r], { type: 'model/gltf-binary' }) : new Blob([JSON.stringify(r)], { type: 'model/gltf+json' }); const url = URL.createObjectURL(blob); dl(url, `${cfg.name}.glb`); setTimeout(() => URL.revokeObjectURL(url), 5000); say('GLB 3D model exported 🧊'); } catch (e) { say('GLB export failed: ' + e.message); } };
  const sendToStage = () => { const url = apiRef.current.capturePNG(); onSendToStage?.(url, `${cfg.name} 3D render`); };
  const saveCast = () => { const list = [{ ...cfg, id: Date.now() }, ...cast].slice(0, 24); setCast(list); localStorage.setItem('lively_cast3d', JSON.stringify(list)); say(`Saved “${cfg.name}” to 3D cast`); };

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

  return <div>
    <div className="preset-row">{CHAR3D_PRESETS.map((p, i) => <button key={i} className="preset" onClick={() => setCfg({ ...p })}><div style={{ fontSize: 34, padding: '14px 0' }}>{i === 1 ? '🤖' : i === 2 ? '🧸' : i === 5 ? '🦊' : i === 4 ? '👽' : i === 3 ? '🛹' : '🎧'}</div><div className="small"><b>{p.name}</b><br /><span className="muted">{p.species} · {p.finish}</span></div></button>)}</div>
    <div className="ed-grid">
      {/* ── Left: outliner + transform tools ── */}
      <div>
        <div className="ed-panel">
          <p className="ed-panel-head">Scene Outliner</p>
          <div className="outliner">
            {visibleNodes.map(([id, label, icon]) => <button key={id} className={`node-row ${selNode === id ? 'sel' : ''}`} onClick={() => setSelNode(id)}><span className="nic">{icon}</span><span>{label}</span>{(cfg.partMats || {})[id] && <span className="nkey" title="Material override">◆mat</span>}<span className="nkey">{id}</span></button>)}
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
      {/* ── Center: viewport + timeline + actions ── */}
      <div>
        <div className="stage-wrap" style={{ position: 'relative', height: 560 }}>
          <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />
          <div className="viewport-hud">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="chip">🧭 {viewLabel}</span>
              <span className="chip">◆ {selLabel}</span>
              <span className="chip muted" style={{ color: '#a79b88' }}>Drag orbit · scroll zoom · pinch · click part to select</span>
            </div>
            <span className="chip" style={{ background: 'rgba(191,160,95,.85)', color: '#171207' }}>{touchLabel}</span>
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
            <button className="btn sm" onClick={() => { apiRef.current.addKeyframe?.(tlTime); say(`◆ Keyframe set at ${tlTime.toFixed(2)}s — rig + root transform captured`); }}>◆ Set Keyframe</button>
            <button className="btn sm danger" onClick={() => setKeys([])}>Clear keys</button>
          </div>
          <div className="tl-bar" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setTlTime(Math.min(TL_DUR, Math.max(0, (e.clientX - r.left) / r.width * TL_DUR))); }}>
            <div className="tl-fill" style={{ width: `${tlTime / TL_DUR * 100}%` }} />
            {keys.map((k, i) => <span key={i} className="kf" style={{ left: `${k.t / TL_DUR * 100}%` }} title={`${k.t.toFixed(2)}s`} onClick={ev => { ev.stopPropagation(); setTlTime(k.t); }} />)}
          </div>
          <div className="tl-ruler"><span>0s</span><span>2s</span><span>4s</span><span>6s</span><span>8s</span></div>
          <input type="range" min="0" max={TL_DUR} step="0.01" value={tlTime} onChange={e => setTlTime(+e.target.value)} style={{ width: '100%', marginTop: 4 }} />
          <p className="small muted" style={{ margin: '2px 0 0' }}>Pose the rig (right panel) and/or move the root with the gizmo, scrub the playhead, then ◆ at key moments — playback interpolates rig + root motion.</p>
        </div>
        <div className="row" style={{ marginTop: 12, justifyContent: 'center' }}>
          <button className="btn" onClick={() => setCfg(c => random3D(c))}>🎲 Randomise 3D</button>
          <button className="btn" onClick={saveCast}>💾 Save to 3D cast</button>
          <button className="btn cyan" onClick={doPNG}>📸 Snapshot PNG</button>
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
          {cast.length === 0 ? <p className="muted small">None yet — customise Nova-3D and hit “Save to 3D cast”.</p> :
            <div className="seg">{cast.map(c => <button key={c.id} onClick={() => setCfg({ ...CHAR3D_DEFAULT, ...c })}>{c.species === 'robot' ? '🤖' : c.species === 'fox' ? '🦊' : '🧍'} {c.name}</button>)}</div>}
        </div>
      </div>
      {/* ── Right: inspector ── */}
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
          <div className="field"><label>Skin / shell</label><div className="swatches">{SWATCHES.skin.map(c => <button key={c} className={`sw ${cfg.skin === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ skin: c })} />)}<input type="color" className="sw" value={cfg.skin} onChange={e => set({ skin: e.target.value })} /></div></div>
          <div className="field"><label>Hair colour</label><div className="swatches">{SWATCHES.hair.map(c => <button key={c} className={`sw ${cfg.hairColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ hairColor: c })} />)}<input type="color" className="sw" value={cfg.hairColor} onChange={e => set({ hairColor: e.target.value })} /></div></div>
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
          <div className="field"><label>Outfit colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${cfg.outfitColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ outfitColor: c })} />)}<input type="color" className="sw" value={cfg.outfitColor} onChange={e => set({ outfitColor: e.target.value })} /></div></div>
          <div className="field"><label>Shoe colour</label><div className="swatches">{SWATCHES.hair.map(c => <button key={c} className={`sw ${cfg.shoeColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ shoeColor: c })} />)}<input type="color" className="sw" value={cfg.shoeColor} onChange={e => set({ shoeColor: e.target.value })} /></div></div>
          <div className="field"><label>Bottoms colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${cfg.bottomColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ bottomColor: c })} />)}<input type="color" className="sw" value={cfg.bottomColor} onChange={e => set({ bottomColor: e.target.value })} /></div></div>
          <div className="field"><label>Jacket colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${cfg.jacketColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ jacketColor: c })} />)}<input type="color" className="sw" value={cfg.jacketColor} onChange={e => set({ jacketColor: e.target.value })} /></div></div>
          <div className="field"><label>Cape colour</label><div className="swatches">{['#dc2626', '#7c3aed', '#2563eb', '#111827', '#ec4899', '#f59e0b'].map(c => <button key={c} className={`sw ${cfg.capeColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ capeColor: c })} />)}<input type="color" className="sw" value={cfg.capeColor} onChange={e => set({ capeColor: e.target.value })} /></div></div>
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Accessories & Jewellery</p>
          <Seg label="Accessory (base slot)" val={cfg.accessory} opts={['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']} on={v => set({ accessory: v })} />
          <div className="field"><label>💎 Mix & match accessories (tap to toggle layers)</label><div className="seg elite-sets">{[['🎧', 'headphones'], ['👓', 'glasses'], ['🕶', 'sunglasses'], ['🧢', 'cap'], ['👑', 'crown'], ['🎀', 'bow'], ['📡', 'antenna'], ['💠 Earrings', 'earrings'], ['📿 Necklace', 'necklace'], ['⌚ Watch', 'watch'], ['🧣 Scarf', 'scarf'], ['👜 Bag', 'bag']].map(([e, k]) => { const on = (cfg.acc || []).includes(k); return <button key={k} className={on ? 'on' : ''} onClick={() => set({ acc: on ? (cfg.acc || []).filter(a => a !== k) : [...(cfg.acc || []), k] })}>{e} {k}</button>; })}</div></div>
          <Seg label="Jewellery metal" val={cfg.metal || 'gold'} opts={['gold', 'silver', 'rose']} on={v => set({ metal: v })} />
          <div className="field"><label>Scarf colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${cfg.scarfColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ scarfColor: c })} />)}<input type="color" className="sw" value={cfg.scarfColor} onChange={e => set({ scarfColor: e.target.value })} /></div></div>
          <div className="field"><label>Bag colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${cfg.bagColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ bagColor: c })} />)}<input type="color" className="sw" value={cfg.bagColor} onChange={e => set({ bagColor: e.target.value })} /></div></div>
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
            <div className="field"><label>Colour override</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${selOv.color === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setMat({ color: c })} />)}<input type="color" className="sw" value={selOv.color || '#bfa05f'} onChange={e => setMat({ color: e.target.value })} /></div></div>
            <InSlider label="Roughness" val={selOv.rough != null ? selOv.rough : 0.85} mn={0} mx={1} on={v => setMat({ rough: v })} />
            <InSlider label="Metalness" val={selOv.metal != null ? selOv.metal : 0} mn={0} mx={1} on={v => setMat({ metal: v })} />
            <button className="btn sm danger" onClick={clearMat}>✕ Clear override</button>
          </>}
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Camera & Cinematic</p>
          <Seg label="Lighting rig" val={cfg.light} opts={['studio', 'neon', 'sunset', 'noir']} on={v => set({ light: v })} />
          <InSlider label="Lens FOV" val={cfg.camFov || 50} mn={24} mx={90} st={1} fmt={v => Math.round(v) + '°'} on={v => set({ camFov: v })} />
          <InSlider label="Bloom glow" val={cfg.bloom || 0} mn={0} mx={1.6} on={v => set({ bloom: v })} />
          <div className="toggle-row"><span className="small"><b>Depth of field</b></span><button className={`switch ${cfg.dof ? 'on' : ''}`} onClick={() => set({ dof: !cfg.dof })} /></div>
          <div className="field" style={{ marginTop: 10 }}><label>Backdrop</label><div className="swatches">{['#171736', '#0b1026', '#2b1030', '#052e16', '#3b1d0a', '#101a3a', '#450a0a', '#f8fafc', '#0b0a09', '#1a1714'].map(c => <button key={c} className={`sw ${cfg.backdrop === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ backdrop: c })} />)}<input type="color" className="sw" value={cfg.backdrop} onChange={e => set({ backdrop: e.target.value })} /></div></div>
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
