import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { SWATCHES } from './Character2D.jsx';
import { directScene, randomScenePrompt } from './AIDirector.js';
import michelleUrl from '../assets/models/Michelle.glb?url';
import xbotUrl from '../assets/models/XBot.glb?url';
import robotUrl from '../assets/models/RobotExpressive.glb?url';

/* ============================================================
   LIVELY v8 — Character3D Sophisticated Engine
   REAL skinned humanoid rigs (GLB): Michelle (Mixamorig),
   XBot (Mixamorig), RobotExpressive — skeletal posing,
   bone sculpting, animation clips, bone-attached wardrobe/
   hair/props/jewellery, PBR ultra-realism pipeline,
   pro editor (outliner · gizmo · rig · keyframe timeline),
   spring physics, garment/accessory tear, touch reactions.
   ============================================================ */

export const CHAR3D_DEFAULT = {
  name: 'Nova-3D', species: 'human', model: 'female',
  skin: '#f2c49b', hairStyle: 'spiky', hairColor: '#22d3ee',
  outfit: 'dress', outfitColor: '#7c3aed', tint: 0.32, shoeColor: '#facc15',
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
  { ...CHAR3D_DEFAULT, name: 'Nova-3D', species: 'human', model: 'female', hairStyle: 'spiky', hairColor: '#22d3ee', outfit: 'dress', outfitColor: '#7c3aed', accessory: 'headphones', prop: 'mic', pose: 'dance', skinTex: 'glitter', acc: ['necklace', 'earrings', 'watch'], metal: 'gold', belt: true, tint: 0.4 },
  { ...CHAR3D_DEFAULT, name: 'Pixel-3D', species: 'robot', model: 'robot', hairStyle: 'mohawk', hairColor: '#f472b6', outfit: 'armor', outfitColor: '#7c3aed', accessory: 'antenna', prop: 'gamepad', pose: 'wave', finish: 'glossy', tint: 0.7 },
  { ...CHAR3D_DEFAULT, name: 'Kai-3D', species: 'human', model: 'male', hairStyle: 'caphair', hairColor: '#111827', outfit: 'jersey', outfitColor: '#16a34a', tint: 0.5, accessory: 'cap', acc: ['watch', 'bag'], bagColor: '#dc2626', prop: 'skateboard', pose: 'run', finish: 'matte' },
  { ...CHAR3D_DEFAULT, name: 'Mochi-3D', species: 'creature', model: 'female', hairStyle: 'bun', hairColor: '#a78bfa', outfit: 'dress', outfitColor: '#ec4899', tint: 0.35, accessory: 'bow', prop: 'star', pose: 'jump', headScale: 1.2, height: 0.86, skin: '#fbcfe8' },
  { ...CHAR3D_DEFAULT, name: 'Zara-3D', species: 'alien', model: 'female', hairStyle: 'twin', hairColor: '#38bdf8', outfit: 'spacesuit', outfitColor: '#7dd3fc', tint: 0.45, accessory: 'glasses', prop: 'sword', pose: 'hero', skin: '#a5f3fc', skinTex: 'scales' },
  { ...CHAR3D_DEFAULT, name: 'Finn-3D', species: 'fox', model: 'male', hairStyle: 'bald', hairColor: '#fb923c', outfit: 'hoodie', outfitColor: '#fb923c', tint: 0.4, accessory: 'sunglasses', prop: 'camera', pose: 'talk', skin: '#f2c49b', acc: ['scarf'], scarfColor: '#facc15' },
];

export const WARDROBE_SETS = [
  { name: '👑 Royal Elite', patch: { outfit: 'armor', outfitColor: '#f5c451', tint: 0.55, finish: 'metallic', accessory: 'crown', acc: ['necklace', 'earrings'], cape: true, capeColor: '#7c2d12', belt: true, metal: 'gold', shoeStyle: 'boots', shoeColor: '#78350f', collar: 'crew', sleeveStyle: 'long', pattern: 'solid', gloves: true } },
  { name: '👜 Street Luxe', patch: { outfit: 'hoodie', outfitColor: '#111827', tint: 0.45, finish: 'matte', accessory: 'cap', acc: ['headphones', 'sunglasses', 'watch', 'bag', 'necklace'], jacket: false, shoeStyle: 'sneakers', shoeColor: '#f8fafc', metal: 'silver', pattern: 'solid', sleeveStyle: 'long', bagColor: '#111827', gloves: false, hood: false } },
  { name: '💎 Gala Elite', patch: { outfit: 'dress', outfitColor: '#9333ea', tint: 0.5, finish: 'glossy', accessory: 'bow', acc: ['earrings', 'necklace', 'scarf'], scarfColor: '#facc15', metal: 'gold', shoeStyle: 'heels', shoeColor: '#dc2626', pattern: 'stars', sleeveStyle: 'none', collar: 'none', gloves: false } },
  { name: '🏆 Sport Elite', patch: { outfit: 'jersey', outfitColor: '#16a34a', tint: 0.6, finish: 'matte', accessory: 'cap', acc: ['watch', 'bag'], shoeStyle: 'sneakers', shoeColor: '#ef4444', metal: 'silver', sleeveStyle: 'short', pattern: 'stripes', bagColor: '#dc2626', gloves: false } },
  { name: '🥷 Ninja Luxe', patch: { outfit: 'hoodie', outfitColor: '#0f172a', tint: 0.55, finish: 'matte', accessory: 'none', acc: ['scarf', 'bag'], scarfColor: '#111827', hood: true, belt: true, metal: 'silver', shoeStyle: 'boots', shoeColor: '#111827', sleeveStyle: 'long', collar: 'turtleneck', pattern: 'solid', gloves: true, bagColor: '#111827', jacket: true, jacketColor: '#111827' } },
];

export const POSES = ['idle', 'wave', 'dance', 'run', 'jump', 'hero', 'talk', 'sleep', 'spin'];
export const NODE_DEFS = [
  ['root', 'Character Root', '🧍'], ['head', 'Head', '◉'], ['neck', 'Neck', '◎'], ['torso', 'Spine / Chest', '⬍'], ['hips', 'Hips', '⬌'],
  ['armL', 'Arm · Left', '╲'], ['foreL', 'Forearm · Left', '╲'], ['handL', 'Hand · Left', '✋'],
  ['armR', 'Arm · Right', '╱'], ['foreR', 'Forearm · Right', '╱'], ['handR', 'Hand · Right', '✋'],
  ['legL', 'Thigh · Left', '╲'], ['shinL', 'Shin · Left', '╲'], ['legR', 'Thigh · Right', '╱'], ['shinR', 'Shin · Right', '╱'],
  ['hair', 'Hair', '💇'], ['cape', 'Cape', '🦸'], ['belt', 'Belt', '▭'], ['scarf', 'Scarf', '🧣'], ['bag', 'Bag', '👜'], ['prop', 'Prop', '🎤'],
  ['lighting', 'Lighting Rig', '💡'],
];

const FINISHES = {
  matte: { roughness: 0.78, metalness: 0.0, clearcoat: 0 },
  glossy: { roughness: 0.24, metalness: 0.05, clearcoat: 0.75 },
  metallic: { roughness: 0.3, metalness: 0.95, clearcoat: 0.2 },
  neon: { roughness: 0.4, metalness: 0.1, clearcoat: 0.3, emissiveBoost: 0.5 },
  clay: { roughness: 1.0, metalness: 0.0, clearcoat: 0 },
};
const OUTStyles = {
  hoodie: { tintBoost: 0.9, rough: 0.92 }, suit: { tintBoost: 1.15, rough: 0.55 }, jersey: { tintBoost: 1.2, rough: 0.85 },
  dress: { tintBoost: 1.1, rough: 0.42 }, armor: { tintBoost: 0.8, rough: 0.3, metal: 0.85 }, spacesuit: { tintBoost: 0.55, rough: 0.35 },
};

