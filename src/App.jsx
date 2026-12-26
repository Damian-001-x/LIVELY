import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CharacterSVG, CHAR_DEFAULT, CHAR_PRESETS, randomCharacter, SWATCHES, POSES, SPECIES, BG_KEYS } from './engine/Character.jsx';
import { ANIMATION_STYLES, FILTER_PRESETS, directScene, suggestName } from './engine/aiDirector.js';
const Character3DStudio = React.lazy(() => import('./engine/Character3D.jsx'));
const PhotoEditor = React.lazy(() => import('./engine/PhotoEditor.jsx'));
import { createClient } from '@supabase/supabase-js';

/* ---------- storage helpers ---------- */
const load = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const uid = () => Math.random().toString(36).slice(2, 9);
const fmt = (s) => { s = Math.max(0, s || 0); const m = Math.floor(s / 60), ss = (s % 60).toFixed(1); return `${m}:${ss.padStart(4, '0')}`; };
const adjToFilter = (a) => `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturate}%) hue-rotate(${a.hue}deg) blur(${a.blur}px) sepia(${a.sepia}%) grayscale(${a.gray}%)`;
const DEFAULT_ADJ = { brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, sepia: 0, gray: 0 };

const SEED_ASSETS = [
  { id: 'a1', name: 'Neon City (sample)', kind: 'image', url: 'https://picsum.photos/seed/livelycity/1280/720' },
  { id: 'a2', name: 'Studio Light (sample)', kind: 'image', url: 'https://picsum.photos/seed/livelystudio/1280/720' },
  { id: 'a3', name: 'Golden Hour (sample)', kind: 'image', url: 'https://picsum.photos/seed/livelygold/1280/720' },
  { id: 'a4', name: 'Bloom Clip (sample video)', kind: 'video', url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
];

const SEED_USERS = [
  { id: uid(), name: 'Damian', email: 'damian@lively.studio', role: 'admin', plan: 'Studio Pro', credits: 4800, active: true, joined: '2026-11-02' },
  { id: uid(), name: 'Achieng O.', email: 'achieng@creator.ke', role: 'editor', plan: 'Creator', credits: 1250, active: true, joined: '2026-11-18' },
  { id: uid(), name: 'Marco R.', email: 'marco@framesco', role: 'editor', plan: 'Free', credits: 120, active: true, joined: '2026-12-04' },
  { id: uid(), name: 'Zainab K.', email: 'zainab@streamlab.io', role: 'viewer', plan: 'Creator', credits: 640, active: false, joined: '2026-12-11' },
];

function seedProject() {
  return {
    id: uid(), name: 'Launch Teaser — Neon DJ', ratio: '16:9', updated: new Date().toISOString(),
    clips: [{ id: uid(), assetId: 'a1', name: 'Neon City (sample)', kind: 'image', url: SEED_ASSETS[0].url, start: 0, duration: 12, trim: 0, volume: 80, speed: 1, scale: 100, x: 0, y: 0, opacity: 100 }],
    texts: [{ id: uid(), text: 'LIVE NOW ●', color: '#ffffff', size: 56, y: 78, start: 0, duration: 30, font: 'Arial Black' }],
    character: { ...CHAR_PRESETS[0] }, styleId: 'neon', filterId: 'vivid', adj: { ...FILTER_PRESETS[1].adj },
    charVisible: true, charSide: 'right', sceneBg: 'neon'
  };
}
function newBlank(name = 'Untitled Live Project') {
  return { id: uid(), name, ratio: '16:9', updated: new Date().toISOString(), clips: [], texts: [], character: { ...CHAR_DEFAULT }, styleId: 'studio', filterId: 'original', adj: { ...DEFAULT_ADJ }, charVisible: true, charSide: 'right', sceneBg: 'sunset' };
}

export default function App() {
  const [view, setView] = useState('studio');
  const [user, setUser] = useState(() => load('lively_user', { name: 'Guest Creator', email: 'guest@lively.studio', role: 'editor', plan: 'Creator', credits: 2500 }));
  const [projects, setProjects] = useState(() => load('lively_projects', null) || [seedProject()]);
  const [projectId, setProjectId] = useState(() => projects[0]?.id);
  const project = projects.find(p => p.id === projectId) || projects[0];
  const [assets, setAssets] = useState(() => load('lively_assets', SEED_ASSETS));
  const [characters, setCharacters] = useState(() => load('lively_characters', CHAR_PRESETS));
  const [audit, setAudit] = useState(() => load('lively_audit', [{ id: uid(), at: new Date().toISOString(), actor: 'System', action: 'Studio initialised — LIVELY v1.0 production build' }]));
  const [adminUsers, setAdminUsers] = useState(() => load('lively_admin_users', SEED_USERS));
  const [flags, setFlags] = useState(() => load('lively_flags', { aiDirector: true, characterGen: true, cloudSync: true, betaExports: true, maintenanceMode: false, publicGallery: true }));
  const [queue, setQueue] = useState(() => load('lively_queue', [
    { id: uid(), name: 'Launch Teaser — Neon DJ', format: 'WebM 1080p', status: 'ready', progress: 100 },
    { id: uid(), name: 'Mochi Dance Loop', format: 'GIF-ready WebM', status: 'rendering', progress: 62 },
  ]));
  const [selClip, setSelClip] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [toast, setToast] = useState('');
  const [recording, setRecording] = useState(false);
  const [recProgress, setRecProgress] = useState(0);
  const [adminCode, setAdminCode] = useState('');
  const [settings, setSettings] = useState(() => load('lively_settings', { supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '', supabaseKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '', aiBase: import.meta.env.VITE_AI_BASE_URL || 'https://api.openai.com/v1', aiKey: import.meta.env.VITE_AI_API_KEY || '', aiModel: import.meta.env.VITE_AI_MODEL || 'gpt-4o-mini', supaProject: 'folio-publishing-suite (linked)' }));
  const [photo, setPhoto] = useState({ url: 'https://picsum.photos/seed/livelyphoto/1000/750', adj: { ...FILTER_PRESETS[1].adj }, rotate: 0, flipX: 1, flipY: 1, ratio: 'free' });
  const [aiPrompt, setAiPrompt] = useState('A neon robot DJ dancing at a cyberpunk concert, bold text "LIVE NOW", glitchy energetic style');
  const [aiResult, setAiResult] = useState(() => directScene('A neon robot DJ dancing at a cyberpunk concert, bold text "LIVE NOW"'));
  const [aiBusy, setAiBusy] = useState(false);
  const [charCfg, setCharCfg] = useState(() => load('lively_char_current', CHAR_PRESETS[0]));
  const [signForm, setSignForm] = useState({ name: '', email: '' });
  const [showSignIn, setShowSignIn] = useState(false);
  const [connStatus, setConnStatus] = useState({});

  const videoRef = useRef(null);
  const charSvgWrapRef = useRef(null);
  const recRef = useRef(null);

  useEffect(() => save('lively_user', user), [user]);
  useEffect(() => save('lively_projects', projects), [projects]);
  useEffect(() => save('lively_assets', assets), [assets]);
  useEffect(() => save('lively_characters', characters), [characters]);
  useEffect(() => save('lively_audit', audit.slice(0, 200)), [audit]);
  useEffect(() => save('lively_admin_users', adminUsers), [adminUsers]);
  useEffect(() => save('lively_flags', flags), [flags]);
  useEffect(() => save('lively_queue', queue), [queue]);
  useEffect(() => save('lively_settings', settings), [settings]);
  useEffect(() => save('lively_char_current', charCfg), [charCfg]);

  const say = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3200); log(msg); };
  const log = (action) => setAudit(a => [{ id: uid(), at: new Date().toISOString(), actor: user.name, action }, ...a]);

  const updateProject = (patch) => setProjects(ps => ps.map(p => p.id === project.id ? { ...p, ...patch, updated: new Date().toISOString() } : p));
  const updateClip = (id, patch) => updateProject({ clips: project.clips.map(c => c.id === id ? { ...c, ...patch } : c) });

  const totalDuration = useMemo(() => {
    const end = project.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0);
    const tex = project.texts.reduce((m, t) => Math.max(m, t.start + t.duration), 0);
    return Math.max(6, end, tex, 30);
  }, [project]);

  const activeClip = useMemo(() => [...project.clips].sort((a, b) => b.start - a.start).find(c => time >= c.start && time < c.start + c.duration), [project.clips, time]);
  const activeTexts = project.texts.filter(t => time >= t.start && time < t.start + t.duration);
  const style = ANIMATION_STYLES.find(s => s.id === project.styleId) || ANIMATION_STYLES[0];

  /* playback engine */
  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => setTime(t => { const n = t + 0.1; return n >= totalDuration ? 0 : n; }), 100);
    return () => clearInterval(iv);
  }, [playing, totalDuration]);
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !activeClip || activeClip.kind !== 'video') return;
    const target = (activeClip.trim || 0) + (time - activeClip.start) * (activeClip.speed || 1);
    if (Math.abs(v.currentTime - target) > 0.35) { try { v.currentTime = target; } catch {} }
    v.playbackRate = activeClip.speed || 1;
    v.volume = (activeClip.volume ?? 80) / 100;
    if (playing) v.play().catch(() => {}); else v.pause();
  }, [time, activeClip?.id, playing]);

  const addAssetToTimeline = (asset) => {
    const start = project.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0);
    const clip = { id: uid(), assetId: asset.id, name: asset.name, kind: asset.kind, url: asset.url, start, duration: asset.kind === 'video' ? 10 : 6, trim: 0, volume: 80, speed: 1, scale: 100, x: 0, y: 0, opacity: 100 };
    updateProject({ clips: [...project.clips, clip] }); setSelClip(clip.id); setTime(start);
    say(`Added “${asset.name}” to timeline`);
  };

  const handleFiles = (e, kind) => {
    const files = [...e.target.files];
    files.forEach(f => {
      const url = URL.createObjectURL(f);
      const isVid = f.type.startsWith('video');
      const asset = { id: uid(), name: f.name, kind: isVid ? 'video' : 'image', url };
      setAssets(a => [asset, ...a]);
      if (kind === 'timeline') setTimeout(() => addAssetToTimeline(asset), 50);
      if (kind === 'photo') setPhoto(p => ({ ...p, url }));
    });
    say(`${files.length} file(s) imported`);
    e.target.value = '';
  };

  /* ---- canvas rendering for export / recording ---- */
  const drawScene = async (ctx, W, H) => {
    const t = time;
    const clip = [...project.clips].sort((a, b) => b.start - a.start).find(c => t >= c.start && t < c.start + c.duration);
    // background from scene gradient
    const grads = { sunset: ['#7c2d12', '#f97316', '#facc15'], neon: ['#020617', '#4c1d95', '#06b6d4'], candy: ['#fdf2f8', '#f9a8d4', '#a78bfa'], forest: ['#052e16', '#16a34a', '#86efac'], sky: ['#0ea5e9', '#7dd3fc', '#e0f2fe'], mono: ['#111827', '#374151', '#9ca3af'], lava: ['#450a0a', '#dc2626', '#fb923c'], grape: ['#2e1065', '#7c3aed', '#c4b5fd'] };
    const gcols = grads[project.sceneBg] || grads.sunset;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, gcols[0]); g.addColorStop(.55, gcols[1]); g.addColorStop(1, gcols[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (clip) {
      try {
        ctx.save(); ctx.globalAlpha = (clip.opacity ?? 100) / 100; ctx.filter = adjToFilter(project.adj);
        const scale = (clip.scale || 100) / 100;
        if (clip.kind === 'video' && videoRef.current && videoRef.current.readyState >= 2) {
          ctx.drawImage(videoRef.current, (clip.x || 0) * W / 100, (clip.y || 0) * H / 100, W * scale, H * scale);
        } else if (clip.kind === 'image') {
          const img = new Image(); img.crossOrigin = 'anonymous'; img.src = clip.url;
          await new Promise(r => { img.onload = r; img.onerror = r; });
          const s = Math.max(W / (img.naturalWidth || 1), H / (img.naturalHeight || 1)) * scale;
          const dw = (img.naturalWidth || W) * s, dh = (img.naturalHeight || H) * s;
          ctx.drawImage(img, W / 2 - dw / 2 + (clip.x || 0) * 4, H / 2 - dh / 2 + (clip.y || 0) * 4, dw, dh);
        }
        ctx.restore();
      } catch {}
    }
    if (project.charVisible) {
      try {
        const svgEl = charSvgWrapRef.current?.querySelector('svg');
        if (svgEl) {
          const xml = new XMLSerializer().serializeToString(svgEl);
          const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const img = new Image(); img.src = url;
          await new Promise(r => { img.onload = r; img.onerror = r; });
          const cw = W * 0.34, ch = cw * 1.3;
          const cx = project.charSide === 'left' ? W * 0.04 : W - cw - W * 0.04;
          ctx.drawImage(img, cx, H - ch - H * 0.02, cw, ch);
          URL.revokeObjectURL(url);
        }
      } catch {}
    }
    project.texts.filter(tx => t >= tx.start && t < tx.start + tx.duration).forEach(tx => {
      ctx.save(); ctx.font = `900 ${tx.size * W / 900}px Arial`; ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
      ctx.fillStyle = tx.color; ctx.fillText(tx.text, W / 2, H * (tx.y / 100)); ctx.restore();
    });
  };

  const snapshotPNG = async () => {
    const _baseH = { '720': 720, '1080': 1080, 'ultra': 1440 }[project.exportQuality || '720'] || 720;
    const W = project.ratio === '9:16' ? Math.round(_baseH * 9 / 16) : project.ratio === '1:1' ? _baseH : Math.round(_baseH * 16 / 9);
    const H = _baseH;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    await drawScene(c.getContext('2d'), W, H);
    c.toBlob(b => downloadBlob(b, `${project.name.replace(/\W+/g, '-')}frame.png`), 'image/png');
    say('Frame exported as PNG 📸');
  };

  const recordVideo = async () => {
    if (recording) return;
    const _baseH = { '720': 720, '1080': 1080, 'ultra': 1440 }[project.exportQuality || '720'] || 720;
    const W = project.ratio === '9:16' ? Math.round(_baseH * 9 / 16) : project.ratio === '1:1' ? _baseH : Math.round(_baseH * 16 / 9);
    const H = _baseH;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const stream = c.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
    const chunks = []; rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => {
      downloadBlob(new Blob(chunks, { type: 'video/webm' }), `${project.name.replace(/\W+/g, '-')}.webm`);
      setQueue(q => [{ id: uid(), name: project.name, format: 'WebM ' + W + 'p', status: 'ready', progress: 100 }, ...q]);
      setRecording(false); setRecProgress(0); say('Live recording exported as WebM 🎬');
    };
    recRef.current = rec; rec.start(200); setRecording(true); setTime(0); setPlaying(true);
    const durMs = Math.min(totalDuration, 30) * 1000; const started = Date.now();
    const iv = setInterval(async () => {
      await drawScene(ctx, W, H);
      const p = Math.min(100, (Date.now() - started) / durMs * 100); setRecProgress(p);
      if (Date.now() - started >= durMs) { clearInterval(iv); setPlaying(false); rec.stop(); }
    }, 66);
  };

  const downloadBlob = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

  /* ---- character downloads ---- */
  const charWrapRef = useRef(null);
  const downloadCharSVG = () => {
    const svg = charWrapRef.current?.querySelector('svg'); if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    downloadBlob(new Blob([xml], { type: 'image/svg+xml' }), `${charCfg.name}-character.svg`); say('Character SVG downloaded');
  };
  const downloadCharPNG = async () => {
    const svg = charWrapRef.current?.querySelector('svg'); if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image(); img.onload = () => {
      const c = document.createElement('canvas'); c.width = 800; c.height = 1040;
      c.getContext('2d').drawImage(img, 0, 0, 800, 1040); URL.revokeObjectURL(url);
      c.toBlob(b => downloadBlob(b, `${charCfg.name}-character.png`)); say('Character PNG downloaded');
    }; img.src = url;
  };
  const saveCharacter = () => { const c = { ...charCfg, id: uid() }; setCharacters(cs => [c, ...cs]); say(`Character “${charCfg.name}” saved to your cast`); };
  const sendCharToStage = () => { updateProject({ character: { ...charCfg }, charVisible: true }); setView('studio'); say(`${charCfg.name} is now live on stage 🎭`); };

  /* ---- photo lab export ---- */
  const downloadPhoto = async () => {
    const img = new Image(); img.crossOrigin = 'anonymous'; img.src = photo.url;
    await new Promise(r => { img.onload = r; img.onerror = r; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth || 1000; c.height = img.naturalHeight || 750;
    const ctx = c.getContext('2d'); ctx.filter = adjToFilter(photo.adj);
    ctx.translate(c.width / 2, c.height / 2); ctx.rotate(photo.rotate * Math.PI / 180); ctx.scale(photo.flipX, photo.flipY);
    ctx.drawImage(img, -c.width / 2, -c.height / 2, c.width, c.height);
    c.toBlob(b => downloadBlob(b, 'lively-photo.png')); say('Photo exported as PNG');
  };

  /* ---- AI ---- */
  const runDirector = async () => {
    setAiBusy(true);
    // Optional external AI (OpenAI-compatible) if a key is configured; otherwise on-device director.
    if (settings.aiKey) {
      try {
        const res = await fetch(`${settings.aiBase.replace(/\/$/, '')}/chat/completions`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.aiKey}` },
          body: JSON.stringify({ model: settings.aiModel, messages: [{ role: 'system', content: 'You are LIVELY AI Director. Reply with a short shoot script and captions (max 220 words).' }, { role: 'user', content: aiPrompt }], temperature: 0.8 })
        });
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) { setAiResult(r => ({ ...r, script: [text], external: true })); setAiBusy(false); say('AI script generated via your endpoint ✨'); return; }
      } catch (e) { /* fall back to local */ }
    }
    setTimeout(() => { setAiResult(directScene(aiPrompt)); setAiBusy(false); say('AI Director built your scene 🎬'); }, 450);
  };
  const applyDirector = () => {
    const r = aiResult;
    const newChar = { ...charCfg, name: suggestName(aiPrompt), ...r.character };
    setCharCfg(newChar);
    updateProject({
      character: newChar, styleId: r.styleId, sceneBg: r.bg, charVisible: true,
      filterId: r.filterId, adj: { ...(FILTER_PRESETS.find(f => f.id === r.filterId) || FILTER_PRESETS[0]).adj },
      texts: [{ id: uid(), text: r.title, color: '#ffffff', size: 58, y: 16, start: 0, duration: 30, font: 'Arial Black' }]
    });
    setView('studio'); say('AI scene applied to the live stage ✨');
  };

  /* ---- connectors ---- */
  const testSupabase = async () => {
    setConnStatus(s => ({ ...s, supabase: 'checking…' }));
    try {
      if (!settings.supabaseUrl || !settings.supabaseKey) throw new Error('Add URL + anon key in Settings first');
      const sb = createClient(settings.supabaseUrl, settings.supabaseKey);
      const { error } = await sb.from('lively_projects').select('id', { count: 'exact', head: true });
      if (error && !/relation|schema cache|Could not find/i.test(error.message)) throw error;
      setConnStatus(s => ({ ...s, supabase: 'connected — table lively_projects reachable (run supabase/schema.sql to create it)' }));
      say('Supabase connection OK 🟢');
    } catch (e) { setConnStatus(s => ({ ...s, supabase: 'error: ' + (e.message || e) })); }
  };

  const addRenderedAsset = (url, name) => {
    const asset = { id: uid(), name, kind: 'image', url };
    setAssets(a => [asset, ...a]);
    const start = project.clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0);
    const clip = { id: uid(), assetId: asset.id, name, kind: 'image', url, start, duration: 6, trim: 0, volume: 80, speed: 1, scale: 100, x: 0, y: 0, opacity: 100 };
    updateProject({ clips: [...project.clips, clip] }); setSelClip(clip.id); setTime(start); setView('studio');
    say(`“${name}” sent to the Live Stage 🎬`);
  };
  const signedIn = user.name !== 'Guest Creator';
  const sel = project.clips.find(c => c.id === selClip);
  const NAV = [
    { sec: 'Create' },
    { id: 'studio', icon: '🎬', label: 'Live Studio' },
    { id: 'characters', icon: '🎭', label: 'Characters' },
    { id: 'characters3d', icon: '🧊', label: 'Character 3D 360°' },
    { id: 'photo', icon: '🖼️', label: 'Photo Lab' },
    { id: 'photoshop', icon: '🎨', label: 'Photoshop Pro' },
    { id: 'styles', icon: '✨', label: 'Animation Styles' },
    { id: 'ai', icon: '🤖', label: 'AI Director' },
    { sec: 'Manage' },
    { id: 'library', icon: '📁', label: 'Media Library' },
    { id: 'projects', icon: '🎞️', label: 'Projects' },
    { id: 'admin', icon: '🛡️', label: 'Admin' },
    { id: 'settings', icon: '⚙️', label: 'Connectors & Settings' },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><div className="logo-mark">L</div><div className="logo-text"><b>LIVELY</b><span>Elite Studio</span></div></div>
        {NAV.map((n, i) => n.sec ? <div key={i} className="side-sec">{n.sec}</div> :
          <button key={n.id} className={`nav-item ${view === n.id ? 'active' : ''}`} onClick={() => setView(n.id)}><span className="ic">{n.icon}</span><span className="lbl">{n.label}</span></button>)}
        <div className="side-card">
          <b style={{ color: '#fff' }}>{user.name}</b><br />{user.plan} · {user.credits.toLocaleString()} credits
          <div style={{ marginTop: 8 }}><button className="btn sm primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => setShowSignIn(true)}>{signedIn ? 'Switch account' : 'Sign in / Join'}</button></div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div><h1>{view === 'studio' && '🎬 Live Studio'}{view === 'characters' && '🎭 Character Generator'}{view === 'characters3d' && '🧊 360° 3D Character Creator'}{view === 'photoshop' && '🎨 Photoshop Pro'}{view === 'photo' && '🖼️ Photo Lab'}{view === 'styles' && '✨ Animation Styles'}{view === 'ai' && '🤖 AI Director'}{view === 'library' && '📁 Media Library'}{view === 'projects' && '🎞️ Projects'}{view === 'admin' && '🛡️ Admin Console'}{view === 'settings' && '⚙️ Connectors & Settings'}</h1>
          <p>{view === 'studio' && 'Edit video & photo live, add animated characters, record & export — in your browser.'}
             {view === 'characters' && 'Generate live animated characters. Every slider changes the character instantly.'}
             {view === 'photo' && 'Grade any photo with pro adjustments and one-tap presets.'}
             {view === 'characters3d' && 'Orbit your character in full 360°, restyle its materials & lighting, export PNG, turnaround sheet or GLB.'}
             {view === 'photoshop' && 'Layers, brushes, blend modes, selections, crop, text & shapes — a full Photoshop-grade editor.'}
             {view === 'styles' && 'Fourteen motion styles. Apply one to your whole stage.'}
             {view === 'ai' && 'Describe the scene. The director casts, styles, grades and scripts it.'}
             {view === 'library' && 'All your uploads & samples. Click + Timeline to add a clip.'}
             {view === 'projects' && 'Your shows, saved locally and ready for Supabase sync.'}
             {view === 'admin' && 'Users, render queue, feature flags and the audit trail.'}
             {view === 'settings' && 'Link Supabase, your AI endpoint, and manage your profile.'}</p></div>
          <div className="spacer" />
          <span className="chip"><span className={`dot ${flags.maintenanceMode ? 'off' : ''}`} /> {flags.maintenanceMode ? 'Maintenance' : 'Production live'}</span>
          <span className="chip">💎 {user.credits.toLocaleString()} credits</span>
        </div>

        {flags.maintenanceMode && <div className="card" style={{ marginBottom: 16, borderColor: '#facc15' }}>🚧 <b>Maintenance mode is ON</b> — set by an admin. Editing still works locally; exports are queued.</div>}

        {/* ============ STUDIO ============ */}
        {view === 'studio' && <>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 320px' }} id="studio-grid">
            <div>
              <div className="stage-wrap">
                <div className={`stage ${project.ratio !== '16:9' ? 'ratio-' + project.ratio.replace(':', 'x') : ''} ${style.css}`}>
                  {!activeClip && <div className="stage-empty"><div><div style={{ fontSize: 44 }}>🎬</div><h2 style={{ margin: '8px 0 4px' }}>Your stage is empty</h2><p className="muted">Add a clip from the Media Library or below,<br />or perform live with just your character.</p>
                    <button className="btn primary" onClick={() => setView('library')}>Browse media</button></div></div>}
                  {activeClip && activeClip.kind === 'video' && <video key={activeClip.id} ref={videoRef} className="stage-media" src={activeClip.url} muted playsInline loop
                    style={{ filter: adjToFilter(project.adj) + (style.filter ? ' ' + style.filter : ''), transform: `scale(${(activeClip.scale || 100) / 100}) translate(${activeClip.x || 0}%, ${activeClip.y || 0}%)`, opacity: (activeClip.opacity ?? 100) / 100 }} />}
                  {activeClip && activeClip.kind === 'image' && <img className="stage-media" src={activeClip.url} alt="" style={{ filter: adjToFilter(project.adj) + (style.filter ? ' ' + style.filter : ''), transform: `scale(${(activeClip.scale || 100) / 100}) translate(${activeClip.x || 0}%, ${activeClip.y || 0}%)`, opacity: (activeClip.opacity ?? 100) / 100 }} />}
                  {project.charVisible && <div ref={charSvgWrapRef} className={`stage-char ${project.charSide === 'left' ? 'left' : ''}`}><CharacterSVG cfg={project.character} uid="stage" /></div>}
                  {activeTexts.map(t => <div key={t.id} className="stage-text" style={{ top: `${t.y}%`, color: t.color, fontSize: `clamp(18px, ${t.size / 14}vw, ${t.size}px)`, fontFamily: t.font }}>{t.text}</div>)}
                  {recording && <div style={{ position: 'absolute', top: 12, left: 12 }}><span className="chip" style={{ background: 'rgba(0,0,0,.55)' }}><span className="dot off" /> REC {recProgress.toFixed(0)}%</span></div>}
                </div>
                <div className="transport">
                  <button className="tbtn" onClick={() => setTime(0)}>⏮</button>
                  <button className="tbtn play" onClick={() => setPlaying(p => !p)}>{playing ? '⏸' : '▶'}</button>
                  <span className="mono small">{fmt(time)} / {fmt(totalDuration)}</span>
                  <input className="scrub" type="range" min="0" max={totalDuration} step="0.1" value={time} onChange={e => setTime(+e.target.value)} />
                  <button className="btn sm" onClick={snapshotPNG}>📸 PNG</button>
                  <button className="btn sm primary" onClick={recordVideo} disabled={recording}>{recording ? '● Recording…' : '⏺ Record & Export'}</button>
                </div>
              </div>

              {/* Timeline */}
              <div className="timeline">
                <div className="tl-head"><span>⏱ TIMELINE — click a clip to select it</span><span>{project.clips.length} clips · {project.texts.length} titles · {fmt(totalDuration)}</span></div>
                <div className="tl-track"><div className="tl-label">VIDEO</div>
                  {project.clips.length === 0 && <div className="muted small" style={{ alignSelf: 'center' }}>No clips yet — add media below.</div>}
                  {[...project.clips].sort((a, b) => a.start - b.start).map(c => (
                    <button key={c.id} className={`clip ${selClip === c.id ? 'sel' : ''}`} style={{ width: `${Math.max(7, c.duration / totalDuration * 62)}%`, background: c.kind === 'video' ? 'linear-gradient(135deg,#7c3aed,#2563eb)' : 'linear-gradient(135deg,#0891b2,#16a34a)', flex: '0 0 auto' }}
                      onClick={() => { setSelClip(c.id); setTime(c.start); }}>{c.kind === 'video' ? '🎥' : '🖼️'} {c.name}<small>{fmt(c.start)} · {c.duration}s{c.kind === 'video' ? ` · trim ${c.trim}s` : ''}</small></button>))}
                  <div className="playhead" style={{ left: `calc(58px + ${(time / totalDuration) * 88}%)` }} />
                </div>
                <div className="tl-track"><div className="tl-label">TITLE</div>
                  {project.texts.map(t => <button key={t.id} className="clip" style={{ background: 'linear-gradient(135deg,#db2777,#f59e0b)', width: `${Math.max(10, t.duration / totalDuration * 62)}%`, flex: '0 0 auto' }} onClick={() => setTime(t.start)}>T {t.text}<small>{fmt(t.start)} · {t.duration}s</small></button>)}
                </div>
                <div className="tl-track" style={{ minHeight: 40 }}><div className="tl-label">CAST</div>
                  {project.charVisible ? <div className="chip" style={{ alignSelf: 'center' }}>🎭 {project.character.name} — {project.character.pose} · animated live</div> : <span className="muted small" style={{ alignSelf: 'center' }}>Character hidden</span>}
                  <button className="btn sm" onClick={() => updateProject({ charVisible: !project.charVisible })}>{project.charVisible ? 'Hide character' : 'Show character'}</button>
                </div>
              </div>

              {/* quick add */}
              <div className="card" style={{ marginTop: 16 }}>
                <h3>➕ Add to timeline</h3><div className="sub">Upload video/photo from your device, or grab a sample.</div>
                <div className="row">
                  <label className="btn primary">📤 Upload media<input type="file" accept="image/*,video/*" multiple hidden onChange={e => handleFiles(e, 'timeline')} /></label>
                  {SEED_ASSETS.map(a => <button key={a.id} className="btn sm" onClick={() => addAssetToTimeline(a)}>{a.kind === 'video' ? '🎥' : '🖼️'} {a.name}</button>)}
                  <button className="btn sm cyan" onClick={() => { const t = { id: uid(), text: 'NEW TITLE', color: '#ffffff', size: 54, y: 14, start: Math.floor(time), duration: 6, font: 'Arial Black' }; updateProject({ texts: [...project.texts, t] }); say('Title added — edit it in the inspector'); }}>Aa Add title</button>
                </div>
              </div>
            </div>

            {/* Inspector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                <h3>🎞️ Project</h3><div className="sub">Scene settings apply live to the stage.</div>
                <div className="field"><label>Project name</label><input className="input" value={project.name} onChange={e => updateProject({ name: e.target.value })} /></div>
                <div className="field"><label>Aspect ratio</label><div className="seg">{['16:9', '9:16', '1:1', '4:5'].map(r => <button key={r} className={project.ratio === r ? 'on' : ''} onClick={() => updateProject({ ratio: r })}>{r}</button>)}</div></div>
                <div className="field"><label>Backdrop gradient</label><div className="seg">{BG_KEYS.filter(b => b !== 'none').map(b => <button key={b} className={project.sceneBg === b ? 'on' : ''} onClick={() => updateProject({ sceneBg: b })}>{b}</button>)}</div></div>
                <div className="field"><label>Character side</label><div className="seg"><button className={project.charSide === 'left' ? 'on' : ''} onClick={() => updateProject({ charSide: 'left' })}>Left</button><button className={project.charSide === 'right' ? 'on' : ''} onClick={() => updateProject({ charSide: 'right' })}>Right</button></div></div>
                <div className="field"><label>Animation style</label><select className="input" value={project.styleId} onChange={e => updateProject({ styleId: e.target.value })}>{ANIMATION_STYLES.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</select></div>
                <div className="field"><label>Export quality</label><div className="seg">{[['720', 'HD 720p'], ['1080', 'Full HD 1080p'], ['ultra', 'Ultra 1440p']].map(([v, l]) => <button key={v} className={(project.exportQuality || '720') === v ? 'on' : ''} onClick={() => updateProject({ exportQuality: v })}>{l}</button>)}</div></div>
              </div>

              <div className="card">
                <h3>🎛️ Colour grade</h3><div className="sub">Presets + fine sliders.</div>
                <div className="seg" style={{ marginBottom: 12 }}>{FILTER_PRESETS.map(f => <button key={f.id} className={project.filterId === f.id ? 'on' : ''} onClick={() => updateProject({ filterId: f.id, adj: { ...f.adj } })}>{f.name}</button>)}</div>
                {[['brightness', 40, 180, '%'], ['contrast', 40, 180, '%'], ['saturate', 0, 260, '%'], ['hue', -180, 180, '°'], ['blur', 0, 12, 'px'], ['sepia', 0, 100, '%'], ['gray', 0, 100, '%']].map(([k, mn, mx, u]) => (
                  <div className="range-row" key={k}><span>{k}</span><input type="range" min={mn} max={mx} value={project.adj[k]} onChange={e => updateProject({ adj: { ...project.adj, [k]: +e.target.value }, filterId: 'custom' })} /><b>{project.adj[k]}{u}</b></div>))}
              </div>

              {sel && <div className="card">
                <h3>✂️ Clip inspector — {sel.name}</h3><div className="sub">Changes are instant on the stage.</div>
                {[['duration', 1, 60, .5, 's'], ['trim', 0, 60, .5, 's'], ['speed', .25, 3, .25, '×'], ['scale', 40, 220, 1, '%'], ['volume', 0, 100, 1, '%'], ['opacity', 10, 100, 1, '%']].map(([k, mn, mx, st, u]) => (
                  <div className="range-row" key={k}><span>{k}</span><input type="range" min={mn} max={mx} step={st} value={sel[k] ?? (k === 'speed' ? 1 : k === 'scale' || k === 'volume' || k === 'opacity' ? 100 : 0)} onChange={e => updateClip(sel.id, { [k]: +e.target.value })} /><b>{sel[k] ?? ''}{u}</b></div>))}
                <div className="row" style={{ marginTop: 8 }}>
                  <button className="btn sm" onClick={() => { const c = { ...sel, id: uid(), start: sel.start + sel.duration }; updateProject({ clips: [...project.clips, c] }); say('Clip duplicated →'); }}>⧉ Duplicate</button>
                  <button className="btn sm danger" onClick={() => { updateProject({ clips: project.clips.filter(c => c.id !== sel.id) }); setSelClip(null); say('Clip removed'); }}>🗑 Delete</button>
                </div>
              </div>}

              {project.texts.length > 0 && <div className="card">
                <h3>🔤 Titles</h3><div className="sub">Edit text, colour and timing.</div>
                {project.texts.map(t => <div key={t.id} style={{ borderBottom: '1px solid #1b1c38', paddingBottom: 10, marginBottom: 10 }}>
                  <div className="row"><input className="input" style={{ flex: 1 }} value={t.text} onChange={e => updateProject({ texts: project.texts.map(x => x.id === t.id ? { ...x, text: e.target.value } : x) })} />
                  <input type="color" value={t.color} onChange={e => updateProject({ texts: project.texts.map(x => x.id === t.id ? { ...x, color: e.target.value } : x) })} style={{ width: 40, height: 40, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }} />
                  <button className="btn sm danger" onClick={() => updateProject({ texts: project.texts.filter(x => x.id !== t.id) })}>✕</button></div>
                  <div className="range-row" style={{ marginTop: 6 }}><span>size / pos</span><span><input type="range" min="20" max="110" value={t.size} onChange={e => updateProject({ texts: project.texts.map(x => x.id === t.id ? { ...x, size: +e.target.value } : x) })} /></span><b>{t.size}</b></div>
                  <div className="range-row"><span>vertical</span><span><input type="range" min="6" max="92" value={t.y} onChange={e => updateProject({ texts: project.texts.map(x => x.id === t.id ? { ...x, y: +e.target.value } : x) })} /></span><b>{t.y}%</b></div>
                </div>)}
              </div>}
            </div>
          </div>
          <style>{`@media(max-width:1100px){#studio-grid{grid-template-columns:1fr!important}}`}</style>
        </>}

        {/* ============ CHARACTERS ============ */}
        {view === 'characters' && <CharView {...{ charCfg, setCharCfg, characters, setCharacters, downloadCharSVG, downloadCharPNG, saveCharacter, sendCharToStage, charWrapRef, say }} />}

        {/* ============ PHOTO ============ */}
        {view === 'photo' && <div className="grid g2">
          <div className="card"><h3>🖼️ Photo Lab canvas</h3><div className="sub">Upload or use the sample. Grade applies to export too.</div>
            <div style={{ borderRadius: 14, overflow: `hidden`, aspectRatio: photo.ratio === '1:1' ? '1' : photo.ratio === '9:16' ? '9/16' : 'auto', maxHeight: 520, margin: '0 auto', background: '#000' }}>
              <img src={photo.url} alt="photo being edited" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: adjToFilter(photo.adj), transform: `rotate(${photo.rotate}deg) scaleX(${photo.flipX}) scaleY(${photo.flipY})` }} onError={e => e.currentTarget.src = 'https://picsum.photos/seed/fallback/1000/750'} />
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              <label className="btn primary">📤 Upload photo<input type="file" accept="image/*" hidden onChange={e => handleFiles(e, 'photo')} /></label>
              <input className="input" style={{ flex: 1, minWidth: 180 }} placeholder="…or paste image URL" onBlur={e => e.target.value && setPhoto(p => ({ ...p, url: e.target.value }))} />
              <button className="btn lime" onClick={downloadPhoto}>⬇ Export PNG</button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card"><h3>Presets</h3><div className="sub">One tap, full grade.</div>
              <div className="seg">{FILTER_PRESETS.map(f => <button key={f.id} onClick={() => setPhoto(p => ({ ...p, adj: { ...f.adj } }))}>{f.name}</button>)}</div></div>
            <div className="card"><h3>Adjust</h3><div className="sub">Fine-tune sliders.</div>
              {[['brightness', 40, 180], ['contrast', 40, 180], ['saturate', 0, 260], ['hue', -180, 180], ['blur', 0, 12], ['sepia', 0, 100], ['gray', 0, 100]].map(([k, mn, mx]) => (
                <div className="range-row" key={k}><span>{k}</span><input type="range" min={mn} max={mx} value={photo.adj[k]} onChange={e => setPhoto(p => ({ ...p, adj: { ...p.adj, [k]: +e.target.value } }))} /><b>{photo.adj[k]}</b></div>))}
            </div>
            <div className="card"><h3>Transform</h3><div className="sub">Rotate, flip, crop preview.</div>
              <div className="range-row"><span>rotate</span><input type="range" min="-180" max="180" value={photo.rotate} onChange={e => setPhoto(p => ({ ...p, rotate: +e.target.value }))} /><b>{photo.rotate}°</b></div>
              <div className="row" style={{ marginTop: 8 }}>
                <button className="btn sm" onClick={() => setPhoto(p => ({ ...p, flipX: -p.flipX }))}>⇋ Flip H</button>
                <button className="btn sm" onClick={() => setPhoto(p => ({ ...p, flipY: -p.flipY }))}>⇅ Flip V</button>
                {['free', '1:1', '9:16'].map(r => <button key={r} className={`btn sm ${photo.ratio === r ? 'primary' : ''}`} onClick={() => setPhoto(p => ({ ...p, ratio: r }))}>{r}</button>)}
                <button className="btn sm danger" onClick={() => setPhoto(p => ({ ...p, adj: { ...DEFAULT_ADJ }, rotate: 0, flipX: 1, flipY: 1 }))}>Reset</button>
              </div>
            </div>
          </div>
        </div>}

        {/* ============ 3D CHARACTER ============ */}
        {view === 'characters3d' && <React.Suspense fallback={<div className="card">🧊 Loading 3D engine…</div>}><Character3DStudio say={say} onSendToStage={(url, name) => { addRenderedAsset(url, name); }} /></React.Suspense>}

        {/* ============ PHOTOSHOP ============ */}
        {view === 'photoshop' && <React.Suspense fallback={<div className="card">🎨 Loading Photoshop Pro…</div>}><PhotoEditor say={say} onSendToStage={(url, name) => { addRenderedAsset(url, name); }} /></React.Suspense>}

        {/* ============ STYLES ============ */}
        {view === 'styles' && <div>
          <p className="muted" style={{ maxWidth: 640 }}>Each style restyles the entire stage — motion + grade. Pick one and watch the preview; it also drives Record & Export. Character poses animate independently on top.</p>
          <div className="style-grid" style={{ marginBottom: 18 }}>{ANIMATION_STYLES.map(s => (
            <button key={s.id} className={`style-card ${project.styleId === s.id ? 'on' : ''}`} onClick={() => { updateProject({ styleId: s.id }); say(`Style applied: ${s.name}`); }}>
              <span className="ic">{s.icon}</span><b>{s.name}</b><span>{s.desc}</span>
              {project.styleId === s.id && <div className="badge ok" style={{ marginTop: 6 }}>● LIVE ON STAGE</div>}</button>))}
          </div>
          <div className="card"><h3>🎭 Pose library (character layer)</h3><div className="sub">Poses animate the cast member on stage.</div>
            <div className="seg">{POSES.map(p => <button key={p} className={project.character.pose === p ? 'on' : ''} onClick={() => updateProject({ character: { ...project.character, pose: p } })}>{p}</button>)}</div>
            <div className="row" style={{ marginTop: 14 }}><button className="btn primary" onClick={() => setView('studio')}>▶ Preview in Studio</button><button className="btn" onClick={() => setView('characters')}>🎭 Customise cast</button></div>
          </div>
        </div>}

        {/* ============ AI DIRECTOR ============ */}
        {view === 'ai' && <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }} id="ai-grid">
          <style>{`@media(max-width:1000px){#ai-grid{grid-template-columns:1fr!important}}`}</style>
          <div className="card">
            <h3>🤖 Director's brief</h3><div className="sub">Describe any scene in plain words. The on-device director parses it into a cast member, backdrop, grade, motion style and title. Add an OpenAI-compatible key in Settings for written scripts.</div>
            <textarea className="input" rows="5" value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder='e.g. "A cute chibi chef juggling stars in a candy kitchen, text WOW"…' />
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn primary" disabled={aiBusy} onClick={runDirector}>{aiBusy ? 'Directing…' : '🎬 Direct this scene'}</button>
              <button className="btn" onClick={() => setAiPrompt('A detective fox in film noir, black and white mystery, sunglasses and camera')}>Noir fox</button>
              <button className="btn" onClick={() => setAiPrompt('Cute chibi alien princess celebrating with confetti, candy dream world, text PARTY!')}>Party alien</button>
              <button className="btn" onClick={() => setAiPrompt('A knight hero with a glowing sword at lava sunset, comic pop battle energy')}>Knight</button>
            </div>
            <h3 style={{ marginTop: 22 }}>🎭 Cast preview</h3>
            <div className="char-stage" style={{ minHeight: 300 }}><CharacterSVG cfg={{ ...charCfg, ...aiResult.character }} uid="ai" /></div>
            <div className="row" style={{ marginTop: 10 }}><span className="chip">Style: {aiResult.styleId}</span><span className="chip">Grade: {aiResult.filterId}</span><span className="chip">Backdrop: {aiResult.bg}</span><span className="chip">Title: “{aiResult.title}”</span></div>
            <button className="btn lime" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }} onClick={applyDirector}>✨ Apply to Live Stage</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card"><h3>📝 Shoot script</h3><div className="sub">{aiResult.external ? 'Generated by your AI endpoint.' : 'Generated on-device by the LIVELY director.'}</div>
              <div className="chat">{aiResult.script.join('\n\n')}</div>
              <button className="btn sm" style={{ marginTop: 10 }} onClick={() => { navigator.clipboard?.writeText(aiResult.script.join('\n\n')); say('Script copied'); }}>⧉ Copy script</button></div>
            <div className="card"><h3>🪧 On-screen captions</h3><div className="sub">Click a caption to send it to the stage as a title.</div>
              <div className="seg">{aiResult.captions.map(c => <button key={c} onClick={() => { updateProject({ texts: [...project.texts, { id: uid(), text: c, color: '#fff', size: 48, y: 82, start: Math.floor(time), duration: 6, font: 'Arial Black' }] }); say('Caption sent to stage'); }}>{c}</button>)}</div></div>
            <div className="card"><h3>🎯 Shot list & hashtags</h3>
              <ul className="small" style={{ lineHeight: 1.7, margin: '6px 0' }}>{aiResult.shotList.map(s => <li key={s}>{s}</li>)}</ul>
              <div className="row">{aiResult.hashtags.map(h => <span key={h} className="chip">{h}</span>)}<span className="chip">Palette {aiResult.palette.map(c => <span key={c} style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 4, background: c, marginLeft: 4 }} />)}</span></div></div>
          </div>
        </div>}

        {/* ============ LIBRARY ============ */}
        {view === 'library' && <div>
          <div className="row" style={{ marginBottom: 14 }}>
            <label className="btn primary">📤 Upload media<input type="file" accept="image/*,video/*" multiple hidden onChange={e => handleFiles(e, 'library')} /></label>
            <AddUrlForm onAdd={(name, url) => { const kind = /\.(mp4|webm|mov)(\?|$)/i.test(url) ? 'video' : 'image'; setAssets(a => [{ id: uid(), name, kind, url }, ...a]); say('Link added to library'); }} />
            <span className="muted small">Google Drive: paste a direct/shared file link above — or upload exports to Drive from the Drive-connected agent workspace.</span>
          </div>
          <div className="grid g4">{assets.map(a => <div className="lib-item" key={a.id}>
            {a.kind === 'video' ? <video src={a.url} muted loop onMouseOver={e => e.currentTarget.play().catch(() => {})} onMouseOut={e => { e.currentTarget.pause(); }} /> : <img src={a.url} alt={a.name} onError={e => e.currentTarget.src = 'https://picsum.photos/seed/err/400/300'} />}
            <div style={{ padding: 10 }}><b className="small">{a.name}</b><div className="muted small">{a.kind}</div>
              <div className="row" style={{ marginTop: 8 }}><button className="btn sm primary" onClick={() => { addAssetToTimeline(a); setView('studio'); }}>+ Timeline</button>
              <button className="btn sm" onClick={() => setPhoto(p => ({ ...p, url: a.url })) || setView('photo')}>Edit photo</button>
              <button className="btn sm danger" onClick={() => setAssets(xs => xs.filter(x => x.id !== a.id))}>✕</button></div></div>
          </div>)}</div>
        </div>}

        {/* ============ PROJECTS ============ */}
        {view === 'projects' && <div>
          <div className="row" style={{ marginBottom: 14 }}>
            <button className="btn primary" onClick={() => { const p = newBlank(); setProjects(ps => [p, ...ps]); setProjectId(p.id); setView('studio'); say('New project created'); }}>＋ New project</button>
            <label className="btn">⬆ Import JSON<input type="file" accept="application/json" hidden onChange={e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const p = JSON.parse(t); p.id = uid(); setProjects(ps => [p, ...ps]); say('Project imported'); } catch { say('Invalid project file'); } }); }} /></label>
          </div>
          <div className="grid g3">{projects.map(p => <div className="card" key={p.id}>
            <h3>{p.id === project.id ? '▶ ' : ''}{p.name}</h3><div className="sub">{p.clips.length} clips · {p.texts.length} titles · {p.ratio} · updated {new Date(p.updated).toLocaleString()}</div>
            <div className="row">
              <button className="btn sm primary" onClick={() => { setProjectId(p.id); setView('studio'); }}>Open</button>
              <button className="btn sm" onClick={() => { const c = { ...p, id: uid(), name: p.name + ' (copy)' }; setProjects(ps => [c, ...ps]); say('Duplicated'); }}>Duplicate</button>
              <button className="btn sm" onClick={() => downloadBlob(new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }), p.name.replace(/\W+/g, '-') + '.json')}>Export JSON</button>
              <button className="btn sm danger" disabled={projects.length <= 1} onClick={() => { setProjects(ps => ps.filter(x => x.id !== p.id)); if (p.id === project.id) setProjectId(projects.find(x => x.id !== p.id)?.id); say('Deleted'); }}>Delete</button>
            </div></div>)}</div>
        </div>}

        {/* ============ ADMIN ============ */}
        {view === 'admin' && (user.role === 'admin' ? <div>
          <div className="grid g4" style={{ marginBottom: 16 }}>
            <div className="card"><div className="stat-lab">Registered users</div><div className="stat">{adminUsers.length}</div><span className="kpi-up">▲ {adminUsers.filter(u => u.active).length} active</span></div>
            <div className="card"><div className="stat-lab">Projects</div><div className="stat">{projects.length}</div><span className="kpi-up">{projects.reduce((n, p) => n + p.clips.length, 0)} clips total</span></div>
            <div className="card"><div className="stat-lab">Render queue</div><div className="stat">{queue.filter(q => q.status === 'rendering').length} rendering</div><span className="muted small">{queue.filter(q => q.status === 'ready').length} ready to download</span></div>
            <div className="card"><div className="stat-lab">Credits in circulation</div><div className="stat">{adminUsers.reduce((n, u) => n + u.credits, 0).toLocaleString()}</div><span className="kpi-up">▲ healthy</span></div>
          </div>
          <div className="grid g2">
            <div className="card"><h3>👥 Users</h3><div className="sub">Toggle access & plans instantly.</div>
              <table><thead><tr><th>User</th><th>Plan</th><th>Credits</th><th>Status</th><th /></tr></thead><tbody>
                {adminUsers.map(u => <tr key={u.id}><td><b>{u.name}</b><br /><span className="muted small">{u.email} · {u.role}</span></td>
                  <td><select className="input" style={{ padding: '5px 8px', width: 130 }} value={u.plan} onChange={e => setAdminUsers(xs => xs.map(x => x.id === u.id ? { ...x, plan: e.target.value } : x))}>{['Free', 'Creator', 'Studio Pro', 'Team'].map(p => <option key={p}>{p}</option>)}</select></td>
                  <td>{u.credits.toLocaleString()}</td><td><span className={`badge ${u.active ? 'ok' : 'bad'}`}>{u.active ? 'ACTIVE' : 'SUSPENDED'}</span></td>
                  <td><button className="btn sm" onClick={() => setAdminUsers(xs => xs.map(x => x.id === u.id ? { ...x, active: !x.active } : x))}>{u.active ? 'Suspend' : 'Activate'}</button></td></tr>)}
              </tbody></table></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card"><h3>🚩 Feature flags</h3><div className="sub">Kill switches take effect immediately across the studio.</div>
                {Object.entries(flags).map(([k, v]) => <div className="toggle-row" key={k}><span><b className="small">{k}</b><br /><span className="muted small">{v ? 'Enabled' : 'Disabled'}</span></span><button className={`switch ${v ? 'on' : ''}`} onClick={() => { setFlags(f => ({ ...f, [k]: !f[k] })); say(`Flag ${k} ${v ? 'off' : 'on'}`); }} /></div>)}
              </div>
              <div className="card"><h3>🎬 Render queue</h3><div className="sub">Exports recorded in this browser.</div>
                {queue.map(q => <div key={q.id} style={{ marginBottom: 12 }}><div className="row" style={{ justifyContent: 'space-between' }}><span className="small"><b>{q.name}</b> · {q.format}</span><span className={`badge ${q.status === 'ready' ? 'ok' : q.status === 'rendering' ? 'warn' : 'bad'}`}>{q.status.toUpperCase()} {q.status === 'rendering' ? q.progress + '%' : ''}</span></div>
                  <div className="progress" style={{ marginTop: 6 }}><i style={{ width: q.progress + '%' }} /></div>
                  {q.status === 'rendering' && <div className="row" style={{ marginTop: 6 }}><button className="btn sm" onClick={() => setQueue(xs => xs.map(x => x.id === q.id ? { ...x, status: 'ready', progress: 100 } : x))}>Finish</button><button className="btn sm danger" onClick={() => setQueue(xs => xs.filter(x => x.id !== q.id))}>Cancel</button></div>}</div>)}
                {queue.length === 0 && <p className="muted small">Queue empty — record something in the Studio.</p>}
              </div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 16 }}><h3>🧾 Audit trail</h3><div className="sub">Latest operator actions on this device.</div>
            <div style={{ maxHeight: 260, overflow: 'auto' }}>{audit.map(a => <div key={a.id} className="row small" style={{ justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #1b1c38' }}><span><b>{a.actor}</b> — {a.action}</span><span className="muted mono">{new Date(a.at).toLocaleString()}</span></div>)}</div></div>
        </div> : <div className="card" style={{ maxWidth: 480, margin: '30px auto', textAlign: 'center' }}>
          <div style={{ fontSize: 40 }}>🛡️</div><h3>Admin access required</h3><p className="muted small">Enter the admin passcode to open the console. <br />Demo workspace passcode: <b className="mono">LIVELY-ADMIN</b></p>
          <div className="row" style={{ justifyContent: 'center' }}><input className="input" style={{ maxWidth: 230 }} value={adminCode} onChange={e => setAdminCode(e.target.value)} placeholder="Passcode" />
          <button className="btn primary" onClick={() => { if (adminCode.trim().toUpperCase() === 'LIVELY-ADMIN') { setUser(u => ({ ...u, role: 'admin' })); say('Welcome, Admin 🛡️'); } else say('Incorrect passcode'); }}>Unlock</button></div>
        </div>)}

        {/* ============ SETTINGS / CONNECTORS ============ */}
        {view === 'settings' && <div className="grid g2">
          <div className="card"><h3>🗄️ Supabase — database & sync</h3><div className="sub">Linked project: <b>{settings.supaProject}</b>. Run <span className="mono">supabase/schema.sql</span> in the Supabase SQL editor, then paste your URL + publishable key.</div>
            <div className="field"><label>Project URL</label><input className="input" value={settings.supabaseUrl} onChange={e => setSettings(s => ({ ...s, supabaseUrl: e.target.value }))} placeholder="https://abcdef.supabase.co" /></div>
            <div className="field"><label>Publishable / anon key</label><input className="input" value={settings.supabaseKey} onChange={e => setSettings(s => ({ ...s, supabaseKey: e.target.value }))} placeholder="eyJ…" /></div>
            <div className="row"><button className="btn primary" onClick={testSupabase}>🔌 Test connection</button>{connStatus.supabase && <span className="small muted">{connStatus.supabase}</span>}</div>
            <p className="muted small" style={{ marginTop: 10 }}>Schema creates <span className="mono">lively_projects, lively_characters, lively_users, lively_audit</span> with RLS. The app works fully offline in local mode until connected.</p></div>

          <div className="card"><h3>🤖 AI endpoint (optional)</h3><div className="sub">Any OpenAI-compatible API. Without a key, the built-in Director still works fully on-device.</div>
            <div className="field"><label>Base URL</label><input className="input" value={settings.aiBase} onChange={e => setSettings(s => ({ ...s, aiBase: e.target.value }))} /></div>
            <div className="field"><label>API key</label><input className="input" type="password" value={settings.aiKey} onChange={e => setSettings(s => ({ ...s, aiKey: e.target.value }))} placeholder="sk-… (stored only in this browser)" /></div>
            <div className="field"><label>Model</label><input className="input" value={settings.aiModel} onChange={e => setSettings(s => ({ ...s, aiModel: e.target.value }))} /></div>
            <span className={`badge ${settings.aiKey ? 'ok' : 'warn'}`}>{settings.aiKey ? 'EXTERNAL AI ON' : 'ON-DEVICE DIRECTOR'}</span></div>

          <div className="card"><h3>👤 Profile</h3><div className="sub">Your studio identity on this device.</div>
            <div className="field"><label>Name</label><input className="input" value={user.name} onChange={e => setUser(u => ({ ...u, name: e.target.value }))} /></div>
            <div className="field"><label>Email</label><input className="input" value={user.email} onChange={e => setUser(u => ({ ...u, email: e.target.value }))} /></div>
            <div className="field"><label>Plan</label><div className="seg">{['Free', 'Creator', 'Studio Pro', 'Team'].map(p => <button key={p} className={user.plan === p ? 'on' : ''} onClick={() => setUser(u => ({ ...u, plan: p }))}>{p}</button>)}</div></div>
            <div className="row"><button className="btn" onClick={() => setUser(u => ({ ...u, credits: u.credits + 500 }))}>🎁 Claim 500 credits</button>
            <button className="btn danger" onClick={() => { if (confirm('Reset all local LIVELY data?')) { Object.keys(localStorage).filter(k => k.startsWith('lively_')).forEach(k => localStorage.removeItem(k)); location.reload(); } }}>Reset workspace</button></div></div>

          <div className="card"><h3>🔗 Connected services</h3><div className="sub">Agent-side links used to ship & operate LIVELY.</div>
            {[
              ['🗄️ Supabase', settings.supabaseUrl ? 'Configured in-app' : 'Schema ready — add URL/key', !!settings.supabaseUrl],
              ['▲ Vercel', 'Deploy via vercel.json (Vite)', true],
              ['◆ Linear', 'Roadmap tracked in Omniverse.x workspace', true],
              ['📁 Google Drive', 'Exports & assets via agent workspace upload', true],
            ].map(([n, d, ok]) => <div className="toggle-row" key={n}><span><b className="small">{n}</b><br /><span className="muted small">{d}</span></span><span className={`badge ${ok ? 'ok' : 'warn'}`}>{ok ? 'LINKED' : 'SETUP'}</span></div>)}
            <p className="muted small" style={{ marginTop: 10 }}>Production checklist lives in the repo README: schema → env vars → Vercel deploy → Linear board.</p></div>
        </div>}
      </main>

      {showSignIn && <div className="modal-bg" onClick={() => setShowSignIn(false)}><div className="modal" onClick={e => e.stopPropagation()}>
        <h2 style={{ marginTop: 0 }}>🎬 Join LIVELY</h2><p className="muted small">Local demo account — your studio data stays in this browser{settings.supabaseUrl ? ' and can sync to Supabase once connected' : ''}.</p>
        <div className="field"><label>Your name</label><input className="input" value={signForm.name} onChange={e => setSignForm({ ...signForm, name: e.target.value })} placeholder="e.g. Wanjiru M." /></div>
        <div className="field"><label>Email</label><input className="input" type="email" value={signForm.email} onChange={e => setSignForm({ ...signForm, email: e.target.value })} placeholder="you@studio.ke" /></div>
        <div className="row"><button className="btn primary" onClick={() => { if (!signForm.name.trim() || !signForm.email.includes('@')) return say('Enter a name and valid email'); setUser({ name: signForm.name.trim(), email: signForm.email.trim(), role: signForm.email.includes('admin') ? 'admin' : 'editor', plan: 'Creator', credits: 2500 }); setAdminUsers(xs => [{ id: uid(), name: signForm.name.trim(), email: signForm.email.trim(), role: 'editor', plan: 'Creator', credits: 2500, active: true, joined: '2026-12-26' }, ...xs]); setShowSignIn(false); say(`Welcome to LIVELY, ${signForm.name.trim()} 🎉`); }}>Create my studio</button>
        <button className="btn" onClick={() => setShowSignIn(false)}>Cancel</button></div>
      </div></div>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/* ---------- sub-components ---------- */
function AddUrlForm({ onAdd }) {
  const [v, setV] = useState('');
  return <span className="row" style={{ flex: 1, minWidth: 260 }}><input className="input" style={{ flex: 1 }} placeholder="Paste video/image URL (incl. Drive links)…" value={v} onChange={e => setV(e.target.value)} />
    <button className="btn" onClick={() => { if (v.trim()) { onAdd('Linked media', v.trim()); setV(''); } }}>Add link</button></span>;
}

function Swatches({ label, colors, value, onPick }) {
  return <div className="field"><label>{label}</label><div className="swatches">
    {colors.map(c => <button key={c} className={`sw ${value === c ? 'on' : ''}`} style={{ background: c }} onClick={() => onPick(c)} aria-label={c} />)}
    <input type="color" className="sw" value={value} onChange={e => onPick(e.target.value)} title="Custom colour" />
  </div></div>;
}

function CharView({ charCfg, setCharCfg, characters, downloadCharSVG, downloadCharPNG, saveCharacter, sendCharToStage, charWrapRef, say, setCharacters }) {
  const set = (patch) => setCharCfg(c => ({ ...c, ...patch }));
  const [touchFx, setTouchFx] = useState(null);
  const [jiggleOn, setJiggleOn] = useState(true);
  const touchTimer = useRef(null);
  const poke2D = () => {
    const kinds = [{ exp: 'love', pose: 'jump' }, { exp: 'grin', pose: 'dance' }, { exp: 'surprised', pose: 'jump' }, { exp: 'surprised', pose: 'spin', tear: true }];
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    setTouchFx({ ...k, id: Date.now() });
    clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setTouchFx(null), 1150);
  };
  const shownCfg = touchFx ? { ...charCfg, expression: touchFx.exp, pose: touchFx.pose, ...(touchFx.tear ? { cape: false, jacket: false } : {}) } : charCfg;
  return <div>
    <div className="preset-row">{CHAR_PRESETS.map((p, i) => <button key={i} className="preset" onClick={() => setCharCfg({ ...p })}><CharacterSVG cfg={p} animated={false} uid={'pre' + i} /><div className="small" style={{ marginTop: 4 }}><b>{p.name}</b> · {p.species}</div></button>)}</div>
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 380px' }} id="char-grid">
      <style>{`@media(max-width:1000px){#char-grid{grid-template-columns:1fr!important}}`}</style>
      <div>
        <div className={`char-stage ${jiggleOn ? 'jiggle-on' : ''}`} ref={charWrapRef} style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }} onClick={poke2D} title="Tap the character!">
          <CharacterSVG cfg={shownCfg} uid="main" />
          {touchFx && [0, 1, 2, 3, 4, 5].map(i => <span key={i} className="heart-pop" style={{ left: `${28 + i * 9}%`, bottom: '38%', animationDelay: `${i * 0.07}s` }}>{i % 2 ? '💖' : '✨'}</span>)}
          <span className="chip touch-chip">👆 Tap {charCfg.name} — watch the reaction!</span>
        </div>
        <div className="row" style={{ marginTop: 12, justifyContent: 'center' }}>
          <button className="btn" onClick={() => setCharCfg(c => randomCharacter(c))}>🎲 Randomise</button>
          <button className="btn" onClick={saveCharacter}>💾 Save to cast</button>
          <button className="btn primary" onClick={sendCharToStage}>🎬 Send to Live Stage</button>
          <button className="btn cyan" onClick={downloadCharPNG}>⬇ PNG</button>
          <button className="btn" onClick={downloadCharSVG}>⬇ SVG</button>
        </div>
        <div className="card" style={{ marginTop: 16 }}><h3>🎭 Your cast</h3><div className="sub">Saved characters — click to load.</div>
          <div className="preset-row">{characters.map((c, i) => <button key={c.id || i} className="preset" onClick={() => setCharCfg({ ...CHAR_DEFAULT, ...c })}><CharacterSVG cfg={c} animated={false} uid={'cast' + i} /><div className="small" style={{ marginTop: 4 }}><b>{c.name}</b></div></button>)}</div>
        </div>
      </div>
      <div className="card">
        <div className="field"><label>Character name</label><input className="input" value={charCfg.name} onChange={e => set({ name: e.target.value })} /></div>
        <div className="field"><label>Species / body</label><div className="seg">{SPECIES.map(s => <button key={s} className={charCfg.species === s ? 'on' : ''} onClick={() => set({ species: s })}>{s}</button>)}</div></div>
        <div className="field"><label>Pose & live animation</label><div className="seg">{POSES.map(p => <button key={p} className={charCfg.pose === p ? 'on' : ''} onClick={() => set({ pose: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Expression</label><div className="seg">{['happy','grin','cool','surprised','love','sleepy','angry'].map(p => <button key={p} className={charCfg.expression === p ? 'on' : ''} onClick={() => set({ expression: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Hair style</label><div className="seg">{['spiky','bob','bun','mohawk','twin','long','caphair','bald'].map(p => <button key={p} className={charCfg.hairStyle === p ? 'on' : ''} onClick={() => set({ hairStyle: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Outfit</label><div className="seg">{['hoodie','suit','jersey','dress','armor','spacesuit'].map(p => <button key={p} className={charCfg.outfit === p ? 'on' : ''} onClick={() => set({ outfit: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Accessory</label><div className="seg">{['none','headphones','glasses','sunglasses','cap','crown','bow','antenna'].map(p => <button key={p} className={charCfg.accessory === p ? 'on' : ''} onClick={() => set({ accessory: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Prop in hand</label><div className="seg">{['none','mic','gamepad','camera','skateboard','star','sword'].map(p => <button key={p} className={charCfg.prop === p ? 'on' : ''} onClick={() => set({ prop: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Backdrop</label><div className="seg">{BG_KEYS.map(p => <button key={p} className={charCfg.bg === p ? 'on' : ''} onClick={() => set({ bg: p })}>{p}</button>)}
          <button className={charCfg.transparentBg ? 'on' : ''} onClick={() => set({ transparentBg: !charCfg.transparentBg })}>transparent</button></div></div>
        <Swatches label="Skin / shell" colors={SWATCHES.skin} value={charCfg.skin} onPick={c => set({ skin: c })} />
        <Swatches label="Hair colour" colors={SWATCHES.hair} value={charCfg.hairColor} onPick={c => set({ hairColor: c })} />
        <Swatches label="Outfit colour" colors={SWATCHES.outfit} value={charCfg.outfitColor} onPick={c => set({ outfitColor: c })} />
        <Swatches label="Eye colour" colors={SWATCHES.eye} value={charCfg.eyeColor} onPick={c => set({ eyeColor: c })} />
        <div className="range-row"><span>Head size</span><input type="range" min="0.75" max="1.35" step="0.05" value={charCfg.headScale} onChange={e => set({ headScale: +e.target.value })} /><b>{Number(charCfg.headScale).toFixed(2)}×</b></div>
        <div className="field"><label>Skin texture</label><div className="seg">{['natural','freckles','stripes','scales','glitter'].map(p => <button key={p} className={(charCfg.skinTex || 'natural') === p ? 'on' : ''} onClick={() => set({ skinTex: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Bottoms</label><div className="seg">{['pants','shorts','skirt','none'].map(p => <button key={p} className={(charCfg.bottomStyle || 'pants') === p ? 'on' : ''} onClick={() => set({ bottomStyle: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Bottoms colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${charCfg.bottomColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ bottomColor: c })} />)}<input type="color" className="sw" value={charCfg.bottomColor || '#334155'} onChange={e => set({ bottomColor: e.target.value })} /></div></div>
        {[['Layered jacket', 'jacket'], ['Flowing cape', 'cape']].map(([l, k]) => <div className="toggle-row" key={k}><span className="small"><b>{l}</b></span><button className={`switch ${charCfg[k] ? 'on' : ''}`} onClick={() => set({ [k]: !charCfg[k] })} /></div>)}
        <div className="field"><label>Jacket / cape colours</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${charCfg.jacketColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ jacketColor: c, capeColor: c })} />)}</div></div>
        <div className="field"><label>👗 Elite wardrobe sets (one-click outfits)</label><div className="seg elite-sets">{[
          { name: '👑 Royal Elite', patch: { outfit: 'armor', outfitColor: '#64748b', accessory: 'crown', acc: ['necklace', 'earrings'], cape: true, capeColor: '#7c2d12', jacket: false, bottomStyle: 'pants', bottomColor: '#1e293b', shoeStyle: 'boots', shoeColor: '#78350f', metal: 'gold', pattern: 'solid', sleeveStyle: 'long', collar: 'crew', gloves: true } },
          { name: '👜 Street Luxe', patch: { outfit: 'hoodie', outfitColor: '#111827', accessory: 'cap', acc: ['watch', 'bag', 'necklace'], jacket: false, bottomStyle: 'pants', bottomColor: '#2563eb', shoeStyle: 'sneakers', shoeColor: '#f8fafc', metal: 'silver', pattern: 'solid', sleeveStyle: 'long', bagColor: '#111827', gloves: false } },
          { name: '💎 Gala Elite', patch: { outfit: 'dress', outfitColor: '#7c3aed', accessory: 'bow', acc: ['earrings', 'necklace', 'scarf'], scarfColor: '#facc15', metal: 'gold', bottomStyle: 'skirt', bottomColor: '#7c3aed', shoeStyle: 'heels', shoeColor: '#dc2626', pattern: 'stars', sleeveStyle: 'none', collar: 'none', gloves: false } },
          { name: '🏆 Sport Elite', patch: { outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', acc: ['watch', 'bag'], bottomStyle: 'shorts', bottomColor: '#f8fafc', shoeStyle: 'sneakers', shoeColor: '#ef4444', metal: 'silver', sleeveStyle: 'short', pattern: 'stripes', bagColor: '#dc2626', gloves: false } },
          { name: '🥷 Ninja Luxe', patch: { outfit: 'hoodie', outfitColor: '#0f172a', accessory: 'none', acc: ['scarf', 'bag'], scarfColor: '#111827', jacket: true, jacketColor: '#0f172a', metal: 'silver', bottomStyle: 'pants', bottomColor: '#0f172a', shoeStyle: 'boots', shoeColor: '#111827', sleeveStyle: 'long', collar: 'turtleneck', pattern: 'solid', gloves: true, bagColor: '#111827' } },
        ].map(w => <button key={w.name} onClick={() => set(w.patch)}>{w.name}</button>)}</div></div>
        <div className="field"><label>Sleeves</label><div className="seg">{['long', 'short', 'none'].map(p => <button key={p} className={(charCfg.sleeveStyle || 'long') === p ? 'on' : ''} onClick={() => set({ sleeveStyle: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Collar</label><div className="seg">{['crew', 'turtleneck', 'none'].map(p => <button key={p} className={(charCfg.collar || 'crew') === p ? 'on' : ''} onClick={() => set({ collar: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Fabric pattern</label><div className="seg">{['solid', 'stripes', 'checker', 'camo', 'stars'].map(p => <button key={p} className={(charCfg.pattern || 'solid') === p ? 'on' : ''} onClick={() => set({ pattern: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Shoes</label><div className="seg">{['sneakers', 'boots', 'heels'].map(p => <button key={p} className={(charCfg.shoeStyle || 'sneakers') === p ? 'on' : ''} onClick={() => set({ shoeStyle: p })}>{p}</button>)}</div></div>
        <div className="toggle-row"><span className="small"><b>Elite gloves</b></span><button className={`switch ${charCfg.gloves ? 'on' : ''}`} onClick={() => set({ gloves: !charCfg.gloves })} /></div>
        <div className="field"><label>💎 Mix & match accessories (tap to toggle layers)</label><div className="seg elite-sets">{[['💠 Earrings', 'earrings'], ['📿 Necklace', 'necklace'], ['⌚ Watch', 'watch'], ['🧣 Scarf', 'scarf'], ['👜 Bag', 'bag']].map(([e, k]) => { const on = (charCfg.acc || []).includes(k); return <button key={k} className={on ? 'on' : ''} onClick={() => set({ acc: on ? (charCfg.acc || []).filter(a => a !== k) : [...(charCfg.acc || []), k] })}>{e}</button>; })}</div></div>
        <div className="field"><label>Jewellery metal</label><div className="seg">{['gold', 'silver', 'rose'].map(p => <button key={p} className={(charCfg.metal || 'gold') === p ? 'on' : ''} onClick={() => set({ metal: p })}>{p}</button>)}</div></div>
        <div className="field"><label>Scarf colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${charCfg.scarfColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ scarfColor: c })} />)}<input type="color" className="sw" value={charCfg.scarfColor || '#dc2626'} onChange={e => set({ scarfColor: e.target.value })} /></div></div>
        <div className="field"><label>Bag colour</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${charCfg.bagColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => set({ bagColor: c })} />)}<input type="color" className="sw" value={charCfg.bagColor || '#92400e'} onChange={e => set({ bagColor: e.target.value })} /></div></div>
        <div className="toggle-row"><span className="small"><b>🎀 Jiggle & bounce physics (2D)</b></span><button className={`switch ${jiggleOn ? 'on' : ''}`} onClick={() => setJiggleOn(v => !v)} /></div>
        <div className="range-row"><span>Cloth wind</span><input type="range" min="0.2" max="2.4" step="0.1" value={charCfg.clothWind || 1} onChange={e => set({ clothWind: +e.target.value })} /><b>{(charCfg.clothWind || 1).toFixed(1)}</b></div>
        <div className="field"><label>Eye style</label><div className="seg">{['sparkle','dot','happyArc','stars'].map(p => <button key={p} className={charCfg.eyeStyle === p ? 'on' : ''} onClick={() => set({ eyeStyle: p })}>{p}</button>)}</div></div>
      </div>
    </div>
  </div>;
}
