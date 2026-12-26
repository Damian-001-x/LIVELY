import React, { useEffect, useMemo, useRef, useState, lazy, Suspense } from 'react';
import Character2D, { CHAR_DEFAULT, CHAR_PRESETS, WARDROBE_SETS, SWATCHES, POSES, SPECIES, BG_KEYS, randomCharacter, svgNodeToPNG } from './engine/Character2D.jsx';
import { AI_STYLES, GRADE_CSS, directScene, suggestCaption, randomScenePrompt } from './engine/AIDirector.js';

const Character3DStudio = lazy(() => import('./engine/Character3D.jsx'));
const PhotoEditor = lazy(() => import('./engine/PhotoEditor.jsx'));

/* LIVELY v7 — Noir Atelier application shell (written from scratch). */

const NAV = [
  { sec: 'Studio' },
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'live', label: 'Live Studio', icon: '▶' },
  { id: 'char2d', label: 'Character 2D', icon: '☺' },
  { id: 'char3d', label: 'Character 3D Pro', icon: '⬢' },
  { id: 'photo', label: 'Photoshop Pro', icon: '✦' },
  { id: 'lab', label: 'Photo Lab', icon: '◐' },
  { sec: 'Manage' },
  { id: 'projects', label: 'Projects', icon: '▤' },
  { id: 'library', label: 'Library', icon: '▦' },
  { id: 'admin', label: 'Admin', icon: '⚙' },
  { id: 'settings', label: 'Settings', icon: '☷' },
];
const TITLES = {
  home: ['Welcome to the Atelier', 'Live video, animated characters, pro 3D and photo — one calm, elite studio.'],
  live: ['Live Studio', 'Compose scenes, direct with AI, record cinematic WebM.'],
  char2d: ['Character Generator', 'Procedural 2D characters with wardrobe, jewellery and cloth physics.'],
  char3d: ['3D Pro Studio', 'Ultra-realism PBR editor: outliner, gizmo, rig, timeline, cinematic FX.'],
  photo: ['Photoshop Pro', 'Layered editor with tear tool and 3× ultra exports.'],
  lab: ['Photo Lab', 'Grade and finish photography with precision controls.'],
  projects: ['Projects', 'Your saved work across every studio.'],
  library: ['Library', 'Renders, recordings and snapshots.'],
  admin: ['Admin', 'System status, connectors and audit trail.'],
  settings: ['Settings', 'Studio preferences and data.'],
};

function load(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v != null ? v : fallback; } catch { return fallback; } }
function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }
function download(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; a.click(); }

