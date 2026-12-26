import React, { useEffect, useRef, useState } from 'react';

/* LIVELY v7 — Photoshop Pro (written from scratch).
   Layered canvas editor: image/text/shape/paint layers, blend
   modes, brush + eraser + eyedropper, crop, transform, undo/redo,
   grade presets, drag-to-tear, ultra exports. */

export const PS_W = 1200, PS_H = 900;
const TOOLS = [
  ['select', '✥', 'Move / select layer'], ['brush', '🖌', 'Brush'], ['eraser', '⌫', 'Eraser'],
  ['picker', '💧', 'Eyedropper'], ['text', 'T', 'Text'], ['rect', '▭', 'Rectangle'],
  ['ellipse', '⬯', 'Ellipse'], ['tear', '✂', 'Tear tool — drag to rip'], ['crop', '⬔', 'Crop'],
];
const BLENDS = ['source-over', 'multiply', 'screen', 'overlay', 'soft-light', 'hard-light', 'difference', 'exclusion', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hue', 'saturation', 'luminosity'];
const GRADES = {
  none: 'None', vivid: 'saturate(1.4) contrast(1.12)', cinematic: 'contrast(1.18) saturate(0.82) sepia(0.22)',
  noir: 'grayscale(1) contrast(1.3)', vintage: 'sepia(0.5) contrast(1.05) brightness(0.96)', dream: 'brightness(1.12) saturate(1.15)',
  cyber: 'saturate(1.35) contrast(1.25) hue-rotate(14deg)', warm: 'sepia(0.3) saturate(1.15) brightness(1.05)',
};
let uid = 1;
const nid = () => uid++;

function loadImage(src) {
  return new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
}

export default function PhotoEditor({ say, seedImage, onSendToStage }) {
  const canvasRef = useRef(null), wrapRef = useRef(null);
  const [layers, setLayers] = useState([]);
  const [selId, setSelId] = useState(null);
  const [tool, setTool] = useState('select');
  const [color, setColor] = useState('#bfa05f');
  const [brush, setBrush] = useState(14);
  const [bgColor, setBgColor] = useState('#171512');
  const [grade, setGrade] = useState('none');
  const [crop, setCrop] = useState(null);
  const [tear, setTear] = useState(null); // {points:[{x,y}], offset}
  const [projName, setProjName] = useState('Untitled Masterpiece');
  const histRef = useRef({ stack: [], idx: -1 });
  const dragRef = useRef(null);
  const imgCache = useRef({});

  const sel = layers.find(l => l.id === selId) || layers[layers.length - 1];

  async function ensureImg(src) {
    if (imgCache.current[src]) return imgCache.current[src];
    const im = await loadImage(src);
    imgCache.current[src] = im; return im;
  }

  function snapshot() {
    const entry = JSON.stringify({ layers, crop, tear, bgColor, grade });
    histRef.current.stack = histRef.current.stack.slice(0, histRef.current.idx + 1);
    histRef.current.stack.push(entry);
    if (histRef.current.stack.length > 40) histRef.current.stack.shift();
    histRef.current.idx = histRef.current.stack.length - 1;
  }
  useEffect(() => { snapshot(); /* eslint-disable-next-line */ }, [layers, crop, tear]);
  function undo() {
    if (histRef.current.idx <= 0) return;
    histRef.current.idx--;
    applyHist(histRef.current.stack[histRef.current.idx]);
  }
  function redo() {
    if (histRef.current.idx >= histRef.current.stack.length - 1) return;
    histRef.current.idx++;
    applyHist(histRef.current.stack[histRef.current.idx]);
  }
  function applyHist(entry) {
    try { const o = JSON.parse(entry); setLayers(o.layers); setCrop(o.crop); setTear(o.tear); setBgColor(o.bgColor); setGrade(o.grade); } catch {}
  }

  /* seed image layer */
  useEffect(() => {
    let alive = true;
    (async () => {
      if (layers.length) return;
      const src = (!seedImage || seedImage.startsWith('blob:')) ? 'https://picsum.photos/seed/livelyv7/1200/900' : seedImage;
      try {
        const im = await ensureImg(src);
        if (!alive) return;
        const scale = Math.max(PS_W / im.naturalWidth, PS_H / im.naturalHeight);
        const w = im.naturalWidth * scale, h = im.naturalHeight * scale;
        const base = { id: nid(), type: 'image', name: 'Background photo', src, x: (PS_W - w) / 2, y: (PS_H - h) / 2, w, h, scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true };
        setLayers([base]); setSelId(base.id);
      } catch { if (alive) setLayers([{ id: nid(), type: 'shape', name: 'Canvas', shape: 'rect', x: 0, y: 0, w: PS_W, h: PS_H, color: '#2a2118', scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true }]); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line
  }, [seedImage]);

  /* autosave (best effort) */
  useEffect(() => {
    try { localStorage.setItem('lively_ps_v7', JSON.stringify({ layers: layers.map(l => l.type === 'image' ? { ...l, src: l.src.startsWith('data:') ? l.src : '' } : l), crop, tear, bgColor, grade, projName })); } catch {}
  }, [layers, crop, tear, bgColor, grade, projName]);

  function drawLayer(ctx, l, images) {
    ctx.save();
    ctx.globalAlpha = l.opacity != null ? l.opacity : 1;
    ctx.globalCompositeOperation = l.blend || 'source-over';
    ctx.translate(l.x + (l.w || 0) / 2, l.y + (l.h || 0) / 2);
    ctx.rotate((l.rotation || 0) * Math.PI / 180);
    ctx.scale(l.scale || 1, l.scale || 1);
    ctx.translate(-(l.x + (l.w || 0) / 2), -(l.y + (l.h || 0) / 2));
    if (l.type === 'image') {
      const im = images[l.id];
      if (im) ctx.drawImage(im, l.x, l.y, l.w, l.h);
      else { ctx.fillStyle = '#241f18'; ctx.fillRect(l.x, l.y, l.w, l.h); }
    } else if (l.type === 'shape') {
      ctx.fillStyle = l.color;
      if (l.shape === 'ellipse') { ctx.beginPath(); ctx.ellipse(l.x + l.w / 2, l.y + l.h / 2, l.w / 2, l.h / 2, 0, 0, 7); ctx.fill(); }
      else ctx.fillRect(l.x, l.y, l.w, l.h);
    } else if (l.type === 'text') {
      ctx.fillStyle = l.color; ctx.font = `900 ${l.size || 64}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(l.text || '', l.x + (l.w || 0) / 2, l.y + (l.h || 0) / 2);
    } else if (l.type === 'paint') {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      (l.strokes || []).forEach(s => {
        ctx.strokeStyle = s.erase ? 'rgba(0,0,0,0)' : s.color;
        ctx.globalCompositeOperation = s.erase ? 'destination-out' : (l.blend || 'source-over');
        ctx.lineWidth = s.size;
        ctx.beginPath();
        s.points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  function renderTo(ctx, W, H, images) {
    ctx.save();
    ctx.scale(W / PS_W, H / PS_H);
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, PS_W, PS_H);
    if (crop) { ctx.beginPath(); ctx.rect(crop.x, crop.y, crop.w, crop.h); ctx.clip(); }
    layers.filter(l => l.visible).forEach(l => drawLayer(ctx, l, images));
    ctx.restore();
    if (grade !== 'none' && GRADES[grade]) {
      const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
      tmp.getContext('2d').drawImage(ctx.canvas, 0, 0);
      ctx.save(); ctx.filter = GRADES[grade] === 'none' ? 'none' : GRADES[grade];
      ctx.clearRect(0, 0, W, H); ctx.drawImage(tmp, 0, 0); ctx.restore();
    }
    if (tear && tear.points && tear.points.length > 2) applyTear(ctx, W, H);
  }

  function tearPathTop(ctx) {
    const pts = [...tear.points].sort((a, b) => a.x - b.x);
    ctx.beginPath(); ctx.moveTo(0, 0);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(PS_W, 0); ctx.closePath();
  }
  function tearPathBottom(ctx) {
    const pts = [...tear.points].sort((a, b) => a.x - b.x);
    ctx.beginPath(); ctx.moveTo(0, PS_H);
    pts.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(PS_W, PS_H); ctx.closePath();
  }
  function applyTear(ctx, W, H) {
    const sx = W / PS_W, sy = H / PS_H;
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
    tmp.getContext('2d').drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.scale(sx, sy);
    ctx.fillStyle = '#e8dfc9'; ctx.fillRect(0, 0, PS_W, PS_H);
    // shadow of torn bottom piece
    ctx.save(); ctx.translate(10, 16); tearPathBottom(ctx); ctx.clip(); ctx.drawImage(tmp, -10 / sx, -16 / sy, PS_W, PS_H); ctx.restore();
    ctx.save(); ctx.translate(tear.offset || 0, 0); tearPathBottom(ctx); ctx.clip(); ctx.drawImage(tmp, -(tear.offset || 0), 0, PS_W, PS_H); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, PS_W, PS_H); ctx.restore();
    ctx.save(); tearPathTop(ctx); ctx.clip(); ctx.drawImage(tmp, 0, 0, PS_W, PS_H); ctx.restore();
    // jagged bright edge
    const pts = [...tear.points].sort((a, b) => a.x - b.x);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5; ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
    ctx.restore();
  }

  /* render loop */
  useEffect(() => {
    let alive = true;
    (async () => {
      const images = {};
      for (const l of layers.filter(x => x.type === 'image' && x.src)) {
        try { images[l.id] = await ensureImg(l.src); } catch {}
      }
      if (!alive) return;
      const cv = canvasRef.current; if (!cv) return;
      const ctx = cv.getContext('2d');
      // render at display size via internal res
      renderTo(ctx, PS_W, PS_H, images);
      // selection outline
      const s = layers.find(x => x.id === selId);
      if (s && s.type !== 'paint') {
        ctx.save(); ctx.strokeStyle = '#bfa05f'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
        ctx.strokeRect(s.x - 6, s.y - 6, (s.w || 0) + 12, (s.h || 0) + 12); ctx.restore();
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line
  }, [layers, selId, bgColor, grade, crop, tear]);

  function canvasPos(e) {
    const cv = canvasRef.current, r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (PS_W / r.width), y: (e.clientY - r.top) * (PS_H / r.height) };
  }
  function updateLayer(id, patch) { setLayers(ls => ls.map(l => l.id === id ? { ...l, ...patch } : l)); }

  function onDown(e) {
    const p = canvasPos(e);
    canvasRef.current.setPointerCapture(e.pointerId);
    if (tool === 'picker') {
      const ctx = canvasRef.current.getContext('2d');
      const d = ctx.getImageData(Math.min(PS_W - 1, Math.max(0, p.x)), Math.min(PS_H - 1, Math.max(0, p.y)), 1, 1).data;
      const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
      setColor(hex); say(`Picked ${hex} 🎨`); return;
    }
    if (tool === 'tear') { dragRef.current = { mode: 'tear', pts: [p] }; return; }
    if (tool === 'crop') { dragRef.current = { mode: 'crop', start: p }; return; }
    if (tool === 'brush' || tool === 'eraser') {
      let layer = sel && sel.type === 'paint' ? sel : null;
      if (!layer) {
        layer = { id: nid(), type: 'paint', name: `Paint ${layers.filter(l => l.type === 'paint').length + 1}`, strokes: [], x: 0, y: 0, w: 0, h: 0, scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true };
        setLayers(ls => [...ls, layer]); setSelId(layer.id);
      }
      const stroke = { color, size: brush, erase: tool === 'eraser', points: [p] };
      dragRef.current = { mode: 'paint', layerId: layer.id, stroke };
      setLayers(ls => ls.map(l => l.id === layer.id ? { ...l, strokes: [...(l.strokes || []), stroke] } : l));
      return;
    }
    if (tool === 'rect' || tool === 'ellipse') { dragRef.current = { mode: 'shape', start: p, shape: tool }; return; }
    if (tool === 'text') {
      const text = prompt('Text:', 'LIVELY');
      if (!text) return;
      const size = 72;
      const l = { id: nid(), type: 'text', name: `Text “${text.slice(0, 14)}”`, text, size, color, x: p.x - text.length * size * 0.32, y: p.y - size / 2, w: text.length * size * 0.64, h: size * 1.3, scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true };
      setLayers(ls => [...ls, l]); setSelId(l.id); say('Text layer added ✍'); return;
    }
    // select: hit test topmost
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (l.type === 'paint') continue;
      if (p.x >= l.x && p.x <= l.x + (l.w || 0) && p.y >= l.y && p.y <= l.y + (l.h || 0)) {
        setSelId(l.id);
        dragRef.current = { mode: 'move', id: l.id, dx: p.x - l.x, dy: p.y - l.y };
        return;
      }
    }
  }
  function onMove(e) {
    const d = dragRef.current; if (!d) return;
    const p = canvasPos(e);
    if (d.mode === 'move') updateLayer(d.id, { x: p.x - d.dx, y: p.y - d.dy });
    else if (d.mode === 'paint') {
      d.stroke.points.push(p);
      setLayers(ls => ls.map(l => l.id === d.layerId ? { ...l, strokes: [...(l.strokes || []).slice(0, -1), d.stroke] } : l));
    } else if (d.mode === 'shape') {
      if (d.liveId) updateLayer(d.liveId, { x: Math.min(d.start.x, p.x), y: Math.min(d.start.y, p.y), w: Math.abs(p.x - d.start.x), h: Math.abs(p.y - d.start.y) });
    } else if (d.mode === 'crop') {
      setCrop({ x: Math.min(d.start.x, p.x), y: Math.min(d.start.y, p.y), w: Math.abs(p.x - d.start.x), h: Math.abs(p.y - d.start.y) });
    } else if (d.mode === 'tear') {
      d.pts.push(p);
      setTear({ points: d.pts, offset: 26 });
    }
  }
  function onUp(e) {
    const d = dragRef.current; dragRef.current = null;
    if (!d) return;
    const p = canvasPos(e);
    if (d.mode === 'shape') {
      const w = Math.abs(p.x - d.start.x), h = Math.abs(p.y - d.start.y);
      if (w > 8 && h > 8) {
        const l = { id: nid(), type: 'shape', name: d.shape === 'rect' ? 'Rectangle' : 'Ellipse', shape: d.shape, x: Math.min(d.start.x, p.x), y: Math.min(d.start.y, p.y), w, h, color, scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true };
        setLayers(ls => [...ls, l]); setSelId(l.id); say('Shape added ▭');
      } else if (d.liveId) setLayers(ls => ls.filter(x => x.id !== d.liveId));
    }
    if (d.mode === 'tear' && d.pts.length > 2) {
      setTear({ points: d.pts, offset: 26 });
      say('✂️ Ripped! Drag the Tear slider — Undo restores.');
    }
    if (d.mode === 'crop') say('Crop applied — Clear crop in panel to reset');
    snapshot();
  }

  async function addImageFile(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const im = await ensureImg(url);
      const scale = Math.min(PS_W / im.naturalWidth, PS_H / im.naturalHeight, 1);
      const w = im.naturalWidth * scale, h = im.naturalHeight * scale;
      const l = { id: nid(), type: 'image', name: file.name.slice(0, 24) || 'Image', src: url, x: (PS_W - w) / 2, y: (PS_H - h) / 2, w, h, scale: 1, rotation: 0, opacity: 1, blend: 'source-over', visible: true };
      setLayers(ls => [...ls, l]); setSelId(l.id); say('Image layer added 🖼');
    } catch { say('Could not load that image'); }
  }

  async function exportImage(mult, type) {
    const cv = document.createElement('canvas');
    cv.width = PS_W * mult; cv.height = PS_H * mult;
    const images = {};
    for (const l of layers.filter(x => x.type === 'image' && x.src)) { try { images[l.id] = await ensureImg(l.src); } catch {} }
    renderTo(cv.getContext('2d'), cv.width, cv.height, images);
    const mime = type === 'webp' ? 'image/webp' : type === 'jpeg' ? 'image/jpeg' : 'image/png';
    cv.toBlob(b => {
      if (!b) return;
      const u = URL.createObjectURL(b); const a = document.createElement('a');
      a.href = u; a.download = `${projName.replace(/[^\w-]+/g, '_')}-${mult}x.${type === 'jpeg' ? 'jpg' : type}`; a.click();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
      say(`Exported ${mult}× ${type.toUpperCase()} 📤`);
    }, mime, 0.95);
  }
  async function sendToStage() {
    const cv = document.createElement('canvas'); cv.width = PS_W; cv.height = PS_H;
    const images = {};
    for (const l of layers.filter(x => x.type === 'image' && x.src)) { try { images[l.id] = await ensureImg(l.src); } catch {} }
    renderTo(cv.getContext('2d'), PS_W, PS_H, images);
    onSendToStage?.(cv.toDataURL('image/png'), `${projName} (Photoshop)`);
  }
  function saveProject() {
    const blob = new Blob([JSON.stringify({ layers: layers.map(l => l.type === 'image' ? { ...l, src: l.src.startsWith('data:') ? l.src : '' } : l), grade, bgColor, crop, tear, projName }, null, 2)], { type: 'application/json' });
    const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = 'lively-ps-project.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000); say('Photoshop project saved (JSON)');
  }
  function moveLayer(id, dir) {
    setLayers(ls => {
      const i = ls.findIndex(l => l.id === id); const j = i + dir;
      if (j < 0 || j >= ls.length) return ls;
      const arr = [...ls]; [arr[i], arr[j]] = [arr[j], arr[i]]; return arr;
    });
  }

  return <div>
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 330px' }} id="ps-grid">
      <style>{`@media(max-width:1000px){#ps-grid{grid-template-columns:1fr!important}}`}</style>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div className="ps-tools">
          {TOOLS.map(([id, icon, tip]) => <button key={id} title={tip} className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>{icon}</button>)}
          <div style={{ height: 1, background: 'var(--line)', margin: '6px 2px' }} />
          <button title="Undo" onClick={undo}>↶</button>
          <button title="Redo" onClick={redo}>↷</button>
        </div>
        <div className="ps-canvas-wrap" ref={wrapRef}>
          <canvas ref={canvasRef} width={PS_W} height={PS_H} style={{ width: '100%', maxWidth: 980, cursor: tool === 'select' ? 'move' : 'crosshair' }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} />
        </div>
      </div>
      <div className="card">
        <div className="field"><label>Project name</label><input className="input" value={projName} onChange={e => setProjName(e.target.value)} /></div>
        <div className="field"><label>Brush / colour</label>
          <div className="row">
            <input type="color" className="sw" value={color} onChange={e => setColor(e.target.value)} />
            <input type="range" min="2" max="80" value={brush} onChange={e => setBrush(+e.target.value)} style={{ flex: 1 }} />
            <b className="small">{brush}px</b>
          </div>
        </div>
        <div className="field"><label>Background colour</label>
          <div className="row"><input type="color" className="sw" value={bgColor} onChange={e => setBgColor(e.target.value)} /><span className="small muted mono">{bgColor}</span></div>
        </div>
        <div className="field"><label>Grade preset</label>
          <div className="seg">{Object.keys(GRADES).map(g => <button key={g} className={grade === g ? 'on' : ''} onClick={() => setGrade(g)}>{g}</button>)}</div>
        </div>
        <div className="field"><label>Add image layer</label>
          <input type="file" accept="image/*" className="input" onChange={e => addImageFile(e.target.files?.[0])} />
        </div>
        {tear && <div className="field"><label>✂️ Tear</label>
          <div className="range-row"><span>rip offset</span><input type="range" min="0" max="140" value={tear.offset || 0} onChange={e => setTear({ ...tear, offset: +e.target.value })} /><b>{tear.offset || 0}px</b></div>
          <button className="btn sm" onClick={() => { setTear(null); say('Tear healed ✨'); }}>Heal tear</button>
        </div>}
        {crop && <div className="field"><button className="btn sm" onClick={() => setCrop(null)}>Clear crop</button></div>}
        {sel && <div className="field"><label>Selected · {sel.name}</label>
          <div className="range-row"><span>Opacity</span><input type="range" min="0" max="1" step="0.01" value={sel.opacity != null ? sel.opacity : 1} onChange={e => updateLayer(sel.id, { opacity: +e.target.value })} /><b>{Number(sel.opacity != null ? sel.opacity : 1).toFixed(2)}</b></div>
          <div className="range-row"><span>Scale</span><input type="range" min="0.1" max="3" step="0.01" value={sel.scale || 1} onChange={e => updateLayer(sel.id, { scale: +e.target.value })} /><b>{Number(sel.scale || 1).toFixed(2)}×</b></div>
          <div className="range-row"><span>Rotation</span><input type="range" min="-180" max="180" step="1" value={sel.rotation || 0} onChange={e => updateLayer(sel.id, { rotation: +e.target.value })} /><b>{sel.rotation || 0}°</b></div>
          <div className="field" style={{ marginTop: 8 }}><label>Blend mode</label>
            <div className="seg">{BLENDS.slice(0, 9).map(b => <button key={b} className={(sel.blend || 'source-over') === b ? 'on' : ''} onClick={() => updateLayer(sel.id, { blend: b })}>{b}</button>)}</div>
          </div>
          <div className="row">
            <button className="btn sm" onClick={() => moveLayer(sel.id, 1)}>↑ Forward</button>
            <button className="btn sm" onClick={() => moveLayer(sel.id, -1)}>↓ Back</button>
            <button className="btn sm" onClick={() => { const c = { ...sel, id: nid(), name: sel.name + ' copy' }; setLayers(ls => [...ls, c]); setSelId(c.id); }}>⧉ Duplicate</button>
            <button className="btn sm danger" onClick={() => { setLayers(ls => ls.filter(l => l.id !== sel.id)); setSelId(null); }}>✕ Delete</button>
          </div>
        </div>}
        <div className="field"><label>Layers ({layers.length}) — topmost last</label>
          <div style={{ maxHeight: 320, overflow: 'auto' }}>
            {[...layers].reverse().map(l => (
              <div key={l.id} className={`ps-layer ${sel && sel.id === l.id ? 'sel' : ''}`} onClick={() => setSelId(l.id)}>
                <div className="ps-thumb">{l.type === 'image' && l.src ? <img src={l.src} alt="" /> : l.type === 'text' ? 'T' : l.type === 'paint' ? '🖌' : l.type === 'shape' ? (l.shape === 'ellipse' ? '⬯' : '▭') : '🖼'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="small" style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.name}</div>
                  <div className="small muted">{l.type} · {Math.round(l.opacity != null ? l.opacity : 1) * 100}%</div>
                </div>
                <button className="btn sm" onClick={e => { e.stopPropagation(); updateLayer(l.id, { visible: !l.visible }); }}>{l.visible ? '👁' : '—'}</button>
              </div>
            ))}
            {layers.length === 0 && <p className="small muted">Loading canvas…</p>}
          </div>
        </div>
        <div className="row">
          <button className="btn sm" onClick={saveProject}>💾 Project JSON</button>
          <button className="btn sm" onClick={() => exportImage(1, 'png')}>PNG 1×</button>
          <button className="btn sm" onClick={() => exportImage(2, 'png')}>PNG 2×</button>
          <button className="btn sm" onClick={() => exportImage(3, 'png')}>PNG 3×</button>
          <button className="btn sm cyan" onClick={() => exportImage(2, 'webp')}>WebP 2×</button>
          <button className="btn sm" onClick={() => exportImage(1, 'jpeg')}>JPEG</button>
          <button className="btn sm primary" onClick={sendToStage}>🎬 Send to Live Stage</button>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>Tip: ✂ Tear tool — drag across the image to rip it; adjust the rip offset, export at up to 3× (3600×2700).</p>
      </div>
    </div>
  </div>;
}