function seededRand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function makeSkinTexture(cfg) {
  const RES = cfg.quality === 'ultra' ? 1024 : cfg.quality === 'draft' ? 256 : 512;
  const cv = document.createElement('canvas'); cv.width = cv.height = RES;
  const x = cv.getContext('2d'); x.scale(RES / 512, RES / 512);
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  const detail = cfg.skinDetail != null ? cfg.skinDetail : 0.6;
  const r = seededRand(1234);
  if (cfg.skinTex === 'freckles') { x.fillStyle = 'rgba(40,40,40,0.5)'; for (let i = 0; i < 260 * detail; i++) { x.beginPath(); x.arc(r() * 512, r() * 512, 1 + r() * 2.4, 0, 7); x.fill(); } }
  if (cfg.skinTex === 'scales') { x.strokeStyle = 'rgba(30,30,30,0.55)'; x.lineWidth = 2.4; for (let yy = 0; yy < 512; yy += 26) for (let xx = 0; xx < 512; xx += 30) { x.beginPath(); x.arc(xx + (yy % 52 ? 15 : 0), yy, 15, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); } }
  if (cfg.skinTex === 'stripes') { x.fillStyle = 'rgba(30,30,30,0.4)'; for (let i = 0; i < 512; i += 64) x.fillRect(0, i, 512, 16 + r() * 8); }
  if (cfg.skinTex === 'panels') { x.strokeStyle = 'rgba(20,20,20,0.6)'; x.lineWidth = 5; x.strokeRect(20, 20, 472, 472); x.beginPath(); x.moveTo(256, 20); x.lineTo(256, 492); x.moveTo(20, 256); x.lineTo(492, 256); x.stroke(); }
  if (cfg.skinTex === 'glitter') { x.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 500 * detail; i++) { const px = r() * 512, py = r() * 512, sz = 1.5 + r() * 4; x.beginPath(); x.moveTo(px, py - sz); x.lineTo(px + sz * 0.3, py - sz * 0.3); x.lineTo(px + sz, py); x.lineTo(px + sz * 0.3, py + sz * 0.3); x.lineTo(px, py + sz); x.lineTo(px - sz * 0.3, py + sz * 0.3); x.lineTo(px - sz, py); x.lineTo(px - sz * 0.3, py - sz * 0.3); x.fill(); } }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function makeClothBump(cfg) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const x = cv.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  if (cfg.pattern === 'stripes') { x.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 512; i += 72) x.fillRect(0, i, 512, 34); }
  if (cfg.pattern === 'checker') { x.fillStyle = 'rgba(255,255,255,0.45)'; for (let ry = 0; ry < 8; ry++) for (let rx = 0; rx < 8; rx++) if ((rx + ry) % 2) x.fillRect(rx * 64, ry * 64, 64, 64); }
  if (cfg.pattern === 'camo') { const r = seededRand(11); for (let i = 0; i < 90; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(r() * 512, r() * 512, 18 + r() * 46, 12 + r() * 30, r() * 3, 0, 7); x.fill(); } }
  if (cfg.pattern === 'stars') { x.fillStyle = 'rgba(255,255,255,0.6)'; const r = seededRand(5); for (let i = 0; i < 70; i++) { const px = r() * 512, py = r() * 512, sz = 5 + r() * 9; x.beginPath(); x.moveTo(px, py - sz); x.lineTo(px + sz * 0.3, py - sz * 0.3); x.lineTo(px + sz, py); x.lineTo(px + sz * 0.3, py + sz * 0.3); x.lineTo(px, py + sz); x.lineTo(px - sz * 0.3, py + sz * 0.3); x.lineTo(px - sz, py); x.lineTo(px - sz * 0.3, py - sz * 0.3); x.fill(); } }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 8;
  return t;
}
function physMat(color, cfg, opts = {}) {
  const f = FINISHES[cfg.finish] || FINISHES.matte;
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: opts.roughness != null ? opts.roughness : f.roughness,
    metalness: opts.metalness != null ? opts.metalness : f.metalness,
    clearcoat: f.clearcoat, clearcoatRoughness: 0.35, sheen: 0.3, sheenRoughness: 0.7, sheenColor: new THREE.Color(color),
    envMapIntensity: cfg.quality === 'ultra' ? 1.15 : 0.85,
  });
  if (f.emissiveBoost && !opts.noEmissive) { m.emissive = new THREE.Color(color); m.emissiveIntensity = f.emissiveBoost; }
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = 1.2; }
  return m;
}
function M(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* canonical bone identification across Mixamo + RobotExpressive rigs */
function canonBone(name) {
  const n = name.toLowerCase();
  if (n.includes('headtop') || n.includes('_end')) return null;
  const L = /(left|\.l\b|_l\b)/.test(n), R = /(right|\.r\b|_r\b)/.test(n);
  const side = L ? 'L' : R ? 'R' : '';
  if (n.includes('hips')) return 'hips';
  if (n.includes('neck')) return 'neck';
  if (/(^|[:/])head$/.test(n) || n.endsWith('head')) return 'head';
  if (n.includes('spine2') || n.includes('spine02')) return 'chest';
  if (n.includes('spine1') || n.includes('spine01')) return 'spineLow';
  if (n.includes('spine')) return 'torso';
  if (!side && n.includes('torso')) return 'torso';
  if (n.includes('shoulder')) return 'shoulder' + side;
  if (n.includes('forearm') || n.includes('lowerarm')) return 'fore' + side;
  if (n.includes('upperarm') || (n.includes('arm') && !n.includes('hand') && !n.includes('finger') && !n.includes('thumb'))) return 'arm' + side;
  if (n.includes('hand')) return 'hand' + side;
  if (n.includes('upleg') || n.includes('upperleg') || n.includes('thigh')) return 'leg' + side;
  if (n.includes('lowerleg') || (n.includes('leg') && !n.includes('upper') && !n.includes('foot'))) return 'shin' + side;
  if (n.includes('foot')) return 'foot' + side;
  return null;
}

const texCache = new Map();
function cachedTex(kind, cfg) {
  const key = kind + '|' + cfg.quality + '|' + cfg.skinTex + '|' + cfg.skinDetail + '|' + cfg.pattern;
  if (!texCache.has(key)) texCache.set(key, kind === 'skin' ? makeSkinTexture(cfg) : makeClothBump(cfg));
  return texCache.get(key);
}

/* procedural pose offsets (additive Euler deltas on bind pose) */
function poseOffsets(pose, t) {
  const o = {};
  const set = (b, x = 0, y = 0, z = 0) => { o[b] = [x, y, z]; };
  const s = Math.sin(t * 2.2), s2 = Math.sin(t * 4.4);
  let hipsY = 0;
  switch (pose) {
    case 'wave': set('armR', 0, 0, -2.3 + Math.sin(t * 5) * 0.35); set('foreR', 0, 0, -0.35 + Math.sin(t * 5) * 0.2); set('head', 0, 0, s * 0.07); hipsY = Math.abs(s) * 0.015; break;
    case 'dance': set('armR', 0, 0, -2.0 + s * 0.5); set('armL', 0, 0, 2.0 + s2 * 0.4); set('foreR', -0.5 + s * 0.3, 0, 0); set('foreL', -0.5 - s2 * 0.3, 0, 0); set('torso', 0, Math.sin(t * 5.2) * 0.18, s * 0.06); set('legL', Math.sin(t * 5.2) * 0.3, 0, 0.08); set('legR', -Math.sin(t * 5.2) * 0.3, 0, -0.08); hipsY = Math.abs(Math.sin(t * 5.2)) * 0.05; break;
    case 'run': { const r = Math.sin(t * 8); set('legL', r * 0.75, 0, 0); set('legR', -r * 0.75, 0, 0); set('shinL', Math.max(0, -r) * 0.9 + 0.15, 0, 0); set('shinR', Math.max(0, r) * 0.9 + 0.15, 0, 0); set('armL', -r * 0.7 - 0.4, 0, 0.15); set('armR', r * 0.7 - 0.4, 0, -0.15); set('foreL', -0.9, 0, 0); set('foreR', -0.9, 0, 0); set('torso', 0.18, 0, 0); hipsY = Math.abs(Math.sin(t * 8)) * 0.04; break; }
    case 'jump': set('armL', 0, 0, 2.5); set('armR', 0, 0, -2.5); set('legL', 0.3, 0, 0.1); set('legR', -0.25, 0, -0.1); set('shinL', 0.5, 0, 0); set('shinR', 0.4, 0, 0); hipsY = Math.abs(Math.sin(t * 3.4)) * 0.22; break;
    case 'hero': set('armR', 0, 0, -2.9); set('foreR', -0.2, 0, 0); set('armL', 0, 0, 0.65); set('head', -0.1, 0, 0); set('legL', 0, 0, 0.2); set('legR', 0, 0, -0.2); hipsY = Math.sin(t * 2) * 0.012; break;
    case 'talk': set('foreR', -1.0 + Math.sin(t * 3.2) * 0.3, 0, 0); set('armR', -0.35, 0, -0.15); set('armL', -0.15 + s * 0.06, 0, 0.12); set('head', 0, Math.sin(t * 1.6) * 0.16, Math.sin(t * 3.2) * 0.05); hipsY = Math.sin(t * 2.2) * 0.01; break;
    case 'sleep': set('head', 0.26 + Math.sin(t * 0.9) * 0.04, 0, 0.3); set('torso', 0.09, 0, 0.05); set('armL', 0, 0, 0.1); set('armR', 0, 0, -0.1); hipsY = Math.sin(t * 0.9) * 0.008; break;
    case 'spin': set('armL', 0, 0, 1.35); set('armR', 0, 0, -1.35); hipsY = Math.abs(Math.sin(t * 4)) * 0.03; break;
    default: set('armL', s * 0.05, 0, 0.1 + s * 0.02); set('armR', -s * 0.05, 0, -0.1 - s * 0.02); set('head', 0, Math.sin(t * 0.7) * 0.08, 0); set('torso', 0, Math.sin(t * 0.9) * 0.03, 0); hipsY = Math.sin(t * 2.2) * 0.012;
  }
  return { offsets: o, hipsY };
}

const CLIP_MAP = {
  female: { dance: 'SambaDance' },
  male: { idle: 'idle', run: 'run', talk: 'agree', sleep: 'sad_pose' },
  robot: { idle: 'Idle', dance: 'Dance', run: 'Running', jump: 'Jump', wave: 'Wave', hero: 'ThumbsUp', talk: 'Yes', sleep: 'Sitting', spin: 'Dance' },
};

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
    species: rnd(['human', 'human', 'human', 'chibi', 'robot', 'creature', 'alien', 'fox']),
    model: rnd(['female', 'female', 'male']),
    skin: rnd(SWATCHES.skin), hairStyle: rnd(['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair']),
    hairColor: rnd(SWATCHES.hair), outfit: rnd(['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']),
    outfitColor: rnd(SWATCHES.outfit), tint: +(0.15 + Math.random() * 0.55).toFixed(2),
    accessory: rnd(['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']),
    prop: rnd(['none', 'mic', 'gamepad', 'camera', 'star', 'sword', 'skateboard']),
    pose: rnd(POSES), finish: rnd(['matte', 'matte', 'glossy', 'metallic', 'clay']),
    light: rnd(['studio', 'studio', 'neon', 'sunset', 'noir']), backdrop: rnd(['#171736', '#0b1026', '#2b1030', '#052e16', '#3b1d0a', '#101a3a']),
    height: +(0.82 + Math.random() * 0.36).toFixed(2), headScale: +(0.85 + Math.random() * 0.45).toFixed(2),
    shoulder: +(0.8 + Math.random() * 0.45).toFixed(2), limb: +(0.75 + Math.random() * 0.5).toFixed(2),
    belly: +(0.85 + Math.random() * 0.4).toFixed(2), chest: +(0.85 + Math.random() * 0.35).toFixed(2),
    shoeColor: rnd(SWATCHES.hair), skinTex: rnd(['natural', 'natural', 'freckles', 'scales', 'stripes', 'glitter']),
    skinDetail: +(0.2 + Math.random() * 0.8).toFixed(2), cheek: +(0.3 + Math.random() * 1.4).toFixed(2),
    bottomStyle: rnd(['pants', 'pants', 'shorts', 'skirt']), bottomColor: rnd(SWATCHES.outfit),
    jacket: Math.random() > 0.55, jacketColor: rnd(SWATCHES.outfit), hood: Math.random() > 0.7,
    belt: Math.random() > 0.5, cape: Math.random() > 0.7, capeColor: rnd(['#dc2626', '#7c3aed', '#2563eb', '#111827', '#b45309']),
    clothWind: +(0.3 + Math.random() * 1.6).toFixed(2),
    quality: rnd(['balanced', 'balanced', 'ultra']), envMap: Math.random() > 0.25, exposure: +(0.85 + Math.random() * 0.6).toFixed(2),
    physics: rnd(['natural', 'cartoon', 'firm', 'jelly']), jiggle: +(0.5 + Math.random() * 1.5).toFixed(2), bounce: +(0.5 + Math.random() * 1.3).toFixed(2),
    sleeveStyle: rnd(['long', 'long', 'short', 'none']), collar: rnd(['crew', 'turtleneck', 'none']),
    shoeStyle: rnd(['sneakers', 'boots', 'heels']), pattern: rnd(['solid', 'solid', 'stripes', 'checker', 'camo', 'stars']),
    gloves: Math.random() > 0.65,
    acc: [...new Set(Array.from({ length: Math.floor(Math.random() * 4) }, () => rnd(['headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'earrings', 'necklace', 'watch', 'scarf', 'bag'])))],
    metal: rnd(['gold', 'silver', 'rose']), scarfColor: rnd(SWATCHES.outfit), bagColor: rnd(SWATCHES.outfit),
    rig: { headTilt: +(Math.random() * 0.3 - 0.15).toFixed(2), headTurn: +(Math.random() * 0.5 - 0.25).toFixed(2), armL: +(Math.random() * 0.4 - 0.2).toFixed(2), armR: +(Math.random() * 0.4 - 0.2).toFixed(2), legSpread: +(Math.random() * 0.2).toFixed(2), spineBend: +(Math.random() * 0.2 - 0.1).toFixed(2), crouch: +(Math.random() * 0.3).toFixed(2) },
    camFov: rnd([35, 50, 50, 65]), bloom: rnd([0, 0, 0.45, 0.8]), dof: Math.random() > 0.85, partMats: {},
  };
}

/* ================= STUDIO ================= */
export default function Character3DStudio({ say, onSendToStage }) {
  const mountRef = useRef(null), apiRef = useRef({});
  const [cfg, setCfg] = useState(() => { try { return { ...CHAR3D_DEFAULT, ...(JSON.parse(localStorage.getItem('lively_char3d_v8') || '{}')) }; } catch { return CHAR3D_DEFAULT; } });
  const [cast, setCast] = useState(() => { try { return JSON.parse(localStorage.getItem('lively_cast3d_v8') || '[]'); } catch { return []; } });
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
  const [modelState, setModelState] = useState('loading rigged models…');
  const [aiPrompt, setAiPrompt] = useState('cyan neon robot hero with a glowing sword, cinematic studio light');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState('AI generation ready — describe a character; the director builds the rig, wardrobe, pose, lighting and a safe visible camera setup.');
  const TL_DUR = 8;

  const stateRef = useRef({});
  stateRef.current = { cfg, turntable, wireframe, showGround, selNode, gizmoMode, gizmoSpace, gizmoOn, keys, tlTime, playing };
  useEffect(() => { try { localStorage.setItem('lively_char3d_v8', JSON.stringify(cfg)); } catch {} }, [cfg]);
  const set = (patch) => setCfg(c => ({ ...c, ...patch }));

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(new THREE.Color('#171736'), 1);
    mount.appendChild(renderer.domElement);
    const el = renderer.domElement;
    el.style.cursor = 'grab'; el.style.touchAction = 'none'; el.style.display = 'block'; el.style.width = '100%'; el.style.height = '100%'; el.style.background = '#171736';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171736');
    scene.fog = new THREE.Fog(new THREE.Color('#171736'), 14, 32);
    const camera = new THREE.PerspectiveCamera(50, 1.2, 0.1, 120);
    const orbit = { theta: 0.65, phi: 1.12, radius: 4.6, target: new THREE.Vector3(0, 0.95, 0) };
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const lightGroup = new THREE.Group(); scene.add(lightGroup);
    function applyLights(kind) {
      while (lightGroup.children.length) { const c = lightGroup.children[0]; lightGroup.remove(c); }
      const add = (l) => lightGroup.add(l);
      if (kind === 'studio') { add(new THREE.AmbientLight(0xffffff, 0.45)); const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(4, 7, 5); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0004; add(k); const f = new THREE.DirectionalLight(0xbfdbfe, 0.7); f.position.set(-5, 3, 2); add(f); const r = new THREE.DirectionalLight(0xd8c690, 0.9); r.position.set(0, 4, -6); add(r); }
      if (kind === 'neon') { add(new THREE.AmbientLight(0x334155, 0.7)); const p = new THREE.PointLight(0xec4899, 60, 30); p.position.set(-5, 3, 3); add(p); const c = new THREE.PointLight(0x22d3ee, 60, 30); c.position.set(5, 2.5, 3); add(c); const t = new THREE.PointLight(0xa78bfa, 40, 30); t.position.set(0, 5, -4); add(t); }
      if (kind === 'sunset') { add(new THREE.AmbientLight(0xffedd5, 0.5)); const s = new THREE.DirectionalLight(0xfb923c, 2.8); s.position.set(-6, 3.5, 3); s.castShadow = true; s.shadow.bias = -0.0004; add(s); const f = new THREE.DirectionalLight(0xf9a8d4, 0.8); f.position.set(5, 2, -3); add(f); }
      if (kind === 'noir') { add(new THREE.AmbientLight(0xffffff, 0.12)); const k = new THREE.DirectionalLight(0xffffff, 3.2); k.position.set(3, 7, 2); k.castShadow = true; k.shadow.bias = -0.0004; add(k); }
    }
    const ground = M(new THREE.CylinderGeometry(2.6, 2.6, 0.06, 48), new THREE.MeshStandardMaterial({ color: 0x17152a, roughness: 0.9 }), 0, -0.03, 0);
    ground.castShadow = false; scene.add(ground);

    /* ---------- model templates ---------- */
    const templates = {};
    let templatesReady = false, buildToken = 0;
    const loader = new GLTFLoader();
    (async () => {
      try {
        const [f, m, r] = await Promise.allSettled([
          loader.loadAsync(michelleUrl), loader.loadAsync(xbotUrl), loader.loadAsync(robotUrl),
        ]);
        if (f.status === 'fulfilled') templates.female = f.value;
        if (m.status === 'fulfilled') templates.male = m.value;
        if (r.status === 'fulfilled') templates.robot = r.value;
        const loaded = Object.keys(templates);
        if (!loaded.length) throw new Error('all rigged GLB models failed to load');
        templatesReady = true;
        setModelState(`rigged engine online ✓ · ${loaded.join(', ')} ready`);
        rebuild(stateRef.current.cfg);
      } catch (e) { setModelState('model load failed: ' + e.message); }
    })();

    let char = null, rig = null, nodeMap = {}, mixer = null, curClipName = null, clipActions = {};
    let modelKey = null;
    const bindData = {}; // boneId -> {rot:Euler, pos:Vector3, scale:Vector3}
    const userXform = {}; // boneId/root -> {rotOff:Euler, posOff:Vector3, scaleMul:Vector3}
    const baseXforms = {};
    let composer = null, bloomPass = null, bokehPass = null, tc = null;
    let userRootRotY = 0;
    let headPhysFactor = 1, headReactFactor = 1, hipsBounceOff = 0;

    function collectRig(rootObj) {
      const found = {};
      rootObj.traverse(o => {
        if (!o.isBone) return;
        const id = canonBone(o.name);
        if (id && !found[id]) found[id] = o;
      });
      return found;
    }

    function modelFor(cfg) { return cfg.species === 'robot' ? 'robot' : (cfg.model || 'female'); }

    function styleMaterials(rootObj, cfg, mk) {
      const f = FINISHES[cfg.finish] || FINISHES.matte;
      const os = OUTStyles[cfg.outfit] || OUTStyles.dress;
      const isRobot = mk === 'robot';
      const tintStrength = Math.min(1, (cfg.tint != null ? cfg.tint : 0.32) * os.tintBoost * (isRobot ? 1.6 : 1));
      const tintColor = new THREE.Color(cfg.outfitColor).lerp(new THREE.Color('#ffffff'), 1 - tintStrength);
      const bump = isRobot ? null : (cfg.pattern && cfg.pattern !== 'solid' ? cachedTex('cloth', cfg) : cachedTex('skin', cfg));
      rootObj.traverse(o => {
        if (!o.isMesh) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        const newMats = mats.map(orig => {
          const m = orig ? orig.clone() : physMat('#ffffff', cfg);
          const nm = (orig && orig.name || '').toLowerCase();
          if (isRobot) {
            if (nm.includes('main')) m.color.copy(tintColor).lerp(new THREE.Color(cfg.outfitColor), 0.35);
            else if (nm.includes('grey')) m.color.multiplyScalar(0.9);
            m.roughness = f.roughness; m.metalness = Math.max(m.metalness || 0, f.metalness);
            if (f.clearcoat) { m.clearcoat = f.clearcoat; }
          } else {
            m.color.copy(tintColor);
            // subtle skin-tone warmth shift
            const sc = new THREE.Color(cfg.skin);
            m.color.lerp(sc, 0.08);
            m.roughness = os.rough != null ? os.rough * (f.roughness / 0.78) : f.roughness;
            m.metalness = os.metal != null ? os.metal : f.metalness;
            m.clearcoat = f.clearcoat;
            if (f.emissiveBoost) { m.emissive = new THREE.Color(cfg.outfitColor); m.emissiveIntensity = f.emissiveBoost; }
            if (bump) { m.bumpMap = bump; m.bumpScale = cfg.pattern && cfg.pattern !== 'solid' ? 0.5 : 0.35 * (cfg.skinDetail != null ? cfg.skinDetail : 0.6); }
          }
          m.envMapIntensity = cfg.quality === 'ultra' ? 1.15 : 0.85;
          m.needsUpdate = true;
          return m;
        });
        o.material = newMats.length === 1 ? newMats[0] : newMats;
        o.castShadow = true; o.receiveShadow = true;
      });
      // per-node material overrides (whole-body finish layer)
      const pm = cfg.partMats || {};
      Object.values(pm).forEach(ov => {
        rootObj.traverse(o => {
          if (!o.isMesh) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(m => {
            const fin = ov.finish || cfg.finish;
            const P = FINISHES[fin] || FINISHES.matte;
            m.roughness = ov.rough != null ? ov.rough : P.roughness;
            m.metalness = ov.metal != null ? ov.metal : P.metalness;
            if (ov.color) m.color.set(ov.color);
            if (fin === 'neon') { m.emissive = new THREE.Color(ov.color || cfg.outfitColor); m.emissiveIntensity = 1.15; }
          });
        });
      });
    }

    function attachTo(bone, obj, worldPos) {
      if (!bone) return null;
      obj.position.copy(worldPos);
      scene.add(obj);
      obj.updateMatrixWorld(true);
      bone.attach(obj);
      return obj;
    }

    function buildAttachments(rootObj, rigData, cfg, mk) {
      const groups = {};
      const isRobot = mk === 'robot';
      const headBone = rigData.head, neckBone = rigData.neck || rigData.head, hipsBone = rigData.hips;
      const handR = rigData.handR, handL = rigData.handL, foreL = rigData.foreL;
      if (!headBone) return groups;
      rootObj.updateMatrixWorld(true);
      char.updateMatrixWorld(true);
      const bbox = new THREE.Box3().setFromObject(rootObj);
      const H = Math.max(0.5, bbox.max.y - bbox.min.y);
      const center = bbox.getCenter(new THREE.Vector3());
      const headPos = new THREE.Vector3(); headBone.getWorldPosition(headPos);
      const headTopY = bbox.max.y;
      const headR = Math.max(0.05, (headTopY - headPos.y) * 0.72);
      const headC = new THREE.Vector3(center.x, headPos.y + headR * 0.55, center.z);
      const hairM2 = physMat(cfg.hairColor, cfg, { roughness: 0.75, noEmissive: true });
      const metalM2 = physMat({ gold: '#f5c451', silver: '#e2e8f0', rose: '#fda4af' }[cfg.metal] || '#f5c451', cfg, { metalness: 0.95, roughness: 0.28 });
      const darkM2 = physMat('#1e293b', cfg, { noEmissive: true });

      /* hair + ears */
      const hairG = new THREE.Group(); hairG.userData.nodeId = 'hair'; hairG.userData.tearable = true;
      const earColor = cfg.species === 'fox' ? '#fb923c' : cfg.skin;
      if ((cfg.species === 'fox' || cfg.species === 'creature')) {
        const em = physMat(earColor, cfg, { roughness: 0.7 });
        [-1, 1].forEach(s => {
          const ear = M(new THREE.ConeGeometry(headR * 0.34, headR * 0.95, 10), em, s * headR * 0.72, headR * 0.95, -headR * 0.08);
          ear.rotation.z = -s * 0.22; hairG.add(ear);
          const inner = M(new THREE.ConeGeometry(headR * 0.17, headR * 0.55, 8), physMat('#f9a8d4', cfg), s * headR * 0.68, headR * 0.9, headR * 0.12);
          inner.rotation.z = -s * 0.22; hairG.add(inner);
        });
      }
      if (!isRobot && cfg.hairStyle !== 'bald') {
        if (cfg.hairStyle === 'spiky') {
          for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 1.8; const sp = M(new THREE.ConeGeometry(headR * 0.24, headR * 0.8, 7), hairM2, Math.sin(a) * headR * 0.7, headR * 0.85, -headR * 0.1 + Math.cos(a) * headR * 0.15); sp.rotation.z = -a * 0.75; sp.rotation.x = -0.3; hairG.add(sp); }
        } else if (cfg.hairStyle === 'bob') {
          const bob = M(new THREE.SphereGeometry(headR * 1.14, 24, 18), hairM2, 0, headR * 0.42, -headR * 0.16); bob.scale.set(1, 1.28, 1.05); hairG.add(bob);
        } else if (cfg.hairStyle === 'bun') {
          hairG.add(M(new THREE.SphereGeometry(headR * 0.42, 16, 12), hairM2, 0, headR * 1.18, -headR * 0.2));
          const cap = M(new THREE.SphereGeometry(headR * 1.08, 24, 16, 0, Math.PI * 2, 0, 1.7), hairM2, 0, headR * 0.28, -headR * 0.06); hairG.add(cap);
        } else if (cfg.hairStyle === 'mohawk') {
          hairG.add(M(new THREE.BoxGeometry(headR * 0.3, headR * 1.05, headR * 1.75), hairM2, 0, headR * 0.95, -headR * 0.05));
        } else if (cfg.hairStyle === 'twin') {
          [-1, 1].forEach(s => hairG.add(M(new THREE.SphereGeometry(headR * 0.46, 16, 12), hairM2, s * headR * 1.05, headR * 0.5, -headR * 0.1)));
          const cap = M(new THREE.SphereGeometry(headR * 1.08, 24, 16, 0, Math.PI * 2, 0, 1.55), hairM2, 0, headR * 0.28, -headR * 0.06); hairG.add(cap);
        } else if (cfg.hairStyle === 'long') {
          const back = M(new THREE.CapsuleGeometry(headR * 0.72, headR * 1.5, 6, 14), hairM2, 0, -headR * 0.5, -headR * 0.72); back.scale.z = 0.55; hairG.add(back);
          const cap = M(new THREE.SphereGeometry(headR * 1.08, 24, 16, 0, Math.PI * 2, 0, 1.8), hairM2, 0, headR * 0.28, -headR * 0.06); hairG.add(cap);
        } else if (cfg.hairStyle === 'caphair') {
          hairG.add(M(new THREE.SphereGeometry(headR * 1.1, 24, 16, 0, Math.PI * 2, 0, 1.55), hairM2, 0, headR * 0.34, -headR * 0.04));
        }
      } else if (isRobot && cfg.hairStyle === 'mohawk') {
        hairG.add(M(new THREE.BoxGeometry(headR * 0.3, headR * 1.05, headR * 1.75), hairM2, 0, headR * 0.95, -headR * 0.05));
      }
      if (cfg.hood && !isRobot) {
        const hood = M(new THREE.SphereGeometry(headR * 1.45, 20, 14, 0, Math.PI * 2, 0, 2.1), physMat(cfg.outfitColor, cfg), 0, headR * 0.4, -headR * 0.22);
        hairG.add(hood);
      }
      hairG.position.set(0, 0, 0);
      const hairWorld = new THREE.Group(); hairWorld.position.copy(headC); hairWorld.add(hairG);
      // hairG children authored around head-centre; attach wrapper to head bone
      hairWorld.children[0].position.set(0, 0, 0);
      attachTo(headBone, hairWorld, headC);
      groups.hair = hairG; groups.hairWrap = hairWorld;
      hairG.traverse(o => { o.userData.nodeId = 'hair'; });

      /* fox snout + tail */
      if (cfg.species === 'fox') {
        const snout = M(new THREE.ConeGeometry(headR * 0.34, headR * 0.7, 12), physMat('#ffedd5', cfg), 0, -headR * 0.25, headR * 0.95);
        snout.rotation.x = Math.PI / 2;
        const sw = new THREE.Group(); sw.position.copy(headC); sw.add(snout); attachTo(headBone, sw, headC);
      }
      if (cfg.species === 'fox' && hipsBone) {
        const tail = M(new THREE.ConeGeometry(H * 0.07, H * 0.34, 12), physMat('#fb923c', cfg), 0, -H * 0.12, -H * 0.16);
        tail.rotation.x = 2.5;
        const tw = new THREE.Group(); const hp = new THREE.Vector3(); hipsBone.getWorldPosition(hp);
        tw.position.copy(hp); tw.add(tail); attachTo(hipsBone, tw, hp);
        tail.userData.nodeId = 'tail';
      }

      /* cheeks (blush decals) */
      if (!isRobot && (cfg.cheek || 0) > 0.05) {
        const cm = physMat('#fb7185', cfg, { noEmissive: true });
        cm.transparent = true; cm.opacity = Math.min(0.85, (cfg.cheek || 1) * 0.35);
        const cg = new THREE.Group();
        [-1, 1].forEach(s => { const ch = M(new THREE.SphereGeometry(headR * 0.3, 12, 10), cm, s * headR * 0.62, -headR * 0.18, headR * 0.82); ch.scale.set(1, 0.75, 0.35); ch.castShadow = false; cg.add(ch); });
        const cw2 = new THREE.Group(); cw2.position.copy(headC); cw2.add(cg); attachTo(headBone, cw2, headC);
      }

      /* cape (behind torso) */
      if (cfg.cape && rigData.torso) {
        const tp = new THREE.Vector3(); rigData.torso.getWorldPosition(tp);
        const cg2 = new THREE.Group();
        const cloth = M(new THREE.BoxGeometry(H * 0.34, H * 0.72, 0.03), physMat(cfg.capeColor, cfg), 0, -H * 0.34, -H * 0.13);
        cloth.rotation.x = 0.14; cg2.add(cloth);
        const cw3 = new THREE.Vector3(tp.x, tp.y + H * 0.1, tp.z);
        const wrap = new THREE.Group(); wrap.position.copy(cw3); wrap.add(cg2); wrap.userData.tearable = true;
        attachTo(rigData.torso, wrap, cw3);
        cg2.traverse(o => { o.userData.nodeId = 'cape'; });
        groups.cape = cg2; groups.capeWrap = wrap;
      }
      /* belt */
      if (cfg.belt && hipsBone) {
        const hp2 = new THREE.Vector3(); hipsBone.getWorldPosition(hp2);
        const bg2 = new THREE.Group();
        const belt = M(new THREE.TorusGeometry(H * 0.105, H * 0.022, 10, 28), physMat('#1e293b', cfg, { noEmissive: true }), 0, H * 0.02, 0);
        belt.rotation.x = Math.PI / 2; belt.scale.set(1.25, 1, 1); bg2.add(belt);
        bg2.add(M(new THREE.BoxGeometry(H * 0.05, H * 0.045, H * 0.02), metalM2, 0, H * 0.02, H * 0.13));
        const wrap = new THREE.Group(); wrap.position.copy(hp2); wrap.add(bg2); wrap.userData.tearable = true;
        attachTo(hipsBone, wrap, hp2);
        bg2.traverse(o => { o.userData.nodeId = 'belt'; });
        groups.belt = bg2; groups.beltWrap = wrap;
      }
      /* scarf + necklace at neck */
      const neckPos = new THREE.Vector3(); (neckBone || headBone).getWorldPosition(neckPos);
      if (cfg.acc && cfg.acc.includes('scarf')) {
        const sm = physMat(cfg.scarfColor || '#dc2626', cfg);
        const sg = new THREE.Group();
        const band = M(new THREE.TorusGeometry(H * 0.055, H * 0.02, 12, 24), sm, 0, 0, 0); band.rotation.x = Math.PI / 2; sg.add(band);
        sg.add(M(new THREE.BoxGeometry(H * 0.045, H * 0.13, 0.015), sm, H * 0.04, -H * 0.08, H * 0.055));
        const wrap = new THREE.Group(); wrap.position.copy(neckPos); wrap.add(sg); wrap.userData.tearable = true;
        attachTo(neckBone || headBone, wrap, neckPos);
        sg.traverse(o => { o.userData.nodeId = 'scarf'; });
        groups.scarf = sg; groups.scarfWrap = wrap;
      }
      if (cfg.acc && cfg.acc.includes('necklace')) {
        const ng = new THREE.Group();
        const chain = M(new THREE.TorusGeometry(H * 0.06, H * 0.008, 8, 28), metalM2, 0, -H * 0.015, H * 0.01); chain.rotation.x = Math.PI / 2 - 0.5; ng.add(chain);
        ng.add(M(new THREE.OctahedronGeometry(H * 0.02), physMat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, -H * 0.06, H * 0.065));
        const wrap = new THREE.Group(); wrap.position.copy(neckPos); wrap.add(ng);
        attachTo(neckBone || headBone, wrap, neckPos);
        ng.traverse(o => { o.userData.nodeId = 'necklace'; });
        groups.necklace = ng;
      }
      /* watch on left wrist */
      if (cfg.acc && cfg.acc.includes('watch') && foreL && handL) {
        const hp3 = new THREE.Vector3(); handL.getWorldPosition(hp3);
        const ep = new THREE.Vector3(); foreL.getWorldPosition(ep);
        const dir = hp3.clone().sub(ep).normalize();
        const wg = new THREE.Group();
        const bandW = M(new THREE.TorusGeometry(H * 0.026, H * 0.009, 10, 20), metalM2, 0, 0, 0);
        wg.add(bandW);
        const face = M(new THREE.CylinderGeometry(H * 0.02, H * 0.02, H * 0.008, 16), physMat('#0f172a', cfg, { noEmissive: true }), 0, H * 0.026, 0);
        wg.add(face);
        const wrap = new THREE.Group(); wrap.position.copy(hp3);
        wrap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.lengthSq() ? dir : new THREE.Vector3(0, 1, 0));
        wrap.add(wg); attachTo(foreL, wrap, hp3);
        wg.traverse(o => { o.userData.nodeId = 'watch'; });
        groups.watch = wg;
      }
      /* gloves: dark spheres over hands */
      if (cfg.gloves) {
        const gm2 = physMat('#1f2937', cfg, { noEmissive: true, roughness: 0.6 });
        [[handL, 'gloveL'], [handR, 'gloveR']].forEach(([hb]) => {
          if (!hb) return;
          const p = new THREE.Vector3(); hb.getWorldPosition(p);
          const sph = M(new THREE.SphereGeometry(H * 0.035, 14, 10), gm2, 0, 0, 0);
          const wrap = new THREE.Group(); wrap.position.copy(p); wrap.add(sph);
          attachTo(hb, wrap, p);
        });
      }
      /* bag at hip */
      if (cfg.acc && cfg.acc.includes('bag') && hipsBone) {
        const hp4 = new THREE.Vector3(); hipsBone.getWorldPosition(hp4);
        const bm = physMat(cfg.bagColor || '#92400e', cfg);
        const bg3 = new THREE.Group();
        bg3.add(M(new THREE.BoxGeometry(H * 0.11, H * 0.13, H * 0.05), bm, H * 0.17, -H * 0.1, 0));
        bg3.add(M(new THREE.BoxGeometry(H * 0.115, H * 0.045, H * 0.055), darkM2, H * 0.17, -H * 0.045, 0));
        bg3.add(M(new THREE.BoxGeometry(H * 0.035, H * 0.025, H * 0.012), metalM2, H * 0.17, -H * 0.08, H * 0.03));
        const wrap = new THREE.Group(); wrap.position.copy(hp4); wrap.add(bg3); wrap.userData.tearable = true;
        attachTo(hipsBone, wrap, hp4);
        bg3.traverse(o => { o.userData.nodeId = 'bag'; });
        groups.bag = bg3; groups.bagWrap = wrap;
      }
      /* headwear + jewellery on head */
      function addHeadAcc(kind) {
        const g = new THREE.Group();
        if (kind === 'headphones') {
          const band = M(new THREE.TorusGeometry(headR * 1.12, headR * 0.13, 10, 24, Math.PI), darkM2, 0, headR * 0.25, 0); g.add(band);
          [-1, 1].forEach(s => {
            const cup = M(new THREE.CylinderGeometry(headR * 0.34, headR * 0.34, headR * 0.24, 18), darkM2, s * headR * 1.12, 0, 0); cup.rotation.z = Math.PI / 2; g.add(cup);
            const pad = M(new THREE.CylinderGeometry(headR * 0.2, headR * 0.2, headR * 0.08, 16), physMat('#22d3ee', cfg, { emissive: '#22d3ee' }), s * headR * 1.24, 0, 0); pad.rotation.z = Math.PI / 2; g.add(pad);
          });
        }
        if (kind === 'glasses' || kind === 'sunglasses') {
          const gm3 = kind === 'glasses' ? darkM2 : physMat('#111827', cfg, { noEmissive: true, roughness: 0.15 });
          [-1, 1].forEach(s => g.add(M(new THREE.TorusGeometry(headR * 0.27, headR * 0.05, 8, 20), gm3, s * headR * 0.4, headR * 0.12, headR * 0.95)));
          g.add(M(new THREE.BoxGeometry(headR * 0.34, headR * 0.08, headR * 0.08), gm3, 0, headR * 0.16, headR * 0.95));
        }
        if (kind === 'cap') {
          g.add(M(new THREE.SphereGeometry(headR * 1.12, 24, 14, 0, Math.PI * 2, 0, 1.35), physMat(cfg.outfitColor, cfg), 0, headR * 0.35, 0));
          const brim = M(new THREE.CylinderGeometry(headR * 0.6, headR * 0.68, headR * 0.09, 20), physMat(cfg.outfitColor, cfg), 0, headR * 0.72, headR * 1.0);
          brim.scale.set(1, 1, 1.35); g.add(brim);
        }
        if (kind === 'crown') {
          g.add(M(new THREE.CylinderGeometry(headR * 0.72, headR * 0.8, headR * 0.42, 8), metalM2, 0, headR * 0.95, 0));
          for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(M(new THREE.ConeGeometry(headR * 0.14, headR * 0.4, 4), metalM2, Math.cos(a) * headR * 0.68, headR * 1.32, Math.sin(a) * headR * 0.68)); }
          g.add(M(new THREE.OctahedronGeometry(headR * 0.16), physMat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, headR * 0.95, headR * 0.78));
        }
        if (kind === 'bow') {
          [-1, 1].forEach(s => { const b = M(new THREE.ConeGeometry(headR * 0.26, headR * 0.58, 4), physMat('#ec4899', cfg), s * headR * 0.34, headR * 1.05, headR * 0.3); b.rotation.z = s * -Math.PI / 2.3; g.add(b); });
          g.add(M(new THREE.SphereGeometry(headR * 0.16, 12, 10), physMat('#ec4899', cfg), 0, headR * 1.05, headR * 0.34));
        }
        if (kind === 'antenna') {
          g.add(M(new THREE.CylinderGeometry(headR * 0.06, headR * 0.06, headR * 0.9, 8), physMat('#94a3b8', cfg, { noEmissive: true }), 0, headR * 1.3, 0));
          g.add(M(new THREE.SphereGeometry(headR * 0.2, 14, 12), physMat('#22d3ee', cfg, { emissive: '#22d3ee' }), 0, headR * 1.82, 0));
        }
        if (kind === 'earrings') {
          [-1, 1].forEach(s => {
            const e = M(new THREE.TorusGeometry(headR * 0.15, headR * 0.045, 8, 18), metalM2, s * headR * 1.02, -headR * 0.3, 0); e.rotation.y = Math.PI / 2; g.add(e);
            g.add(M(new THREE.SphereGeometry(headR * 0.09, 10, 8), metalM2, s * headR * 1.02, -headR * 0.48, 0));
          });
        }
        const wrap = new THREE.Group(); wrap.position.copy(headC); wrap.add(g); wrap.userData.tearable = true;
        attachTo(headBone, wrap, headC);
        g.traverse(o => { o.userData.nodeId = kind; });
        return { g, wrap };
      }
      const accKinds = [...new Set([cfg.accessory && cfg.accessory !== 'none' ? cfg.accessory : null, ...(cfg.acc || [])].filter(k => ['headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna', 'earrings'].includes(k)))];
      accKinds.forEach(k => { const r = addHeadAcc(k); groups[k] = r.g; groups[k + 'Wrap'] = r.wrap; });

      /* skirt: flared cone at hips */
      if (cfg.bottomStyle === 'skirt' && hipsBone) {
        const hp6 = new THREE.Vector3(); hipsBone.getWorldPosition(hp6);
        const sk = M(new THREE.ConeGeometry(H * 0.16, H * 0.22, 24, 1, true), physMat(cfg.bottomColor || '#334155', cfg), 0, -H * 0.08, 0);
        sk.material.side = THREE.DoubleSide;
        const wrap = new THREE.Group(); wrap.position.copy(hp6); wrap.add(sk); wrap.userData.tearable = true;
        attachTo(hipsBone, wrap, hp6);
        sk.traverse(o => { o.userData.nodeId = 'skirt'; });
        groups.skirt = sk; groups.skirtWrap = wrap;
      }
      /* prop in right hand */
      if (cfg.prop && cfg.prop !== 'none' && handR) {
        const hp5 = new THREE.Vector3(); handR.getWorldPosition(hp5);
        const g = new THREE.Group();
        const propM3 = physMat('#334155', cfg);
        if (cfg.prop === 'mic') { g.add(M(new THREE.CylinderGeometry(H * 0.008, H * 0.011, H * 0.09, 10), propM3, 0, -H * 0.03, 0)); g.add(M(new THREE.SphereGeometry(H * 0.024, 16, 12), physMat('#64748b', cfg), 0, H * 0.035, 0)); }
        if (cfg.prop === 'gamepad') { g.add(M(new THREE.BoxGeometry(H * 0.09, H * 0.045, H * 0.028), physMat('#7c3aed', cfg), 0, 0, 0)); g.add(M(new THREE.SphereGeometry(H * 0.012, 10, 8), physMat('#22d3ee', cfg, { emissive: '#22d3ee' }), -H * 0.025, H * 0.005, H * 0.018)); }
        if (cfg.prop === 'camera') { g.add(M(new THREE.BoxGeometry(H * 0.09, H * 0.06, H * 0.045), physMat('#111827', cfg), 0, 0, 0)); const lens = M(new THREE.CylinderGeometry(H * 0.026, H * 0.03, H * 0.035, 18), physMat('#0f172a', cfg, { roughness: 0.15 }), 0, 0, H * 0.04); lens.rotation.x = Math.PI / 2; g.add(lens); }
        if (cfg.prop === 'sword') { g.add(M(new THREE.BoxGeometry(H * 0.025, H * 0.24, H * 0.007), physMat('#cbd5e1', cfg, { roughness: 0.2, metalness: 0.9 }), 0, H * 0.16, 0)); g.add(M(new THREE.BoxGeometry(H * 0.085, H * 0.018, H * 0.018), metalM2, 0, H * 0.035, 0)); g.add(M(new THREE.CylinderGeometry(H * 0.01, H * 0.01, H * 0.07, 10), physMat('#78350f', cfg), 0, -H * 0.005, 0)); }
        if (cfg.prop === 'star') { const st = M(new THREE.OctahedronGeometry(H * 0.05), physMat('#facc15', cfg, { emissive: '#facc15' }), 0, H * 0.045, 0); st.scale.set(1, 1.3, 0.5); g.add(st); }
        if (cfg.prop === 'skateboard') {
          g.add(M(new THREE.BoxGeometry(H * 0.24, H * 0.018, H * 0.075), physMat('#dc2626', cfg), 0, -H * 0.08, H * 0.03));
          [-H * 0.08, H * 0.08].forEach(wx => g.add(M(new THREE.SphereGeometry(H * 0.02, 12, 10), darkM2, wx, -H * 0.1, H * 0.03)));
        }
        const wrap = new THREE.Group(); wrap.position.copy(hp5); wrap.add(g); wrap.userData.tearable = true;
        attachTo(handR, wrap, hp5);
        if (cfg.prop === 'sword') g.rotation.z = 0.4;
        g.traverse(o => { o.userData.nodeId = 'prop'; });
        groups.prop = g; groups.propWrap = wrap;
      }
      return groups;
    }

    function rebuild(c) {
      const token = ++buildToken;
      const wantedMk = modelFor(c);
      const mk = templates[wantedMk] ? wantedMk : (templates.female ? 'female' : templates.male ? 'male' : templates.robot ? 'robot' : null);
      if (!templatesReady || !mk) return;
      if (char) {
        scene.remove(char);
        char.traverse(o => { if (o.isMesh && o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => mm.dispose && mm.dispose()); } });
      }
      const tpl = templates[mk];
      const modelRoot = skeletonClone(tpl.scene);
      const wrap = new THREE.Group();
      wrap.add(modelRoot);
      char = wrap;
      scene.add(char);
      rig = collectRig(modelRoot);
      Object.keys(bindData).forEach(k => delete bindData[k]);
      Object.entries(rig).forEach(([id, bone]) => { bindData[id] = { rot: bone.rotation.clone(), pos: bone.position.clone(), scale: bone.scale.clone() }; });
      styleMaterials(modelRoot, c, mk);
      char.scale.setScalar(1);
      const attached = buildAttachments(modelRoot, rig, c, mk);
      // node map: canonical bones + accessory groups
      nodeMap = { root: char };
      const alias = { head: rig.head, neck: rig.neck, torso: rig.chest || rig.torso || rig.spineLow, hips: rig.hips, armL: rig.armL, foreL: rig.foreL, handL: rig.handL, armR: rig.armR, foreR: rig.foreR, handR: rig.handR, legL: rig.legL, shinL: rig.shinL, legR: rig.legR, shinR: rig.shinR };
      Object.entries(alias).forEach(([k, v]) => { if (v) { nodeMap[k] = v; v.userData.nodeId = k; } });
      if (rig.torso) { nodeMap.torso = rig.torso; rig.torso.userData.nodeId = 'torso'; }
      if (rig.chest && !nodeMap.torso) nodeMap.torso = rig.chest;
      ['hair', 'cape', 'belt', 'scarf', 'bag', 'prop', 'necklace', 'watch'].forEach(k => { if (attached[k]) nodeMap[k] = attached[k]; });
      if (attached.capeWrap) nodeMap.cape = attached.capeWrap;
      if (attached.beltWrap) nodeMap.belt = attached.beltWrap;
      if (attached.scarfWrap) nodeMap.scarf = attached.scarfWrap;
      if (attached.bagWrap) nodeMap.bag = attached.bagWrap;
      if (attached.propWrap) nodeMap.prop = attached.propWrap;
      if (attached.hairWrap) nodeMap.hair = attached.hairWrap;
      // jacket visual: open panels over torso + sleeves on upper arms
      if (c.jacket && rig.torso) {
        const jacketBox = new THREE.Box3().setFromObject(modelRoot);
        const H = Math.max(0.5, jacketBox.max.y - jacketBox.min.y);
        const jm = physMat(c.jacketColor || '#111827', c);
        const tp2 = new THREE.Vector3(); rig.torso.getWorldPosition(tp2);
        const jg = new THREE.Group();
        [-1, 1].forEach(sd => {
          const panel = M(new THREE.BoxGeometry(H * 0.045, H * 0.3, H * 0.12), jm, sd * H * 0.11, -H * 0.08, H * 0.02);
          panel.rotation.z = -sd * 0.12; jg.add(panel);
          const sleeve = M(new THREE.CapsuleGeometry(H * 0.038, H * 0.13, 5, 12), jm, sd * H * 0.21, -H * 0.1, 0);
          sleeve.rotation.z = sd * 0.25; jg.add(sleeve);
        });
        const jWrap = new THREE.Group(); jWrap.position.copy(tp2); jWrap.add(jg); jWrap.userData.tearable = true;
        attachTo(rig.torso, jWrap, tp2);
        jg.traverse(o => { o.userData.nodeId = 'jacket'; });
        attached.jacket = jg; attached.jacketWrap = jWrap;
        nodeMap.jacket = jWrap;
      }
      if (c.hairStyle && c.hairStyle !== 'bald' && !nodeMap.hair) { /* hair group exists via attachments */ }
      Object.entries(nodeMap).forEach(([id, o]) => { if (o) o.userData.nodeId = id; });
      // normalise: scale model so the skinned mesh spans ~1.8 units on the floor (robust vs clip binds)
      { const hb = new THREE.Box3().setFromObject(modelRoot); const h0 = Math.max(0.001, hb.max.y - hb.min.y); const k = 1.8 / h0; modelRoot.scale.setScalar(k); char.position.y = -hb.min.y * k; }
      // base xforms (for root/light reset + bone reference)
      Object.entries(nodeMap).forEach(([id, o]) => { if (o && o.position && (id === 'root' || id === 'lighting')) baseXforms[id] = { p: o.position.toArray(), r: o.rotation.toArray(), s: o.scale.toArray() }; });
      // mixer + clips
      mixer = new THREE.AnimationMixer(modelRoot);
      clipActions = {};
      (tpl.animations || []).forEach(clip => { clipActions[clip.name] = mixer.clipAction(clip); });
      curClipName = null; modelKey = mk;
      char.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.wireframe = stateRef.current.wireframe); });
      if (token !== buildToken) return;
    }

    function desiredClip(cfg) {
      const mk = modelFor(cfg);
      const map = CLIP_MAP[mk] || {};
      return map[cfg.pose] || null;
    }

    let reactAdd = {};
    function applyRigFrame(cfg, dt) {
      if (!rig || !char) return;
      const clipName = desiredClip(cfg);
      // switch clips
      if (clipName !== curClipName) {
        Object.values(clipActions).forEach(a => { if (a !== (clipName && clipActions[clipName])) a.fadeOut(0.25); });
        if (clipName && clipActions[clipName]) { const a = clipActions[clipName]; a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).fadeIn(0.25).play(); }
        curClipName = clipName;
      }
      const hasClip = !!(clipName && clipActions[clipName]);
      if (mixer && hasClip) mixer.update(dt);
      const t = performance.now() / 1000;
      const { offsets, hipsY } = hasClip ? { offsets: {}, hipsY: 0 } : poseOffsets(cfg.pose, t);
      const rigCfg = cfg.rig || {};
      const add = (bone, x, y, z) => { if (!bone) return; bone.rotation.x += x; bone.rotation.y += y; bone.rotation.z += z; };
      const base = (id) => { const b = rig[id]; const bd = bindData[id]; if (!b || !bd) return null; return { bone: b, bd }; };
      // procedural base (only without clip)
      if (!hasClip) {
        Object.entries(rig).forEach(([id, bone]) => {
          const bd = bindData[id]; if (!bd) return;
          const po = offsets[id] || [0, 0, 0];
          bone.rotation.set(bd.rot.x + po[0], bd.rot.y + po[1], bd.rot.z + po[2]);
          bone.userData.baseRot = bone.rotation.clone();
        });
      } else {
        Object.entries(rig).forEach(([id, bone]) => { bone.userData.baseRot = bone.rotation.clone(); });
      }
      // rig sliders (canonical)
      const R = (id, x, y, z) => { const e = base(id); if (e) add(e.bone, x, y, z); };
      R('head', 0, rigCfg.headTurn || 0, rigCfg.headTilt || 0);
      R('neck', 0, (rigCfg.headTurn || 0) * 0.4, (rigCfg.headTilt || 0) * 0.4);
      R('armL', 0, 0, rigCfg.armL || 0); R('armR', 0, 0, rigCfg.armR || 0);
      R('shoulderL', 0, 0, (rigCfg.armL || 0) * 0.3); R('shoulderR', 0, 0, (rigCfg.armR || 0) * 0.3);
      R('torso', rigCfg.spineBend || 0, 0, (rigCfg.spineBend || 0) * 0.4);
      R('chest', (rigCfg.spineBend || 0) * 0.6, 0, (rigCfg.spineBend || 0) * 0.25);
      R('legL', (rigCfg.crouch || 0) * 0.7, 0, rigCfg.legSpread || 0);
      R('legR', (rigCfg.crouch || 0) * 0.7, 0, -(rigCfg.legSpread || 0));
      R('shinL', -(rigCfg.crouch || 0) * 0.9, 0, 0);
      R('shinR', -(rigCfg.crouch || 0) * 0.9, 0, 0);
      // reaction additive offsets
      Object.entries(reactAdd).forEach(([id, v]) => R(id, v[0], v[1], v[2]));
      // hips bob / crouch depth
      const hips = base('hips');
      if (hips) {
        hips.bone.position.set(hips.bd.pos.x, hips.bd.pos.y + hipsY - (rigCfg.crouch || 0) * 0.16, hips.bd.pos.z);
        hips.bone.userData.basePos = hips.bone.position.clone();
      }
      // user gizmo offsets (bones)
      Object.entries(userXform).forEach(([id, ux]) => {
        const b = rig[id]; if (!b) return;
        if (ux.rotOff) { b.rotation.x += ux.rotOff.x; b.rotation.y += ux.rotOff.y; b.rotation.z += ux.rotOff.z; }
        if (ux.posOff) { b.position.x += ux.posOff.x; b.position.y += ux.posOff.y; b.position.z += ux.posOff.z; }
      });
      // compose scales: proportions (bind × sculpt × species) × user × physics/reaction head
      const sp = cfg.species;
      const headMul = sp === 'chibi' ? [1.45, 1.45, 1.45] : sp === 'alien' ? [0.92, 1.3, 0.95] : sp === 'creature' ? [1.18, 0.95, 1] : sp === 'fox' ? [1, 0.95, 1.05] : [1, 1, 1];
      const setScale = (id, mx, my, mz) => {
        const b = rig[id]; const bd = bindData[id]; if (!b || !bd) return;
        const ux = (userXform[id] && userXform[id].scaleMul) || { x: 1, y: 1, z: 1 };
        b.scale.set(bd.scale.x * mx * ux.x, bd.scale.y * my * ux.y, bd.scale.z * mz * ux.z);
      };
      const hsF = (cfg.headScale || 1) * headPhysFactor * headReactFactor;
      setScale('head', headMul[0] * hsF, headMul[1] * hsF, headMul[2] * hsF);
      setScale('neck', 1, 1, 1);
      const limb = cfg.limb || 1;
      ['armL', 'armR', 'foreL', 'foreR'].forEach(id => setScale(id, limb, 1, limb));
      ['legL', 'legR', 'shinL', 'shinR'].forEach(id => setScale(id, limb, 1, limb));
      const sh = cfg.shoulder || 1;
      setScale('torso', (cfg.belly || 1) * Math.sqrt(sh), cfg.chest || 1, (cfg.belly || 1));
      setScale('chest', (cfg.belly || 1) * (0.75 + 0.25 * (cfg.chest || 1)) * Math.sqrt(sh), 1, (cfg.belly || 1));
      setScale('spineLow', cfg.belly || 1, 1, cfg.belly || 1);
      if (sp === 'chibi') { setScale('armL', limb * 1.2, 0.8, limb * 1.2); setScale('armR', limb * 1.2, 0.8, limb * 1.2); }
    }

    function applyQuality(q) {
      const pr = q === 'ultra' ? Math.min(window.devicePixelRatio || 1, 2.5) : q === 'draft' ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pr);
      const ss = q === 'ultra' ? 2048 : q === 'draft' ? 512 : 1024;
      lightGroup.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.shadow.mapSize.set(ss, ss); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } } });
      if (composer) composer.setPixelRatio(pr);
      resize();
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
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinchD) orbit.radius = THREE.MathUtils.clamp(orbit.radius * (pinchD / d), 2.2, 14); pinchD = d; return; }
      if (!dragging) return;
      orbit.theta -= (e.clientX - lx) * 0.008;
      orbit.phi = THREE.MathUtils.clamp(orbit.phi - (e.clientY - ly) * 0.006, 0.15, Math.PI - 0.25);
      lx = e.clientX; ly = e.clientY;
    });
    const up = e => { pointers.delete(e.pointerId); pinchD = 0; if (!pointers.size) { dragging = false; el.style.cursor = 'grab'; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); orbit.radius = THREE.MathUtils.clamp(orbit.radius + e.deltaY * 0.01, 2.2, 14); }, { passive: false });

    /* particles/sprites/falling */
    const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const rg = g.createRadialGradient(32, 32, 2, 32, 32, 30); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const bursts = [], sprites = [], falling = [];
    function burst(pos, colorHex) {
      const n = 42, geo = new THREE.BufferGeometry();
      const arr = new Float32Array(n * 3), vel = [];
      for (let i = 0; i < n; i++) { arr.set([pos.x, pos.y, pos.z], i * 3); const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), sp = 0.8 + Math.random() * 1.8; vel.push([sp * Math.sin(ph) * Math.cos(th), sp * Math.cos(ph) + 0.8, sp * Math.sin(ph) * Math.sin(th)]); }
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: new THREE.Color(colorHex), size: 0.07, map: softTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      scene.add(pts); bursts.push({ pts, vel, t0: performance.now() });
    }
    function emojiSprite(emoji, pos) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d'); g.font = '92px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, 64, 70);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
      sp.position.copy(pos).add(new THREE.Vector3(0, 0.3, 0)); sp.scale.setScalar(0.45);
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
        s.sp.position.y += dt * 0.7; s.sp.scale.setScalar(0.45 + k * 0.25); s.sp.material.opacity = 1 - k;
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

    /* physics */
    const springs = { squash: { x: 0, v: 0 }, bounce: { x: 0, v: 0 } };
    const PHYS_PRESETS = { natural: { k: 90, d: 9 }, cartoon: { k: 60, d: 5 }, firm: { k: 170, d: 17 }, jelly: { k: 45, d: 3.5 } };
    function springStep(s, dt, preset) { const p = PHYS_PRESETS[preset] || PHYS_PRESETS.natural; const a = -p.k * s.x - p.d * s.v; s.v += a * dt; s.x += s.v * dt; }
    function impulse(mag = 1) { springs.squash.v += 3.2 * mag; springs.bounce.v += 4.2 * mag; }
    function applyPhysics(dt) {
      const cfg = stateRef.current.cfg;
      springStep(springs.squash, dt, cfg.physics); springStep(springs.bounce, dt, cfg.physics);
      const jig = cfg.jiggle != null ? cfg.jiggle : 1, bnc = cfg.bounce != null ? cfg.bounce : 1;
      const sq = THREE.MathUtils.clamp(springs.squash.x, -0.6, 0.6) * jig;
      headPhysFactor = 1 + sq * 0.08;
      hipsBounceOff = THREE.MathUtils.clamp(springs.bounce.x, -0.7, 0.7) * bnc * 0.045;
    }

    /* reactions + tear */
    const raycaster = new THREE.Raycaster();
    let reaction = null, popStart = 0, lastStyleKey = '';
    function worldPosOf(obj) { const v = new THREE.Vector3(); obj.getWorldPosition(v); return v; }
    function tearableGroup() {
      const order = ['capeWrap', 'beltWrap', 'scarfWrap', 'bagWrap', 'hairWrap', 'propWrap'];
      for (const k of order) { const g = nodeMap[k.replace('Wrap', '')]; if (g && nodeMap[k] && !nodeMap[k].userData.torn) return nodeMap[k]; }
      // also check wraps stored on nodeMap by wrap keys
      for (const id of ['cape', 'belt', 'scarf', 'bag', 'hair', 'prop']) { const g = nodeMap[id]; if (g && g.userData.tearable && !g.userData.torn) return g; }
      return null;
    }
    function tearObject(rootObj) {
      if (!rootObj || rootObj.userData.torn) return false;
      const clone = rootObj.clone(true);
      clone.traverse(o => { if (o.isMesh) { o.castShadow = true; if (o.material && o.material.clone) o.material = o.material.clone(); } });
      const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3();
      rootObj.getWorldPosition(wp); rootObj.getWorldQuaternion(wq); rootObj.getWorldScale(ws);
      clone.position.copy(wp); clone.quaternion.copy(wq); clone.scale.copy(ws); clone.userData.nodeId = undefined;
      scene.add(clone);
      falling.push({ obj: clone, vel: new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.5, 0.4), spin: { x: 2 + Math.random() * 3, z: (Math.random() - 0.5) * 4 }, life: 3 });
      rootObj.visible = false; rootObj.userData.torn = true;
      burst(wp, '#fca5a5');
      return true;
    }
    function triggerReaction(kind) {
      const now = performance.now();
      if (kind === 'tear') {
        const g = tearableGroup();
        reaction = { kind: 'poke', start: now };
        if (g && tearObject(g)) { emojiSprite('✂️', worldPosOf(g)); setTouchLabel('✂️ Item torn off! Change style to restore.'); }
        else setTouchLabel('Nothing left to tear — toggle items in the inspector 👕');
        impulse(0.8); return;
      }
      reaction = { kind, start: now };
      impulse(kind === 'hop' ? 1.3 : 0.9);
      const anchor = rig.head || char;
      if (anchor) { const p = worldPosOf(anchor); burst(p, REACT[kind].tint); emojiSprite(REACT[kind].emoji, p); }
      const labels = { poke: '💖 Poke! Squishy!', tickle: '😆 Tickle tickle!', hug: '🫶 Hug received!', hop: '⭐ Boing!', wave: '👋 Hello there!', spin: '✨ Wheee!' };
      setTouchLabel(labels[kind] || '💖');
    }
    function applyReaction(now) {
      if (!char) return;
      const cfg = stateRef.current.cfg;
      let rotY = 0;
      reactAdd = {};
      headReactFactor = 1;
      const styleKey = `${cfg.outfit}|${cfg.species}|${cfg.model}|${cfg.finish}|${cfg.hairStyle}`;
      if (lastStyleKey && styleKey !== lastStyleKey) popStart = now;
      lastStyleKey = styleKey;
      const pk = popStart ? (now - popStart) / 600 : 2;
      if (pk < 1) { const e = 1 - Math.pow(1 - pk, 3); rotY += e * Math.PI * 2; const sq = Math.sin(pk * Math.PI) * 0.08; char.scale.set(cfg.height * (1 + sq), cfg.height * (1 - sq), cfg.height * (1 + sq)); }
      else char.scale.setScalar(cfg.height * (cfg.species === 'chibi' ? 0.84 : 1));
      if (reaction) {
        const R = REACT[reaction.kind], el2 = now - reaction.start, k = el2 / R.dur;
        if (k >= 1) { reaction = null; }
        else {
          const env = Math.sin(Math.PI * Math.min(1, k));
          if (reaction.kind === 'poke') headReactFactor = 1 + env * 0.14;
          if (reaction.kind === 'tickle') { reactAdd.torso = [0, 0, Math.sin(el2 * 0.045) * 0.09 * (1 - k)]; reactAdd.head = [0, 0, Math.sin(el2 * 0.06) * 0.1 * (1 - k)]; }
          if (reaction.kind === 'hug') { reactAdd.armL = [0, 0, env * 1.1]; reactAdd.armR = [0, 0, -env * 1.1]; reactAdd.foreL = [-env * 1.2, 0, 0]; reactAdd.foreR = [-env * 1.2, 0, 0]; reactAdd.head = [0, 0, env * 0.14]; }
          if (reaction.kind === 'hop') hipsBounceOff += env * 0.16;
          if (reaction.kind === 'wave') { reactAdd.armR = [0, 0, -2.2 + Math.sin(el2 * 0.012) * 0.5]; reactAdd.foreR = [0, 0, Math.sin(el2 * 0.02) * 0.4]; }
          if (reaction.kind === 'spin') rotY += (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
        }
      }
      char.rotation.y = rotY + userRootRotY;
    }
    el.addEventListener('pointerup', e => {
      if ((tc && tc.dragging) || !char || !rig) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = el.getBoundingClientRect();
      const nd = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(nd, camera);
      const hits = raycaster.intersectObject(char, true);
      if (!hits.length) return;
      let o = hits[0].object;
      while (o && !o.userData.nodeId) o = o.parent;
      if (o && o.userData.nodeId) setSelNode(o.userData.nodeId);
      const p = hits[0].point;
      if (stateRef.current.cfg.tearMode) {
        let t = hits[0].object;
        while (t && !t.userData.tearable) t = t.parent;
        if (t && tearObject(t)) { setTouchLabel('✂️ Torn!'); emojiSprite('✂️', p); impulse(0.7); reaction = { kind: 'poke', start: performance.now() }; return; }
      }
      burst(p, '#f9a8d4');
      const part = o ? o.userData.nodeId : '';
      const map = { head: 'poke', torso: 'tickle', hips: 'hop', armL: 'wave', armR: 'wave', foreL: 'wave', foreR: 'wave', legL: 'hop', legR: 'hop', shinL: 'hop', shinR: 'hop' };
      const kind = map[part] || 'poke';
      reaction = { kind, start: performance.now() };
      impulse(0.85);
      emojiSprite(REACT[kind].emoji, p);
      setTouchLabel(`${REACT[kind].emoji} Tap: ${part || 'body'} — ${kind}!`);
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
        if (id === 'root') { userRootRotY = 0; if (char) char.position.set(0, 0, 0); delete userXform.root; return; }
        if (id === 'lighting') { const b = baseXforms.lighting; if (b) { lightGroup.position.fromArray(b.p); lightGroup.rotation.fromArray(b.r); } delete userXform.lighting; return; }
        delete userXform[id];
        const bd = bindData[id]; const bone = rig[id];
        if (bone && bd) { bone.rotation.copy(bd.rot); bone.position.copy(bd.pos); bone.scale.copy(bd.scale); }
      },
      resetAllNodes() { Object.keys(userXform).forEach(id => apiRef.current.resetNode(id)); userRootRotY = 0; if (char) char.position.set(0, 0, 0); },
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

    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(800, 600), 0, 0.55, 0.82);
      composer.addPass(bloomPass);
      bokehPass = new BokehPass(scene, camera, { focus: 4.6, aperture: 0.0009, maxblur: 0.008 });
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
        if (id === 'root') { userRootRotY = o.rotation.y; userXform.root = { posOff: o.position.clone(), rotOff: new THREE.Euler(0, o.rotation.y, 0), scaleMul: o.scale.clone().divide(new THREE.Vector3(1, 1, 1)) }; return; }
        if (id === 'lighting') { userXform.lighting = { posOff: o.position.clone(), rotOff: o.rotation.clone(), scaleMul: o.scale.clone() }; return; }
        const bone = rig[id]; const bd = bindData[id];
        if (!bone || !bd) return;
        const baseRot = bone.userData.baseRot || bd.rot;
        const basePos = bone.userData.basePos || bd.pos;
        const bdScale = bd.scale;
        userXform[id] = {
          rotOff: new THREE.Euler(bone.rotation.x - baseRot.x, bone.rotation.y - baseRot.y, bone.rotation.z - baseRot.z),
          posOff: bone.position.clone().sub(basePos),
          scaleMul: new THREE.Vector3(bone.scale.x / Math.max(0.0001, bdScale.x), bone.scale.y / Math.max(0.0001, bdScale.y), bone.scale.z / Math.max(0.0001, bdScale.z)),
        };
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
      const rig2 = {};
      Object.keys(a.rig || {}).forEach(key => { rig2[key] = L(a.rig[key] || 0, b.rig[key] != null ? b.rig[key] : (a.rig[key] || 0)); });
      return { rig: rig2, root: { p: [0, 1, 2].map(i => L(a.root.p[i], b.root.p[i])), ry: L(a.root.ry || 0, b.root.ry || 0) } };
    }

    applyLights(stateRef.current.cfg.light);
    applyQuality(stateRef.current.cfg.quality);

    let raf = 0, last = performance.now(), lastCfg = '';
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const st = stateRef.current;
      if (templatesReady) {
        const cfgKey = JSON.stringify(st.cfg) + '|' + st.wireframe + '|' + st.showGround;
        if (cfgKey !== lastCfg) {
          lastCfg = cfgKey;
          rebuild(st.cfg); applyLights(st.cfg.light); applyQuality(st.cfg.quality);
          scene.environment = st.cfg.envMap ? envTex : null;
          scene.background = new THREE.Color(st.cfg.backdrop);
          if (scene.fog) scene.fog.color = new THREE.Color(st.cfg.backdrop);
          ground.visible = st.showGround;
        }
      }
      renderer.toneMappingExposure = st.cfg.exposure != null ? st.cfg.exposure : 1.1;
      if ((st.turntable || st.cfg.pose === 'spin') && !dragging && !(tc && tc.dragging)) orbit.theta += dt * (st.cfg.pose === 'spin' ? 1.6 : 0.55);
      if (st.playing) { let nt = st.tlTime + dt; if (nt > TL_DUR) nt = 0; stateRef.current.tlTime = nt; if (!loop._lt || Math.abs(nt - loop._lt) > 0.03) { loop._lt = nt; setTlTime(nt); } }
      let effCfg = st.cfg;
      const ki = keysAt(st.tlTime);
      if (ki && char) { effCfg = { ...st.cfg, rig: ki.rig }; char.position.set(ki.root.p[0], ki.root.p[1], ki.root.p[2]); userRootRotY = ki.root.ry || 0; }
      applyReaction(now);
      applyPhysics(dt);
      if (char && rig) {
        applyRigFrame(effCfg, dt);
        if (rig.hips) rig.hips.position.y += hipsBounceOff;
      }
      updateFx(now, dt);
      if (tc) {
        const gk = st.selNode + '|' + st.gizmoMode + '|' + st.gizmoSpace + '|' + st.gizmoOn;
        if (gk !== loop._gk) { loop._gk = gk; tc.setMode(st.gizmoMode); tc.setSpace(st.gizmoSpace); tc.visible = !!st.gizmoOn; tc.enabled = !!st.gizmoOn; const o = st.selNode === 'lighting' ? lightGroup : (nodeMap[st.selNode] || char); if (st.gizmoOn && o) tc.attach(o); else { try { tc.detach(); } catch (e) {} } }
      }
      if (char && st.selNode) { const so = st.selNode === 'lighting' ? lightGroup : (nodeMap[st.selNode] || char); if (so) { selBox.visible = st.selNode !== 'lighting'; selBox.box.setFromObject(so); } else selBox.visible = false; }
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
  const saveCast = () => { const list = [{ ...cfg, id: Date.now() }, ...cast].slice(0, 24); setCast(list); try { localStorage.setItem('lively_cast3d_v8', JSON.stringify(list)); } catch {} say(`Saved “${cfg.name}” to 3D cast`); };
  const aiGenerate3D = async () => {
    if (aiBusy) return;
    const prompt = (aiPrompt || '').trim() || randomScenePrompt();
    setAiPrompt(prompt); setAiBusy(true);
    setAiNote('AI Director is analysing the prompt, casting the rigged model, styling wardrobe/pose and applying a safe visible camera + lighting setup…');
    await new Promise(r => setTimeout(r, 650));
    const text = prompt.toLowerCase(); const plan = directScene(prompt);
    const has = (...ws) => ws.some(w => text.includes(w));
    const colorMap = { cyan: '#22d3ee', pink: '#ec4899', purple: '#7c3aed', violet: '#7c3aed', gold: '#f5c451', yellow: '#facc15', red: '#dc2626', green: '#16a34a', blue: '#2563eb', orange: '#fb923c', black: '#111827', white: '#f8fafc', silver: '#cbd5e1' };
    const colorName = Object.keys(colorMap).find(c => has(c)) || 'violet';
    const mainColor = colorMap[colorName];
    let model = 'female', species = 'human';
    if (has('robot', 'cyborg', 'android', 'mech', 'bot')) { model = 'robot'; species = 'robot'; }
    else if (has('fox', 'werefox')) { species = 'fox'; model = has('male', 'man', 'boy') ? 'male' : 'female'; }
    else if (has('alien')) { species = 'alien'; model = 'female'; }
    else if (has('creature', 'monster', 'cat', 'bunny')) { species = 'creature'; model = 'female'; }
    else if (has('chibi', 'cute', 'kawaii')) { species = 'chibi'; model = 'female'; }
    if (has('male', 'man ', 'boy', 'king', 'knight')) model = model === 'robot' ? 'robot' : 'male';
    if (has('female', 'woman', 'girl', 'queen', 'princess')) model = model === 'robot' ? 'robot' : 'female';
    const outfit = has('armor', 'armour', 'knight', 'warrior', 'viking') ? 'armor' : has('spacesuit', 'astronaut', 'astro') ? 'spacesuit' : has('dress', 'gown') ? 'dress' : has('jersey', 'sport', 'runner', 'football') ? 'jersey' : has('suit', 'business', 'tuxedo') ? 'suit' : has('hoodie', 'street', 'skater') ? 'hoodie' : (plan.mood === 'cute' ? 'dress' : 'hoodie');
    const pose = has('dance', 'dancing', 'disco') ? 'dance' : has('run', 'runner', 'sprint') ? 'run' : has('jump', 'leap') ? 'jump' : has('sleep', 'sleepy') ? 'sleep' : has('talk', 'speak', 'present', 'speech') ? 'talk' : has('spin', 'twirl') ? 'spin' : (plan.pose || 'idle');
    const hairStyle = model === 'robot' ? (has('mohawk') ? 'mohawk' : 'bald') : has('mohawk') ? 'mohawk' : has('bun') ? 'bun' : has('twin', 'pigtail') ? 'twin' : has('bob') ? 'bob' : has('long') ? 'long' : has('caphair', 'short hair', 'buzz') ? 'caphair' : has('bald') ? 'bald' : 'spiky';
    const prop = has('sword', 'katana') ? 'sword' : has('mic', 'microphone', 'singer') ? 'mic' : has('gamepad', 'gamer', 'controller') ? 'gamepad' : has('camera', 'photographer') ? 'camera' : has('skateboard', 'skater') ? 'skateboard' : has('star', 'magic', 'wand') ? 'star' : 'none';
    const acc = [];
    if (has('headphone')) acc.push('headphones');
    if (has('glasses', 'sunglasses')) acc.push(has('sunglass') ? 'sunglasses' : 'glasses');
    if (has('cap', 'hat')) acc.push('cap');
    if (has('crown', 'royal', 'king', 'queen')) acc.push('crown');
    if (has('bow', 'ribbon')) acc.push('bow');
    if (has('earring')) acc.push('earrings');
    if (has('necklace')) acc.push('necklace');
    if (has('watch')) acc.push('watch');
    if (has('scarf')) acc.push('scarf');
    if (has('bag')) acc.push('bag');
    const isNeon = has('neon', 'cyber', 'glitch', 'club', 'arcade');
    const isSunset = has('sunset', 'lava', 'golden hour', 'warm');
    const light = isNeon ? 'neon' : isSunset ? 'sunset' : has('noir', 'dark alley', 'shadow', 'moody') ? 'noir' : 'studio';
    const generated = {
      ...random3D(cfg),
      name: `${colorName[0].toUpperCase() + colorName.slice(1)} ${plan.mood[0].toUpperCase() + plan.mood.slice(1)} AI`,
      species, model, outfit, outfitColor: mainColor, tint: outfit === 'armor' ? 0.45 : 0.55,
      hairStyle, hairColor: has('pink') ? '#ec4899' : mainColor, pose, prop,
      acc: [...new Set(acc)], accessory: acc[0] || (model === 'robot' ? 'antenna' : 'none'),
      finish: isNeon ? 'neon' : has('metal', 'gold', 'chrome') ? 'metallic' : has('glossy', 'shiny') ? 'glossy' : has('clay') ? 'clay' : 'matte',
      light, backdrop: isNeon ? '#0b1026' : isSunset ? '#3b1d0a' : has('forest') ? '#052e16' : '#171736',
      envMap: true, quality: 'balanced', exposure: isNeon ? 1.25 : 1.15, camFov: 50,
      bloom: isNeon ? 0.75 : has('cinematic') ? 0.35 : 0, dof: false,
      jacket: has('jacket', 'coat'), cape: has('cape', 'king', 'queen', 'knight', 'hero'), hood: has('hood'), belt: !has('no belt'), gloves: has('glove'),
      metal: has('silver') ? 'silver' : has('rose') ? 'rose' : 'gold',
      rig: { ...CHAR3D_DEFAULT.rig, crouch: has('crouch', 'sneak') ? 0.45 : 0, headTurn: has('looking', 'side profile') ? 0.45 : 0 },
      partMats: {},
    };
    setCfg(generated); setSelNode('root');
    setAiNote(`AI Director cast the ${generated.model} rig as ${generated.species}, styled ${generated.outfit}, pose ${generated.pose}, light ${generated.light}. Safe exposure/camera were forced so the viewport renders visibly.`);
    setAiBusy(false);
    say(`AI generated ${generated.name} ✨`);
  };

  const Seg = ({ label, val, opts, on }) => <div className="field"><label>{label}</label><div className="seg">{opts.map(o => <button key={o} className={val === o ? 'on' : ''} onClick={() => on(o)}>{o}</button>)}</div></div>;
  const Slider = ({ label, k, mn, mx, st = 0.05, u = '×' }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={cfg[k]} onChange={e => set({ [k]: +e.target.value })} /><b>{Number(cfg[k]).toFixed(2)}{u}</b></div>;
  const InSlider = ({ label, val, mn, mx, st = 0.01, on, fmt }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={val} onChange={e => on(+e.target.value)} /><b>{fmt ? fmt(val) : Number(val).toFixed(2)}</b></div>;
  const RigSlider = ({ label, k, mn = -1, mx = 1 }) => { const rig2 = cfg.rig || {}; return <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={0.02} value={rig2[k] || 0} onChange={e => set({ rig: { ...rig2, [k]: +e.target.value } })} /><b>{Number(rig2[k] || 0).toFixed(2)}</b></div>; };
  const selOv = (cfg.partMats || {})[selNode] || {};
  const setMat = (patch) => set({ partMats: { ...(cfg.partMats || {}), [selNode]: { ...selOv, ...patch } } });
  const clearMat = () => { const pm2 = { ...(cfg.partMats || {}) }; delete pm2[selNode]; set({ partMats: pm2 }); };
  const visFlag = { jacket: cfg.jacket, cape: cfg.cape, belt: cfg.belt, skirt: cfg.bottomStyle === 'skirt', scarf: (cfg.acc || []).includes('scarf') || cfg.accessory === 'scarf', bag: (cfg.acc || []).includes('bag'), hair: cfg.hairStyle !== 'bald' };
  const visibleNodes = NODE_DEFS.filter(([id]) => (id in visFlag ? visFlag[id] : true));
  const selLabel = (NODE_DEFS.find(n => n[0] === selNode) || [])[1] || selNode;
  const Sw = ({ label, colors, val, onPick, custom }) => <div className="field"><label>{label}</label><div className="swatches">{colors.map(c => <button key={c} className={`sw ${val === c ? 'on' : ''}`} style={{ background: c }} onClick={() => onPick(c)} />)}{custom && <input type="color" className="sw" value={val} onChange={e => onPick(e.target.value)} />}</div></div>;

  return <div className="pro3d-shell">
    <div className="preset-row creation-presets">{CHAR3D_PRESETS.map((p, i) => <button key={i} className="preset" onClick={() => setCfg({ ...CHAR3D_DEFAULT, ...p })}><div className="preset-icon" style={{ fontSize: 34, padding: '14px 0' }}>{i === 1 ? '🤖' : i === 2 ? '🧸' : i === 5 ? '🦊' : i === 4 ? '👽' : i === 3 ? '🛹' : '🎧'}</div><div className="small"><b>{p.name}</b><br /><span className="muted">{p.species} · {p.finish}</span></div></button>)}</div>
    <div className="ed-grid">
      <div>
        <div className="ed-panel rail-panel">
          <p className="ed-panel-head">Scene Outliner</p>
          <div className="small muted mono" style={{ marginBottom: 8 }}>{modelState}</div>
          <div className="outliner">
            {visibleNodes.map(([id, label, icon]) => <button key={id} className={`node-row ${selNode === id ? 'sel' : ''}`} onClick={() => setSelNode(id)}><span className="nic">{icon}</span><span>{label}</span>{(cfg.partMats || {})[id] && <span className="nkey">◆mat</span>}<span className="nkey">{id}</span></button>)}
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Click a bone/body part in the viewport or outliner to select it. Gold box = selection.</p>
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
              <button className="btn sm" onClick={() => { apiRef.current.resetNode?.(selNode); say(`Reset ${selLabel}`); }}>⟲ Reset node</button>
              <button className="btn sm" onClick={() => { apiRef.current.resetAllNodes?.(); say('All bone transforms reset'); }}>Reset all</button>
            </div>
            <p className="small muted mono" style={{ marginTop: 12 }}>selected: {selNode} · {selLabel}</p>
          </div>
        </div>
      </div>
      <div>
        <div className="stage-wrap pro3d-stage" style={{ position: 'relative' }}>
          <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />
          <div className="viewport-hud">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="chip">🧭 {viewLabel}</span>
              <span className="chip">◆ {selLabel}</span>
              <span className="chip muted" style={{ color: '#a79b88' }}>Drag orbit · scroll zoom · pinch · click part to select</span>
              <span className="chip">⬢ {modelState}</span>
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
          <p className="small muted" style={{ margin: '2px 0 0' }}>Real Mixamo bone rig: pose with clips + rig sliders + gizmo, scrub, then ◆ — playback interpolates your rig & root motion over the clip.</p>
        </div>
        <div className="row" style={{ marginTop: 12, justifyContent: 'center' }}>
          <button className="btn primary" disabled={aiBusy} onClick={aiGenerate3D}>{aiBusy ? '✨ AI generating…' : '✨ AI Generate'}</button>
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
            <div className="seg">{cast.map(c => <button key={c.id} onClick={() => setCfg({ ...CHAR3D_DEFAULT, ...c })}>{c.species === 'robot' || c.model === 'robot' ? '🤖' : c.species === 'fox' ? '🦊' : '🧍'} {c.name}</button>)}</div>}
        </div>
      </div>
      <div className="ed-panel rail-panel pro3d-inspector">
        <div className="ed-sec ai-gen-sec">
          <p className="ed-panel-head">✨ AI Generation</p>
          <div className="field"><label>Describe the 3D character</label><textarea className="input ai-prompt" rows="3" value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="cyan neon robot hero with a glowing sword, cinematic studio light" /></div>
          <div className="row">
            <button className="btn primary sm" disabled={aiBusy} onClick={aiGenerate3D}>{aiBusy ? 'AI generating…' : '✨ Generate with AI'}</button>
            <button className="btn sm" onClick={() => setAiPrompt(randomScenePrompt())}>🎲 Prompt idea</button>
          </div>
          <p className="small muted" style={{ margin: '9px 0 0' }}>{aiNote}</p>
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Character Rig</p>
          <div className="field"><label>Character name</label><input className="input" value={cfg.name} onChange={e => set({ name: e.target.value })} /></div>
          <Seg label="Rigged model (engine)" val={cfg.model || 'female'} opts={['female', 'male', 'robot']} on={v => set({ model: v })} />
          <Seg label="Species variant" val={cfg.species} opts={['human', 'chibi', 'robot', 'creature', 'alien', 'fox']} on={v => set({ species: v })} />
          <Seg label="Animation / pose" val={cfg.pose} opts={POSES} on={v => set({ pose: v })} />
          <Seg label="Hair style" val={cfg.hairStyle} opts={['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair', 'bald']} on={v => set({ hairStyle: v })} />
          <Seg label="Prop in hand" val={cfg.prop} opts={['none', 'mic', 'gamepad', 'camera', 'skateboard', 'star', 'sword']} on={v => set({ prop: v })} />
          <Seg label="Material finish (base)" val={cfg.finish} opts={['matte', 'glossy', 'metallic', 'neon', 'clay']} on={v => set({ finish: v })} />
          <Slider label="Height" k="height" mn={0.7} mx={1.3} />
          <Slider label="Head size" k="headScale" mn={0.7} mx={1.5} />
          <Slider label="Shoulders" k="shoulder" mn={0.7} mx={1.4} />
          <Slider label="Limb thickness" k="limb" mn={0.6} mx={1.5} />
          <Slider label="Sculpt · Belly" k="belly" mn={0.65} mx={1.6} />
          <Slider label="Sculpt · Chest" k="chest" mn={0.7} mx={1.45} />
          <Sw label="Skin tint (warmth)" colors={SWATCHES.skin} val={cfg.skin} onPick={c => set({ skin: c })} custom />
          <Sw label="Hair colour" colors={SWATCHES.hair} val={cfg.hairColor} onPick={c => set({ hairColor: c })} custom />
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Wardrobe & Clothes</p>
          <div className="field"><label>👗 Elite wardrobe sets (one-click outfits)</label><div className="seg elite-sets">{WARDROBE_SETS.map(w => <button key={w.name} onClick={() => set(w.patch)}>{w.name}</button>)}</div></div>
          <Seg label="Outfit style" val={cfg.outfit} opts={['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']} on={v => set({ outfit: v })} />
          <Slider label="Outfit tint strength" k="tint" mn={0} mx={0.9} />
          <Seg label="Sleeves" val={cfg.sleeveStyle || 'long'} opts={['long', 'short', 'none']} on={v => set({ sleeveStyle: v })} />
          <Seg label="Collar" val={cfg.collar || 'crew'} opts={['crew', 'turtleneck', 'none']} on={v => set({ collar: v })} />
          <Seg label="Fabric pattern (bump)" val={cfg.pattern || 'solid'} opts={['solid', 'stripes', 'checker', 'camo', 'stars']} on={v => set({ pattern: v })} />
          <Seg label="Shoes" val={cfg.shoeStyle || 'sneakers'} opts={['sneakers', 'boots', 'heels']} on={v => set({ shoeStyle: v })} />
          <Seg label="Bottoms (clothes)" val={cfg.bottomStyle} opts={['pants', 'shorts', 'skirt', 'none']} on={v => set({ bottomStyle: v })} />
          {[['Layered jacket', 'jacket'], ['Hood up', 'hood'], ['Belt', 'belt'], ['Flowing cape', 'cape'], ['Elite gloves', 'gloves'], ['Realistic env reflections', 'envMap'], ['✂ Tear mode (tap items to rip)', 'tearMode']].map(([l, k]) =>
            <div className="toggle-row" key={k}><span className="small"><b>{l}</b></span><button className={`switch ${cfg[k] ? 'on' : ''}`} onClick={() => set({ [k]: !cfg[k] })} /></div>)}
          <Slider label="Cloth wind" k="clothWind" mn={0} mx={2.2} u="" />
          <Sw label="Outfit colour" colors={SWATCHES.outfit} val={cfg.outfitColor} onPick={c => set({ outfitColor: c })} custom />
          <Sw label="Shoe colour" colors={SWATCHES.hair} val={cfg.shoeColor} onPick={c => set({ shoeColor: c })} custom />
          <Sw label="Bottoms colour" colors={SWATCHES.outfit} val={cfg.bottomColor} onPick={c => set({ bottomColor: c })} custom />
          <Sw label="Jacket colour" colors={SWATCHES.outfit} val={cfg.jacketColor} onPick={c => set({ jacketColor: c })} custom />
          <Sw label="Cape colour" colors={['#dc2626', '#7c3aed', '#2563eb', '#111827', '#ec4899', '#b45309']} val={cfg.capeColor} onPick={c => set({ capeColor: c })} custom />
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
          <span className="small muted"> Layers over the clip animation ▶</span>
        </div>
        <div className="ed-sec">
          <p className="ed-panel-head">Material · {selLabel}</p>
          {selNode === 'root' || selNode === 'lighting' ? <p className="small muted">Select a bone or part in the outliner/viewport — finish overrides apply to the body material system.</p> : <>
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
          <Seg label="Skin texture (bump)" val={cfg.skinTex} opts={['natural', 'freckles', 'scales', 'stripes', 'panels', 'glitter']} on={v => set({ skinTex: v })} />
          <Slider label="Skin detail" k="skinDetail" mn={0} mx={1} />
          <Slider label="Blush amount" k="cheek" mn={0} mx={2.2} />
        </div>
      </div>
    </div>
  </div>;
}