export default function App() {
  const [view, setView] = useState('home');
  const [toast, setToast] = useState('');
  const [charCfg, setCharCfg] = useState(() => ({ ...CHAR_DEFAULT, ...load('lively_char_v7', {}) }));
  const [cast2d, setCast2d] = useState(() => load('lively_cast2d_v7', []));
  const [projects, setProjects] = useState(() => load('lively_projects_v7', []));
  const [renders, setRenders] = useState(() => load('lively_renders_v7', []));
  const [audit, setAudit] = useState(() => load('lively_audit_v7', []));
  const [settings, setSettings] = useState(() => ({ name: 'Creator', quality: '1080p', autosave: true, ...load('lively_settings_v7', {}) }));
  const [stageMedia, setStageMedia] = useState('');
  const [stageText, setStageText] = useState('STAY LIVELY');
  const [textSize, setTextSize] = useState(56);
  const [textColor, setTextColor] = useState('#ffffff');
  const [textPos, setTextPos] = useState(62);
  const [aspect, setAspect] = useState('16/9');
  const [grade, setGrade] = useState('none');
  const [aiStyle, setAiStyle] = useState('none');
  const [showChar, setShowChar] = useState(true);
  const [charSide, setCharSide] = useState('right');
  const [charScale, setCharScale] = useState(34);
  const [playing, setPlaying] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recQuality, setRecQuality] = useState('1080p');
  const [clips, setClips] = useState(() => load('lively_clips_v7', [{ id: 1, name: 'Opening', media: '', kind: 'scene' }]));
  const [selClip, setSelClip] = useState(1);
  const [playT, setPlayT] = useState(0);
  const [aiPrompt, setAiPrompt] = useState('A knight hero with a glowing sword at lava sunset, comic pop battle energy');
  const [aiPlan, setAiPlan] = useState(null);
  const [charTear, setCharTear] = useState(false);
  const [jiggleOn, setJiggleOn] = useState(true);
  const [hearts, setHearts] = useState([]);
  const [touchMsg, setTouchMsg] = useState('👆 Tap the character!');
  const [supabaseState, setSupabaseState] = useState('checking…');
  const charSvgRef = useRef(null);
  const stageCharRef = useRef(null);
  const recRef = useRef(null);

  useEffect(() => { save('lively_char_v7', charCfg); }, [charCfg]);
  useEffect(() => { save('lively_cast2d_v7', cast2d); }, [cast2d]);
  useEffect(() => { save('lively_projects_v7', projects); }, [projects]);
  useEffect(() => { save('lively_renders_v7', renders); }, [renders]);
  useEffect(() => { save('lively_clips_v7', clips); }, [clips]);
  useEffect(() => { save('lively_settings_v7', settings); }, [settings]);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) { setSupabaseState('not configured'); return; }
    import('@supabase/supabase-js').then(({ createClient }) => {
      const sb = createClient(url, key);
      sb.from('lively_projects').select('id', { count: 'exact', head: true }).then(({ error }) => {
        setSupabaseState(error ? 'connected (table pending)' : 'connected ✓');
      }).catch(() => setSupabaseState('unreachable'));
    }).catch(() => setSupabaseState('sdk error'));
  }, []);

  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => setPlayT(t => (t + 0.05) % 30), 50);
    return () => clearInterval(iv);
  }, [playing]);

  function say(msg) {
    setToast(msg);
    setAudit(a => [{ ts: new Date().toISOString(), msg }, ...a].slice(0, 80));
    setTimeout(() => setToast(''), 2700);
  }
  const setChar = (patch) => setCharCfg(c => ({ ...c, ...patch }));
  const pushRender = (url, name) => setRenders(r => [{ id: Date.now(), url, name, ts: Date.now() }, ...r].slice(0, 60));

  function addClip(name, media, kind) {
    const c = { id: Date.now(), name, media, kind };
    setClips(cs => [...cs, c]); setSelClip(c.id);
    if (media) setStageMedia(media);
    say(`Scene “${name}” added 🎬`);
  }

  async function snapshotStage() {
    const url = await svgNodeToPNG(stageCharRef.current, 2);
    if (url) { pushRender(stageMedia || url, 'Stage snapshot'); download(url, 'lively-stage.png'); say('Stage snapshot exported 📸'); }
  }

  async function recordWebM() {
    if (recording) { recRef.current?.stop?.(); return; }
    try {
      const dims = { '720p': [1280, 720], '1080p': [1920, 1080], '1440p': [2560, 1440] }[recQuality] || [1920, 1080];
      const cv = document.createElement('canvas'); cv.width = dims[0]; cv.height = dims[1];
      const ctx = cv.getContext('2d');
      let charImg = null;
      const pngUrl = await svgNodeToPNG(stageCharRef.current, 2);
      if (pngUrl) { charImg = new Image(); await new Promise(r => { charImg.onload = r; charImg.onerror = r; charImg.src = pngUrl; }); }
      let mediaImg = null;
      if (stageMedia) { mediaImg = new Image(); mediaImg.crossOrigin = 'anonymous'; await new Promise(r => { mediaImg.onload = r; mediaImg.onerror = r; mediaImg.src = stageMedia; }); }
      const stream = cv.captureStream(30);
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => window.MediaRecorder?.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 12_000_000 } : undefined);
      const chunks = []; recRef.current = rec;
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        setRecording(false);
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        pushRender(url, `Recording ${recQuality}`);
        download(url, `lively-${recQuality}.webm`);
        say('Recording saved 🎥 WebM exported');
      };
      const t0 = performance.now();
      const draw = () => {
        if (!recording && rec.state === 'inactive') return;
        const t = (performance.now() - t0) / 1000;
        ctx.fillStyle = '#141210'; ctx.fillRect(0, 0, cv.width, cv.height);
        if (mediaImg && mediaImg.naturalWidth) {
          const s = Math.max(cv.width / mediaImg.naturalWidth, cv.height / mediaImg.naturalHeight);
          ctx.drawImage(mediaImg, (cv.width - mediaImg.naturalWidth * s) / 2, (cv.height - mediaImg.naturalHeight * s) / 2, mediaImg.naturalWidth * s, mediaImg.naturalHeight * s);
        }
        ctx.filter = GRADE_CSS[grade] || 'none';
        if (showChar && charImg) {
          const cw = cv.width * (charScale / 100) * 1.9, ch = cw * 1.3;
          const bob = Math.sin(t * 2.2) * cv.height * 0.012;
          const x = charSide === 'left' ? cv.width * 0.03 : cv.width - cw - cv.width * 0.03;
          ctx.drawImage(charImg, x, cv.height - ch - cv.height * 0.03 + bob, cw, ch);
        }
        ctx.filter = 'none';
        ctx.font = `900 ${textSize * (cv.width / 1280)}px Arial`;
        ctx.textAlign = 'center'; ctx.fillStyle = textColor;
        ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
        ctx.fillText(stageText, cv.width / 2, cv.height * (textPos / 100));
        ctx.shadowBlur = 0;
      };
      const iv = setInterval(draw, 33);
      rec.onstop = () => { clearInterval(iv); setRecording(false); const blob = new Blob(chunks, { type: 'video/webm' }); const url = URL.createObjectURL(blob); pushRender(url, `Recording ${recQuality}`); download(url, `lively-${recQuality}.webm`); say('Recording saved 🎥'); };
      rec.start(); setRecording(true); say(`● Recording ${recQuality}… tap again to stop`);
      draw();
    } catch (e) { say('Recording unavailable: ' + e.message); }
  }

  function applyAI() {
    const plan = directScene(aiPrompt);
    setAiPlan(plan);
    setGrade(plan.grade); setAiStyle(plan.styleId);
    setChar({ pose: plan.pose });
    setStageText(plan.caption);
    say(`AI Director: ${plan.mood} mood → ${plan.grade} grade · ${plan.styleId} motion 🎬`);
  }

  function charStageTap(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    const id = Date.now() + Math.random();
    const emojis = ['💖', '❤️', '✨', '🫶', '⭐'];
    setHearts(h => [...h, { id, x, y, emoji: emojis[Math.floor(Math.random() * emojis.length)] }]);
    setTimeout(() => setHearts(h => h.filter(x2 => x2.id !== id)), 1150);
    setCharTear(false);
    setTouchMsg('💖 Boop! The character loves that.');
    setChar({ expression: 'love' });
    setTimeout(() => setChar(c => ({ ...c, expression: c.expression === 'love' ? 'happy' : c.expression })), 1400);
  }

  const Sw = ({ label, colors, value, onPick, custom }) => <div className="field"><label>{label}</label><div className="swatches">{colors.map(c => <button key={c} className={`sw ${value === c ? 'on' : ''}`} style={{ background: c }} onClick={() => onPick(c)} />)}{custom && <input type="color" className="sw" value={value} onChange={e => onPick(e.target.value)} />}</div></div>;
  const SegRow = ({ label, val, opts, on }) => <div className="field"><label>{label}</label><div className="seg">{opts.map(o => <button key={o} className={val === o ? 'on' : ''} onClick={() => on(o)}>{o}</button>)}</div></div>;
  const RangeRow = ({ label, val, mn, mx, st = 0.05, on, fmt }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={val} onChange={e => on(+e.target.value)} /><b>{fmt ? fmt(val) : Number(val).toFixed(2)}</b></div>;

  const aiCls = (AI_STYLES.find(s => s.id === aiStyle) || {}).cls || '';
  const storageMB = useMemo(() => { try { return (JSON.stringify(localStorage).length / 1048576).toFixed(2); } catch { return '0'; } }, [view]);

  async function exportCharPNG() {
    const url = await svgNodeToPNG(charSvgRef.current, 3);
    if (url) { pushRender(url, `${charCfg.name} 2D`); download(url, `${charCfg.name}-2d.png`); say('Character PNG exported 🖼'); }
  }
  function exportCharSVG() {
    if (!charSvgRef.current) return;
    const xml = new XMLSerializer().serializeToString(charSvgRef.current);
    const u = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    download(u, `${charCfg.name}.svg`); setTimeout(() => URL.revokeObjectURL(u), 5000);
    say('Character SVG exported ✒');
  }
  async function sendCharToStage() {
    const url = await svgNodeToPNG(charSvgRef.current, 2);
    if (url) { setStageMedia(url); pushRender(url, `${charCfg.name} → Stage`); say('Sent to Live Stage 🎬'); setView('live'); }
  }

  const shownCfg = charTear ? { ...charCfg, cape: false, jacket: false } : charCfg;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo"><div className="logo-mark">L</div><div className="logo-text"><b>LIVELY</b><span>Studio</span></div></div>
        {NAV.map((n, i) => n.sec
          ? <div key={i} className="side-sec">{n.sec}</div>
          : <button key={n.id} className={`nav-item ${view === n.id ? 'active' : ''}`} onClick={() => setView(n.id)}><span className="ic">{n.icon}</span><span className="lbl">{n.label}</span></button>)}
        <div className="side-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ color: 'var(--text)' }}>Supabase</b><span className={`dot ${supabaseState.includes('connected') ? '' : 'off'}`} /></div>
          <div style={{ marginTop: 4 }}>{supabaseState}</div>
          <div style={{ marginTop: 8 }}>Vercel · production<br />Linear · OMN · Drive · synced</div>
        </div>
      </aside>
      <main className={`main ${view === 'char2d' || view === 'char3d' ? 'main-creation' : ''}`}>
        <div className="topbar">
          <div><h1>{TITLES[view][0]}</h1><p>{TITLES[view][1]}</p></div>
          <div className="spacer" />
          <span className="chip"><span className={`dot ${supabaseState.includes('connected') ? '' : 'off'}`} /> {supabaseState}</span>
          <button className="btn primary" onClick={() => { const p = { id: Date.now(), name: `${charCfg.name} project`, type: 'Character', ts: Date.now(), cfg: charCfg }; setProjects(ps => [p, ...ps]); say('Project saved 💾'); }}>+ New Project</button>
        </div>

        {view === 'home' && <Home go={setView} renders={renders} projects={projects} clips={clips} say={say} />}
        {view === 'live' && (
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px' }} id="live-grid">
            <style>{`@media(max-width:1050px){#live-grid{grid-template-columns:1fr!important}}`}</style>
            <div>
              <div className="stage-wrap">
                <div className={`stage ratio-${aspect.replace('/', 'x')}`} style={{ filter: GRADE_CSS[grade] !== 'none' ? 'none' : undefined }}>
                  {stageMedia
                    ? (stageMedia.startsWith('data:video') || stageMedia.endsWith('.webm') || stageMedia.endsWith('.mp4')
                      ? <video className="stage-media" src={stageMedia} autoPlay loop muted playsInline />
                      : <img className="stage-media" src={stageMedia} alt="" style={{ filter: GRADE_CSS[grade] || 'none' }} />)
                    : <div className="stage-empty"><div><div style={{ fontSize: 44, marginBottom: 8 }}>🎬</div><div style={{ fontFamily: 'var(--serif)', fontSize: 20 }}>Your stage is empty</div><p className="muted small">Upload media, send a 3D render, or add a scene below.</p></div></div>}
                  {showChar && <div className={`stage-char ${charSide === 'left' ? 'left' : ''} ${aiCls} ${jiggleOn ? 'jiggle-on' : ''}`} style={{ width: `${charScale}%` }}>
                    <Character2D ref={stageCharRef} cfg={shownCfg} animated />
                  </div>}
                  <div className="stage-text" style={{ top: `${textPos}%`, fontSize: textSize, color: textColor }}>{stageText}</div>
                </div>
                <div className="transport">
                  <button className="tbtn play" onClick={() => setPlaying(v => !v)} title="Play / pause preview">{playing ? '❚❚' : '▶'}</button>
                  <button className="tbtn" onClick={() => setPlayT(0)} title="Back to start">⏮</button>
                  <input className="scrub" type="range" min="0" max="30" step="0.05" value={playT} onChange={e => setPlayT(+e.target.value)} />
                  <span className="mono small muted">{playT.toFixed(1)}s</span>
                  <button className={`btn ${recording ? 'danger' : 'primary'}`} onClick={recordWebM}>{recording ? '● Stop & save' : '● Record WebM'}</button>
                  <button className="btn" onClick={snapshotStage}>📸 Snapshot</button>
                </div>
              </div>
              <div className="timeline">
                <div className="tl-head"><span>Scenes</span><span>{clips.length} clips · {recQuality} recording</span></div>
                <div className="tl-track">
                  <div className="tl-label">Scene</div>
                  {clips.map((c, i) => <button key={c.id} className={`clip ${selClip === c.id ? 'sel' : ''}`} style={{ background: ['#7c3aed', '#b45309', '#0e7490', '#9d174d', '#365314'][i % 5] }} onClick={() => { setSelClip(c.id); if (c.media) setStageMedia(c.media); }}>{c.name}</button>)}
                  <div className="playhead" style={{ left: `calc(52px + ${(playT / 30) * 320}px)` }} />
                </div>
                <div className="row">
                  <button className="btn sm" onClick={() => addClip(`Scene ${clips.length + 1}`, stageMedia, 'scene')}>+ Add current as scene</button>
                  <button className="btn sm danger" onClick={() => { if (clips.length > 1) { setClips(cs => cs.filter(c => c.id !== selClip)); say('Scene removed'); } }}>Remove selected</button>
                </div>
              </div>
              <div className="row" style={{ marginTop: 14 }}>
                <input type="file" accept="image/*,video/*" className="input" style={{ maxWidth: 320 }} onChange={e => { const f = e.target.files?.[0]; if (!f) return; const url = URL.createObjectURL(f); setStageMedia(url); say(`Media “${f.name}” loaded`); }} />
                <button className="btn sm" onClick={() => setStageMedia('https://picsum.photos/seed/livelystage/1600/900')}>Load backdrop photo</button>
                <button className="btn sm" onClick={() => setStageMedia('')}>Clear stage</button>
              </div>
            </div>
            <div className="card">
              <h3>🎬 AI Director</h3><div className="sub">Describe the vibe — get grade, motion, pose & caption.</div>
              <textarea className="input" rows="3" value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} />
              <div className="row" style={{ margin: '10px 0' }}>
                <button className="btn primary sm" onClick={applyAI}>✦ Direct this scene</button>
                <button className="btn sm" onClick={() => setAiPrompt(randomScenePrompt())}>🎲 Surprise me</button>
              </div>
              {aiPlan && <div className="lib-item" style={{ marginBottom: 12 }}><div><b className="small">Plan · {aiPlan.mood}</b><div className="small muted">Grade {aiPlan.grade} · Motion {aiPlan.styleId} · Pose {aiPlan.pose}<br />Shots: {aiPlan.shotList.join(' → ')}</div></div></div>}
              <SegRow label="Animation style" val={aiStyle} opts={AI_STYLES.map(s => s.name)} on={v => { const s = AI_STYLES.find(x => x.name === v); setAiStyle(s?.id || 'none'); }} />
              <SegRow label="Colour grade" val={grade} opts={Object.keys(GRADE_CSS)} on={setGrade} />
              <SegRow label="Aspect ratio" val={aspect} opts={['16/9', '9/16', '1/1', '4/5']} on={setAspect} />
              <SegRow label="Recording quality" val={recQuality} opts={['720p', '1080p', '1440p']} on={setRecQuality} />
              <div className="field"><label>Stage text</label><input className="input" value={stageText} onChange={e => setStageText(e.target.value)} /></div>
              <div className="row">
                <button className="btn sm" onClick={() => setStageText(suggestCaption(stageText))}>✦ AI caption</button>
                <input type="color" className="sw" value={textColor} onChange={e => setTextColor(e.target.value)} title="Text colour" />
              </div>
              <RangeRow label="Text size" val={textSize} mn={20} mx={120} st={1} on={setTextSize} fmt={v => Math.round(v) + 'px'} />
              <RangeRow label="Text vertical" val={textPos} mn={8} mx={92} st={1} on={setTextPos} fmt={v => Math.round(v) + '%'} />
              <RangeRow label="Character size" val={charScale} mn={16} mx={55} st={1} on={setCharScale} fmt={v => Math.round(v) + '%'} />
              <SegRow label="Character side" val={charSide} opts={['left', 'right']} on={setCharSide} />
              <div className="toggle-row"><span className="small"><b>Show character</b></span><button className={`switch ${showChar ? 'on' : ''}`} onClick={() => setShowChar(v => !v)} /></div>
              <div className="toggle-row"><span className="small"><b>🎀 Jiggle & bounce (2D)</b></span><button className={`switch ${jiggleOn ? 'on' : ''}`} onClick={() => setJiggleOn(v => !v)} /></div>
              <div className="toggle-row"><span className="small"><b>✂ Tear clothes (tap stage)</b></span><button className={`switch ${charTear ? 'on' : ''}`} onClick={() => setCharTear(v => !v)} /></div>
              <div className="field" style={{ marginTop: 10 }}><label>Character pose (overlay)</label><div className="seg">{POSES.map(p => <button key={p} className={charCfg.pose === p ? 'on' : ''} onClick={() => setChar({ pose: p })}>{p}</button>)}</div></div>
            </div>
          </div>
        )}

        {view === 'char2d' && (
          <div className="char2d-shell">
            <div className="preset-row creation-presets">{CHAR_PRESETS.map((p, i) => <button key={i} className="preset" onClick={() => setCharCfg({ ...CHAR_DEFAULT, ...p })}><div className="preset-icon" style={{ fontSize: 34, padding: '14px 0' }}>{i === 1 ? '🤖' : i === 2 ? '🧸' : i === 5 ? '🦊' : i === 4 ? '👽' : i === 3 ? '🛹' : '🎧'}</div><div className="small"><b>{p.name}</b><br /><span className="muted">{p.species} · {p.outfit}</span></div></button>)}</div>
            <div className="char2d-workspace">
              <div className="char2d-center">
                <div className={`stage-wrap char-stage char2d-stage ${jiggleOn ? 'jiggle-on' : ''}`} onClick={charStageTap}>
                  <span className="chip stage-name-chip">☺ {shownCfg.name} · {shownCfg.species} · {shownCfg.pose}</span>
                  <Character2D ref={charSvgRef} cfg={shownCfg} animated />
                  {hearts.map(h => <span key={h.id} className="heart-pop" style={{ left: `${h.x}%`, top: `${h.y}%` }}>{h.emoji}</span>)}
                  <span className="chip touch-chip" style={{ background: 'rgba(191,160,95,.9)', color: '#171207' }}>{touchMsg}</span>
                </div>
                <div className="creator-dock" aria-label="2D creation actions">
                  <button className="btn" onClick={() => setCharCfg(c => randomCharacter(c))}>🎲 Randomise</button>
                  <button className="btn" onClick={() => { setCast2d(cs => [{ ...charCfg, id: Date.now() }, ...cs].slice(0, 24)); say(`Saved “${charCfg.name}” to cast`); }}>💾 Save to cast</button>
                  <button className="btn cyan" onClick={exportCharPNG}>🖼 Export PNG 3×</button>
                  <button className="btn" onClick={exportCharSVG}>✒ Export SVG</button>
                  <button className="btn primary" onClick={sendCharToStage}>🎬 Send to Live Stage</button>
                  <span className="dock-spacer" />
                  <span className="small muted">Touch test:</span>
                  <button className="btn sm" onClick={() => { setCharTear(true); setTouchMsg('✂️ clothes torn! tap again to restore'); }}>✂ tear</button>
                  <button className="btn sm" onClick={() => { setCharTear(false); setTouchMsg('✨ restored'); }}>restore</button>
                  <button className="btn sm" onClick={() => setChar({ pose: 'dance' })}>dance</button>
                  <button className="btn sm" onClick={() => setChar({ pose: 'jump' })}>jump</button>
                  <button className="btn sm" onClick={() => setChar({ pose: 'wave' })}>wave</button>
                </div>
                <div className="card cast-strip-card"><h3>Saved cast</h3><div className="sub">Tap a character to load it.</div>
                  {cast2d.length === 0 ? <p className="muted small">None yet — style Nova and hit “Save to cast”.</p> :
                    <div className="cast-strip"><div className="seg">{cast2d.map(c => <button key={c.id} onClick={() => setCharCfg({ ...CHAR_DEFAULT, ...c })}>{c.species === 'robot' ? '🤖' : c.species === 'fox' ? '🦊' : '🧍'} {c.name}</button>)}</div></div>}
                </div>
              </div>
              <aside className="card creator-inspector">
                <h3>Creator Inspector</h3><div className="sub">Every control stays beside the vast stage — scroll the rail while you create.</div>
                <div className="field"><label>Character name</label><input className="input" value={charCfg.name} onChange={e => setChar({ name: e.target.value })} /></div>
                <SegRow label="Species / body" val={charCfg.species} opts={SPECIES} on={v => setChar({ species: v })} />
                <SegRow label="Pose & animation" val={charCfg.pose} opts={POSES} on={v => setChar({ pose: v })} />
                <SegRow label="Expression" val={charCfg.expression} opts={['happy', 'grin', 'cool', 'surprised', 'love', 'sleepy', 'angry']} on={v => setChar({ expression: v })} />
                <SegRow label="Hair style" val={charCfg.hairStyle} opts={['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair', 'bald']} on={v => setChar({ hairStyle: v })} />
                <SegRow label="Outfit" val={charCfg.outfit} opts={['hoodie', 'suit', 'jersey', 'dress', 'armor', 'spacesuit']} on={v => setChar({ outfit: v })} />
                <SegRow label="Accessory" val={charCfg.accessory} opts={['none', 'headphones', 'glasses', 'sunglasses', 'cap', 'crown', 'bow', 'antenna']} on={v => setChar({ accessory: v })} />
                <SegRow label="Prop in hand" val={charCfg.prop} opts={['none', 'mic', 'gamepad', 'camera', 'skateboard', 'star', 'sword']} on={v => setChar({ prop: v })} />
                <div className="field"><label>Backdrop</label><div className="seg">{BG_KEYS.map(p => <button key={p} className={charCfg.bg === p ? 'on' : ''} onClick={() => setChar({ bg: p })}>{p}</button>)}<button className={charCfg.transparentBg ? 'on' : ''} onClick={() => setChar({ transparentBg: !charCfg.transparentBg })}>transparent</button></div></div>
                <Sw label="Skin / shell" colors={SWATCHES.skin} value={charCfg.skin} onPick={c => setChar({ skin: c })} custom />
                <Sw label="Hair colour" colors={SWATCHES.hair} value={charCfg.hairColor} onPick={c => setChar({ hairColor: c })} custom />
                <Sw label="Outfit colour" colors={SWATCHES.outfit} value={charCfg.outfitColor} onPick={c => setChar({ outfitColor: c })} custom />
                <Sw label="Eye colour" colors={SWATCHES.eye} value={charCfg.eyeColor} onPick={c => setChar({ eyeColor: c })} custom />
                <RangeRow label="Head size" val={charCfg.headScale} mn={0.75} mx={1.35} on={v => setChar({ headScale: v })} />
                <RangeRow label="Blush" val={charCfg.cheek ?? 1} mn={0} mx={2.2} on={v => setChar({ cheek: v })} />
                <SegRow label="Skin texture" val={charCfg.skinTex || 'natural'} opts={['natural', 'freckles', 'stripes', 'scales', 'glitter']} on={v => setChar({ skinTex: v })} />
                <SegRow label="Bottoms" val={charCfg.bottomStyle || 'pants'} opts={['pants', 'shorts', 'skirt', 'none']} on={v => setChar({ bottomStyle: v })} />
                <Sw label="Bottoms colour" colors={SWATCHES.outfit} value={charCfg.bottomColor} onPick={c => setChar({ bottomColor: c })} custom />
                {[['Layered jacket', 'jacket'], ['Hood up', 'hood'], ['Belt', 'belt'], ['Flowing cape', 'cape']].map(([l, k]) => <div className="toggle-row" key={k}><span className="small"><b>{l}</b></span><button className={`switch ${charCfg[k] ? 'on' : ''}`} onClick={() => setChar({ [k]: !charCfg[k] })} /></div>)}
                <div className="field" style={{ marginTop: 10 }}><label>Jacket / cape colours</label><div className="swatches">{SWATCHES.outfit.map(c => <button key={c} className={`sw ${charCfg.jacketColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setChar({ jacketColor: c, capeColor: c })} />)}</div></div>
                <div className="field"><label>👗 Elite wardrobe sets</label><div className="seg elite-sets">{WARDROBE_SETS.map(w => <button key={w.name} onClick={() => setChar(w.patch)}>{w.name}</button>)}</div></div>
                <SegRow label="Sleeves" val={charCfg.sleeveStyle || 'long'} opts={['long', 'short', 'none']} on={v => setChar({ sleeveStyle: v })} />
                <SegRow label="Collar" val={charCfg.collar || 'crew'} opts={['crew', 'turtleneck', 'none']} on={v => setChar({ collar: v })} />
                <SegRow label="Fabric pattern" val={charCfg.pattern || 'solid'} opts={['solid', 'stripes', 'checker', 'camo', 'stars']} on={v => setChar({ pattern: v })} />
                <SegRow label="Shoes" val={charCfg.shoeStyle || 'sneakers'} opts={['sneakers', 'boots', 'heels']} on={v => setChar({ shoeStyle: v })} />
                <div className="toggle-row"><span className="small"><b>Elite gloves</b></span><button className={`switch ${charCfg.gloves ? 'on' : ''}`} onClick={() => setChar({ gloves: !charCfg.gloves })} /></div>
                <div className="field" style={{ marginTop: 10 }}><label>💎 Mix & match accessories</label><div className="seg elite-sets">{[['💠 Earrings', 'earrings'], ['📿 Necklace', 'necklace'], ['⌚ Watch', 'watch'], ['🧣 Scarf', 'scarf'], ['👜 Bag', 'bag']].map(([e, k]) => { const on = (charCfg.acc || []).includes(k); return <button key={k} className={on ? 'on' : ''} onClick={() => setChar({ acc: on ? (charCfg.acc || []).filter(a => a !== k) : [...(charCfg.acc || []), k] })}>{e}</button>; })}</div></div>
                <SegRow label="Jewellery metal" val={charCfg.metal || 'gold'} opts={['gold', 'silver', 'rose']} on={v => setChar({ metal: v })} />
                <Sw label="Scarf colour" colors={SWATCHES.outfit} value={charCfg.scarfColor} onPick={c => setChar({ scarfColor: c })} custom />
                <Sw label="Bag colour" colors={SWATCHES.outfit} value={charCfg.bagColor} onPick={c => setChar({ bagColor: c })} custom />
                <div className="toggle-row"><span className="small"><b>🎀 Jiggle & bounce physics (2D)</b></span><button className={`switch ${jiggleOn ? 'on' : ''}`} onClick={() => setJiggleOn(v => !v)} /></div>
                <RangeRow label="Cloth wind" val={charCfg.clothWind || 1} mn={0.2} mx={2.4} st={0.1} on={v => setChar({ clothWind: v })} fmt={v => Number(v).toFixed(1)} />
                <SegRow label="Eye style" val={charCfg.eyeStyle} opts={['sparkle', 'dot', 'happyArc', 'stars']} on={v => setChar({ eyeStyle: v })} />
              </aside>
            </div>
          </div>
        )}

        {view === 'char3d' && <Suspense fallback={<div className="card">Loading 3D Pro Studio…</div>}><Character3DStudio say={say} onSendToStage={(url, name) => { setStageMedia(url); pushRender(url, name); say('3D render sent to Live Stage 🎬'); }} /></Suspense>}
        {view === 'photo' && <Suspense fallback={<div className="card">Loading Photoshop Pro…</div>}><PhotoEditor say={say} seedImage={stageMedia} onSendToStage={(url, name) => { setStageMedia(url); pushRender(url, name); say('Photoshop render sent to Live Stage 🎬'); }} /></Suspense>}
        {view === 'lab' && <PhotoLab say={say} pushRender={pushRender} />}
        {view === 'projects' && (
          <div className="grid g3">
            {projects.length === 0 && <div className="card" style={{ gridColumn: '1/-1' }}><h3>No projects yet</h3><p className="muted small">Use “+ New Project” (top right) after styling a character — it saves your current 2D character config.</p></div>}
            {projects.map(p => <div className="card" key={p.id}><h3>{p.name}</h3><div className="sub">{p.type} · {new Date(p.ts).toLocaleString()}</div>
              <div className="row"><button className="btn sm primary" onClick={() => { if (p.cfg) { setCharCfg({ ...CHAR_DEFAULT, ...p.cfg }); setView('char2d'); say('Project opened in Character 2D'); } }}>Open</button>
              <button className="btn sm danger" onClick={() => { setProjects(ps => ps.filter(x => x.id !== p.id)); say('Project deleted'); }}>Delete</button></div></div>)}
          </div>
        )}
        {view === 'library' && (
          <div className="grid g4">
            {renders.length === 0 && <div className="card" style={{ gridColumn: '1/-1' }}><h3>Library is empty</h3><p className="muted small">Recordings, snapshots and 3D/Photoshop renders land here.</p></div>}
            {renders.map(r => <div className="card" key={r.id} style={{ padding: 10 }}>
              {r.url.startsWith('blob:') ? <div style={{ height: 120, display: 'grid', placeItems: 'center', background: 'var(--panel2)', borderRadius: 8, fontSize: 34 }}>🎥</div> : <img src={r.url} alt="" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />}
              <div className="small" style={{ margin: '8px 2px', fontWeight: 600 }}>{r.name}</div>
              <div className="row"><a className="btn sm" href={r.url} download={r.name.replace(/[^\w-]+/g, '_')}>Download</a>
              <button className="btn sm" onClick={() => { setStageMedia(r.url); setView('live'); }}>Stage it</button>
              <button className="btn sm danger" onClick={() => setRenders(rs => rs.filter(x => x.id !== r.id))}>✕</button></div>
            </div>)}
          </div>
        )}
        {view === 'admin' && <AdminView supabaseState={supabaseState} counts={{ projects: projects.length, renders: renders.length, clips: clips.length, cast2d: cast2d.length }} audit={audit} storageMB={storageMB} say={say} />}
        {view === 'settings' && (
          <div className="grid g2">
            <div className="card"><h3>Profile</h3><div className="sub">Shown across the studio.</div>
              <div className="field"><label>Display name</label><input className="input" value={settings.name} onChange={e => setSettings(s => ({ ...s, name: e.target.value }))} /></div>
              <SegRow label="Default recording quality" val={settings.quality} opts={['720p', '1080p', '1440p']} on={v => setSettings(s => ({ ...s, quality: v }))} />
              <div className="toggle-row"><span className="small"><b>Autosave work</b></span><button className={`switch ${settings.autosave ? 'on' : ''}`} onClick={() => setSettings(s => ({ ...s, autosave: !s.autosave }))} /></div>
            </div>
            <div className="card"><h3>Data</h3><div className="sub">Local storage: {storageMB} MB</div>
              <div className="row">
                <button className="btn sm" onClick={() => { const blob = new Blob([JSON.stringify({ charCfg, settings, projects }, null, 2)], { type: 'application/json' }); const u = URL.createObjectURL(blob); download(u, 'lively-config.json'); setTimeout(() => URL.revokeObjectURL(u), 5000); say('Config exported'); }}>Export config JSON</button>
                <label className="btn sm" style={{ cursor: 'pointer' }}>Import config<input type="file" accept="application/json" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (o.charCfg) setCharCfg({ ...CHAR_DEFAULT, ...o.charCfg }); if (o.settings) setSettings(s => ({ ...s, ...o.settings })); say('Config imported ✓'); } catch { say('Invalid config file'); } }} /></label>
                <button className="btn sm danger" onClick={() => { ['lively_char_v7', 'lively_cast2d_v7', 'lively_projects_v7', 'lively_renders_v7', 'lively_clips_v7', 'lively_char3d_v7', 'lively_cast3d_v7', 'lively_ps_v7'].forEach(k => localStorage.removeItem(k)); say('Local studio data cleared'); }}>Clear all local data</button>
              </div>
              <p className="small muted" style={{ marginTop: 12 }}>LIVELY v7.0 “Noir Atelier” — rebuilt from scratch. Ultra-realism pipeline: ACES tone mapping, PBR + IBL, bloom/DOF, supersampled exports to 3×.</p>
            </div>
          </div>
        )}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Home({ go, renders, projects, clips, say }) {
  return <div>
    <div className="grid g4" style={{ marginBottom: 18 }}>
      {[['Projects', projects.length, '▤'], ['Renders', renders.length, '▦'], ['Scenes', clips.length, '🎬'], ['Studios', 4, '✦']].map(([l, v, ic]) =>
        <div className="stat" key={l}><div className="stat-lab">{l}</div><div style={{ fontFamily: 'var(--serif)', fontSize: 34, marginTop: 4 }}>{v} <span style={{ fontSize: 16 }}>{ic}</span></div></div>)}
    </div>
    <div className="grid g3">
      {[
        ['▶', 'Live Studio', 'Record cinematic WebM with AI direction, grades and your character on stage.', 'live'],
        ['⬢', '3D Pro Studio', 'Ultra-realism editor — outliner, gizmo, rigging, keyframes, bloom & DOF.', 'char3d'],
        ['☺', 'Character 2D', 'Procedural characters: wardrobe sets, jewellery, patterns, cloth wind.', 'char2d'],
        ['✦', 'Photoshop Pro', 'Layered editing with brush, blends, crop, tear and 3× exports.', 'photo'],
        ['◐', 'Photo Lab', 'Precision grading for photography — presets and fine controls.', 'lab'],
        ['▤', 'Projects', 'Everything you save, across every studio, in one place.', 'projects'],
      ].map(([ic, t, d, v]) => (
        <button key={v} className="card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => go(v)}>
          <div style={{ fontSize: 26, color: 'var(--gold)', marginBottom: 8 }}>{ic}</div>
          <h3>{t}</h3><p className="muted small" style={{ lineHeight: 1.6 }}>{d}</p>
          <span className="small" style={{ color: 'var(--gold-bright)' }}>Open studio →</span>
        </button>
      ))}
    </div>
    {renders.length > 0 && <div className="card" style={{ marginTop: 18 }}><h3>Recent renders</h3><div className="sub">Your latest exports across the studio.</div>
      <div className="row">{renders.slice(0, 6).map(r => r.url.startsWith('blob:') ? <div key={r.id} className="ps-thumb" style={{ width: 84, height: 64 }}>🎥</div> : <img key={r.id} src={r.url} alt="" style={{ width: 84, height: 64, objectFit: 'cover', borderRadius: 8 }} />)}</div>
    </div>}
    <div className="card" style={{ marginTop: 18 }}><h3>The v7 promise</h3>
      <p className="muted small" style={{ lineHeight: 1.7 }}>LIVELY was rebuilt from zero — new engine, new editor, new noir-atelier design. Ultra realism throughout: PBR materials with image-based lighting, ACES filmic tone mapping, soft shadows, bloom & depth of field, spring-physics cloth, and supersampled exports up to 3× (3600px). Every feature from v1–v6 is retained and elevated.</p>
      <button className="btn primary" onClick={() => go('char3d')}>Enter the 3D Pro Studio →</button>
      <button className="btn" style={{ marginLeft: 8 }} onClick={() => say('HDR pipeline: ACES + IBL + bloom/DOF active in 3D 🎬')}>About ultra realism</button>
    </div>
  </div>;
}

function PhotoLab({ say, pushRender }) {
  const [src, setSrc] = useState('');
  const [preset, setPreset] = useState('none');
  const [adj, setAdj] = useState({ brightness: 1, contrast: 1, saturate: 1, blur: 0, sepia: 0, hue: 0 });
  const imgRef = useRef(null);
  const filter = () => `brightness(${adj.brightness}) contrast(${adj.contrast}) saturate(${adj.saturate}) blur(${adj.blur}px) sepia(${adj.sepia}) hue-rotate(${adj.hue}deg)`;
  const PRESETS = { none: {}, vivid: { saturate: 1.5, contrast: 1.15 }, noir: { saturate: 0, contrast: 1.35, brightness: 0.98 }, vintage: { sepia: 0.55, contrast: 1.05, brightness: 0.97 }, dream: { brightness: 1.14, saturate: 1.2, blur: 0.4 }, cyber: { hue: 18, saturate: 1.4, contrast: 1.25 }, golden: { sepia: 0.3, brightness: 1.08, saturate: 1.2 } };
  function applyPreset(p) { setPreset(p); setAdj(a => ({ brightness: 1, contrast: 1, saturate: 1, blur: 0, sepia: 0, hue: 0, ...(PRESETS[p] || {}) })); }
  async function exportLab(type) {
    if (!src) return;
    const im = await new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.src = src; });
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const ctx = cv.getContext('2d'); ctx.filter = filter(); ctx.drawImage(im, 0, 0);
    cv.toBlob(b => { if (!b) return; const u = URL.createObjectURL(b); download(u, `lively-lab.${type === 'jpeg' ? 'jpg' : type}`); pushRender(u, `Photo Lab ${preset}`); setTimeout(() => URL.revokeObjectURL(u), 4000); say(`Photo Lab export (${type}) 📤`); }, type === 'webp' ? 'image/webp' : type === 'jpeg' ? 'image/jpeg' : 'image/png', 0.95);
  }
  const R = ({ label, k, mn, mx, st = 0.01 }) => <div className="range-row"><span>{label}</span><input type="range" min={mn} max={mx} step={st} value={adj[k]} onChange={e => setAdj(a => ({ ...a, [k]: +e.target.value }))} /><b>{Number(adj[k]).toFixed(2)}</b></div>;
  return <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px' }} id="lab-grid">
    <style>{`@media(max-width:1000px){#lab-grid{grid-template-columns:1fr!important}}`}</style>
    <div className="stage-wrap" style={{ display: 'grid', placeItems: 'center', minHeight: 420, padding: 18 }}>
      {src ? <img ref={imgRef} src={src} alt="" style={{ maxWidth: '100%', maxHeight: 640, borderRadius: 8, filter: filter() }} /> : <div style={{ textAlign: 'center' }}><div style={{ fontSize: 40 }}>◐</div><p className="muted small" style={{ marginTop: 8 }}>Upload a photo to begin grading.</p></div>}
    </div>
    <div className="card">
      <div className="field"><label>Photo</label><input type="file" accept="image/*" className="input" onChange={e => { const f = e.target.files?.[0]; if (f) setSrc(URL.createObjectURL(f)); }} /></div>
      <div className="row" style={{ marginBottom: 12 }}><button className="btn sm" onClick={() => setSrc('https://picsum.photos/seed/labv7/1400/1000')}>Load sample</button></div>
      <div className="field"><label>Presets</label><div className="seg">{Object.keys(PRESETS).map(p => <button key={p} className={preset === p ? 'on' : ''} onClick={() => applyPreset(p)}>{p}</button>)}</div></div>
      <R label="Brightness" k="brightness" mn={0.4} mx={1.8} />
      <R label="Contrast" k="contrast" mn={0.4} mx={1.8} />
      <R label="Saturation" k="saturate" mn={0} mx={2.2} />
      <R label="Blur" k="blur" mn={0} mx={6} st={0.1} />
      <R label="Sepia" k="sepia" mn={0} mx={1} />
      <R label="Hue rotate" k="hue" mn={-180} mx={180} st={1} />
      <div className="row" style={{ marginTop: 12 }}>
        <button className="btn sm primary" onClick={() => exportLab('png')}>PNG</button>
        <button className="btn sm cyan" onClick={() => exportLab('webp')}>WebP</button>
        <button className="btn sm" onClick={() => exportLab('jpeg')}>JPEG</button>
        <button className="btn sm" onClick={() => applyPreset('none')}>Reset</button>
      </div>
    </div>
  </div>;
}

function AdminView({ supabaseState, counts, audit, storageMB, say }) {
  const cards = [
    ['Supabase', supabaseState, 'Database & sync (lively_* schema)'],
    ['Vercel', 'production ✓', 'Auto-deploys from GitHub main'],
    ['GitHub', 'main ✓', 'Damian-001-x/LIVELY'],
    ['Linear', 'OMN ✓', 'Project updates posted per release'],
    ['Google Drive', 'linked ✓', 'Production folder synced'],
  ];
  return <div>
    <div className="grid g3" style={{ marginBottom: 18 }}>
      {Object.entries(counts).map(([k, v]) => <div className="stat" key={k}><div className="stat-lab">{k}</div><div style={{ fontFamily: 'var(--serif)', fontSize: 30 }}>{v}</div><div className="small muted">local workspace</div></div>)}
    </div>
    <div className="grid g2">
      <div className="card"><h3>Connectors</h3><div className="sub">All linked services powering LIVELY.</div>
        {cards.map(([n, s, d]) => <div className="toggle-row" key={n}><span><b className="small">{n}</b><div className="small muted">{d}</div></span><span className="badge ok">{s}</span></div>)}
        <div className="toggle-row"><span className="small"><b>Local storage used</b></span><span className="mono small">{storageMB} MB</span></div>
      </div>
      <div className="card"><h3>Audit trail</h3><div className="sub">Recent studio activity (this device).</div>
        <div style={{ maxHeight: 340, overflow: 'auto' }}>
          {audit.length === 0 ? <p className="muted small">No activity yet — actions across the studio are logged here.</p> :
            audit.map((a, i) => <div key={i} className="lib-item" style={{ marginBottom: 6 }}><span className="mono small muted">{new Date(a.ts).toLocaleTimeString()}</span><span className="small">{a.msg}</span></div>)}
        </div>
        <button className="btn sm" style={{ marginTop: 10 }} onClick={() => say('Audit trail is stored locally on this device')}>About audit</button>
      </div>
    </div>
  </div>;
}
