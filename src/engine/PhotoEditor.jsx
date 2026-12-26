import React, { useEffect, useMemo, useRef, useState } from 'react';

const DW = 1200, DH = 900;
const uid = () => Math.random().toString(36).slice(2, 9);
const BLENDS = [['normal', 'Normal'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['darken', 'Darken'], ['lighten', 'Lighten'], ['difference', 'Difference'], ['color-dodge', 'Color Dodge'], ['hue', 'Hue']];
const FONTS = ['Arial Black', 'Arial', 'Georgia', 'Impact', 'Comic Sans MS', 'Courier New'];
const emptyPaint = () => { const c = document.createElement('canvas'); c.width = DW; c.height = DH; return c.toDataURL(); };

const seedLayers = () => ([
  { id: uid(), type: 'image', name: 'Background photo', src: 'https://picsum.photos/seed/livelyps/1200/900', visible: true, opacity: 100, blend: 'normal', x: 0, y: 0, w: DW, h: DH, rot: 0 },
  { id: uid(), type: 'paint', name: 'Paint layer 1', src: emptyPaint(), visible: true, opacity: 100, blend: 'normal', x: 0, y: 0, w: DW, h: DH, rot: 0 },
  { id: uid(), type: 'shape', name: 'Star burst', shape: 'star', fill: '#facc15', visible: true, opacity: 92, blend: 'normal', x: 860, y: 90, w: 220, h: 220, rot: 12 },
  { id: uid(), type: 'text', name: 'Headline text', text: 'LIVELY ✦ PS PRO', color: '#ffffff', size: 84, font: 'Arial Black', visible: true, opacity: 100, blend: 'normal', x: 70, y: 680, w: 900, h: 110, rot: -2 },
]);

export default function PhotoEditor({ say, onSendToStage }) {
  const [layers, setLayers] = useState(() => { try { const s = JSON.parse(localStorage.getItem('lively_ps_layers') || 'null'); return s?.length ? s.map(l => (l.type === 'image' && l.src?.startsWith('blob:')) ? { ...l, src: 'https://picsum.photos/seed/livelyps/1200/900' } : l) : seedLayers(); } catch { return seedLayers(); } });
  const [selId, setSelId] = useState(null);
  const [tool, setTool] = useState('move');
  const [brush, setBrush] = useState({ size: 26, color: '#ec4899', opacity: 90 });
  const [textDraft, setTextDraft] = useState({ text: 'Double-click magic ✦', size: 72, color: '#22d3ee', font: 'Arial Black' });
  const [shapeDraft, setShapeDraft] = useState({ shape: 'rect', fill: '#7c3aed' });
  const [grade, setGrade] = useState({ brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, sepia: 0, gray: 0 });
  const [bgColor, setBgColor] = useState('#101024');
  const [crop, setCrop] = useState(null);          // applied {x,y,w,h}
  const [cropDrag, setCropDrag] = useState(null);  // in-progress
  const [selection, setSelection] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [exportFmt, setExportFmt] = useState('png');
  const canvasRef = useRef(null), wrapRef = useRef(null);
  const imgCache = useRef(new Map()), paintCanvases = useRef(new Map());
  const dragRef = useRef(null);
  const histRef = useRef({ undo: [], redo: [] });
  const [, force] = useState(0);

  useEffect(() => { try { localStorage.setItem('lively_ps_layers', JSON.stringify(layers)); } catch {} }, [layers]);
  const sel = layers.find(l => l.id === selId) || layers[layers.length - 1];
  const gradeStr = `brightness(${grade.brightness}%) contrast(${grade.contrast}%) saturate(${grade.saturate}%) hue-rotate(${grade.hue}deg) blur(${grade.blur}px) sepia(${grade.sepia}%) grayscale(${grade.gray}%)`;

  const snapshot = () => {
    try {
      histRef.current.undo.push(JSON.stringify({ layers, grade, bgColor, crop }));
      if (histRef.current.undo.length > 40) histRef.current.undo.shift();
      histRef.current.redo = [];
    } catch {}
  };
  const restore = (s) => { const d = JSON.parse(s); setLayers(d.layers); setGrade(d.grade); setBgColor(d.bgColor); setCrop(d.crop); force(x => x + 1); };
  const undo = () => { const u = histRef.current.undo; if (!u.length) return say('Nothing to undo'); histRef.current.redo.push(JSON.stringify({ layers, grade, bgColor, crop })); restore(u.pop()); say('Undo ↩'); };
  const redo = () => { const r = histRef.current.redo; if (!r.length) return say('Nothing to redo'); histRef.current.undo.push(JSON.stringify({ layers, grade, bgColor, crop })); restore(r.pop()); say('Redo ↪'); };

  const loadImg = (src) => {
    if (imgCache.current.has(src)) return imgCache.current.get(src);
    const im = new Image(); im.crossOrigin = 'anonymous';
    imgCache.current.set(src, im);
    im.onload = () => drawAll(); im.src = src;
    return im;
  };
  const paintCanvasFor = (layer) => {
    if (!paintCanvases.current.has(layer.id)) {
      const c = document.createElement('canvas'); c.width = DW; c.height = DH;
      paintCanvases.current.set(layer.id, c);
      if (layer.src) { const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0); drawAll(); }; im.src = layer.src; }
    }
    return paintCanvases.current.get(layer.id);
  };

  function drawShape(ctx, l) {
    ctx.fillStyle = l.fill; ctx.beginPath();
    if (l.shape === 'ellipse') ctx.ellipse(l.x + l.w / 2, l.y + l.h / 2, l.w / 2, l.h / 2, 0, 0, 7);
    else if (l.shape === 'triangle') { ctx.moveTo(l.x + l.w / 2, l.y); ctx.lineTo(l.x + l.w, l.y + l.h); ctx.lineTo(l.x, l.y + l.h); }
    else if (l.shape === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? l.w * 0.22 : l.w * 0.5, a = i * Math.PI / 5 - Math.PI / 2; const px = l.x + l.w / 2 + Math.cos(a) * r, py = l.y + l.h / 2 + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
    else if (l.shape === 'line') { ctx.rect(l.x, l.y, l.w, Math.max(4, l.h * 0.08)); }
    else ctx.rect(l.x, l.y, l.w, l.h);
    ctx.closePath(); ctx.fill();
  }

  function renderTo(ctx, W, H) {
    const c = crop;
    ctx.save();
    if (c) { ctx.beginPath(); ctx.rect(c.x, c.y, c.w, c.h); ctx.clip(); }
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, DW, DH);
    layers.forEach(l => {
      if (!l.visible || l.opacity <= 0) return;
      ctx.save();
      ctx.globalAlpha = l.opacity / 100;
      ctx.globalCompositeOperation = l.blend === 'normal' ? 'source-over' : l.blend;
      ctx.translate(l.x + l.w / 2, l.y + l.h / 2); ctx.rotate((l.rot || 0) * Math.PI / 180); ctx.translate(-(l.x + l.w / 2), -(l.y + l.h / 2));
      if (l.type === 'image') { const im = loadImg(l.src); if (im.complete && im.naturalWidth) ctx.drawImage(im, l.x, l.y, l.w, l.h); else { ctx.fillStyle = '#23234d'; ctx.fillRect(l.x, l.y, l.w, l.h); } }
      if (l.type === 'paint') { const pc = paintCanvasFor(l); ctx.drawImage(pc, 0, 0); }
      if (l.type === 'text') { ctx.fillStyle = l.color; ctx.font = `900 ${l.size}px "${l.font}"`; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.fillText(l.text, l.x, l.y + l.size); }
      if (l.type === 'shape') drawShape(ctx, l);
      ctx.restore();
    });
    ctx.restore();
  }
  function drawAll() {
    const cv = canvasRef.current; if (!cv) return;
    const buf = document.createElement('canvas'); buf.width = DW; buf.height = DH;
    renderTo(buf.getContext('2d'), DW, DH);
    const ctx = cv.getContext('2d');
    ctx.save(); ctx.clearRect(0, 0, DW, DH); ctx.filter = gradeStr;
    ctx.drawImage(buf, 0, 0); ctx.restore();
    // selection / crop overlays
    ctx.save(); ctx.strokeStyle = '#22d3ee'; ctx.setLineDash([8, 6]); ctx.lineWidth = 3;
    const rect = cropDrag || selection;
    if (rect) ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  }
  useEffect(() => { drawAll(); }, [layers, grade, bgColor, crop, cropDrag, selection]);

  const upd = (id, patch) => setLayers(ls => ls.map(l => l.id === id ? { ...l, ...patch } : l));
  const addLayer = (layer, silent) => { snapshot(); setLayers(ls => [...ls, layer]); setSelId(layer.id); if (!silent) say(`Layer added: ${layer.name}`); return layer; };
  const activePaintLayer = () => {
    let l = sel?.type === 'paint' ? sel : [...layers].reverse().find(x => x.type === 'paint');
    if (!l) { l = { id: uid(), type: 'paint', name: 'Paint layer', src: emptyPaint(), visible: true, opacity: 100, blend: 'normal', x: 0, y: 0, w: DW, h: DH, rot: 0 }; setLayers(ls => [...ls, l]); }
    return l;
  };
  const toDoc = (e) => { const r = canvasRef.current.getBoundingClientRect(); return { x: (e.clientX - r.left) * DW / r.width, y: (e.clientY - r.top) * DH / r.height }; };
  const hitTest = (p) => { for (let i = layers.length - 1; i >= 0; i--) { const l = layers[i]; if (!l.visible) continue; if (l.type === 'paint') continue; if (p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) return l; } return null; };

  const onDown = (e) => {
    const p = toDoc(e);
    if (tool === 'eyedropper') {
      const cv = canvasRef.current; const d = cv.getContext('2d').getImageData(Math.min(DW - 1, Math.max(0, p.x)), Math.min(DH - 1, Math.max(0, p.y)), 1, 1).data;
      const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
      setBrush(b => ({ ...b, color: hex })); say(`Picked ${hex} 💧`); return;
    }
    if (tool === 'zoom') { setZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2))); return; }
    if (tool === 'text') {
      snapshot();
      const l = { id: uid(), type: 'text', name: 'Text: ' + textDraft.text.slice(0, 18), text: textDraft.text, color: textDraft.color, size: textDraft.size, font: textDraft.font, visible: true, opacity: 100, blend: 'normal', x: Math.round(p.x), y: Math.round(p.y), w: 700, h: textDraft.size + 30, rot: 0 };
      setLayers(ls => [...ls, l]); setSelId(l.id); say('Text layer placed — select it to edit'); setTool('move'); return;
    }
    if (tool === 'shape') { dragRef.current = { mode: 'shape', sx: p.x, sy: p.y, layer: { id: uid(), type: 'shape', name: shapeDraft.shape + ' shape', shape: shapeDraft.shape, fill: shapeDraft.fill, visible: true, opacity: 100, blend: 'normal', x: p.x, y: p.y, w: 4, h: 4, rot: 0 } }; return; }
    if (tool === 'select' || tool === 'crop') { dragRef.current = { mode: tool, sx: p.x, sy: p.y }; snapshot(); return; }
    if (tool === 'brush' || tool === 'eraser') {
      snapshot();
      const l = activePaintLayer(); setSelId(l.id);
      const pc = paintCanvasFor(l).getContext('2d');
      pc.save(); pc.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      pc.globalAlpha = brush.opacity / 100; pc.strokeStyle = brush.color; pc.fillStyle = brush.color;
      pc.lineWidth = brush.size; pc.lineCap = pc.lineJoin = 'round';
      pc.beginPath(); pc.moveTo(p.x, p.y); pc.lineTo(p.x + 0.1, p.y + 0.1); pc.stroke(); pc.restore();
      dragRef.current = { mode: tool, layerId: l.id, lx: p.x, ly: p.y };
      drawAll(); return;
    }
    // move tool
    const hit = hitTest(p);
    if (hit) { setSelId(hit.id); snapshot(); dragRef.current = { mode: 'move', id: hit.id, sx: p.x, sy: p.y, ox: hit.x, oy: hit.y }; }
    else setSelId(null);
  };
  const onMove = (e) => {
    const d = dragRef.current; if (!d) return;
    const p = toDoc(e);
    if (d.mode === 'move') upd(d.id, { x: Math.round(d.ox + p.x - d.sx), y: Math.round(d.oy + p.y - d.sy) });
    if (d.mode === 'shape') { const l = { ...d.layer, x: Math.min(d.sx, p.x), y: Math.min(d.sy, p.y), w: Math.abs(p.x - d.sx), h: Math.abs(p.y - d.sy) }; d.layer = l; drawAllTempShape(l); }
    if (d.mode === 'select' || d.mode === 'crop') { const r = { x: Math.min(d.sx, p.x), y: Math.min(d.sy, p.y), w: Math.abs(p.x - d.sx), h: Math.abs(p.y - d.sy) }; if (d.mode === 'select') setSelection(r); else setCropDrag(r); }
    if (d.mode === 'brush' || d.mode === 'eraser') {
      const pc = paintCanvasFor(layers.find(l => l.id === d.layerId)).getContext('2d');
      pc.save(); pc.globalCompositeOperation = d.mode === 'eraser' ? 'destination-out' : 'source-over';
      pc.globalAlpha = brush.opacity / 100; pc.strokeStyle = brush.color; pc.lineWidth = brush.size; pc.lineCap = pc.lineJoin = 'round';
      pc.beginPath(); pc.moveTo(d.lx, d.ly); pc.lineTo(p.x, p.y); pc.stroke(); pc.restore();
      d.lx = p.x; d.ly = p.y; drawAll();
    }
  };
  const drawAllTempShape = (temp) => {
    drawAll();
    const cv = canvasRef.current; if (!cv) return; const ctx = cv.getContext('2d');
    ctx.save(); ctx.globalAlpha = 0.75; drawShape(ctx, temp); ctx.restore();
  };
  const onUp = () => {
    const d = dragRef.current; dragRef.current = null;
    if (!d) return;
    if (d.mode === 'shape' && d.layer.w > 8) { setLayers(ls => [...ls, d.layer]); setSelId(d.layer.id); say('Shape layer added'); drawAll(); }
    if (d.mode === 'brush' || d.mode === 'eraser') { const l = layers.find(x => x.id === d.layerId); if (l) upd(l.id, { src: paintCanvasFor(l).toDataURL() }); }
    if (d.mode === 'crop') { if (cropDrag && cropDrag.w > 20) { setCrop(cropDrag); say('Crop applied — Reset in crop bar to undo'); } setCropDrag(null); }
  };

  const fillSelection = () => {
    if (!selection) return say('Draw a rectangle selection first (⛶ tool)');
    snapshot(); const l = activePaintLayer(); const pc = paintCanvasFor(l).getContext('2d');
    pc.save(); pc.fillStyle = brush.color; pc.globalAlpha = brush.opacity / 100; pc.fillRect(selection.x, selection.y, selection.w, selection.h); pc.restore();
    upd(l.id, { src: paintCanvasFor(l).toDataURL() }); say('Selection filled 🎨');
  };
  const clearSelection = () => {
    if (!selection) return say('Draw a selection first');
    snapshot(); const l = activePaintLayer(); const pc = paintCanvasFor(l).getContext('2d');
    pc.save(); pc.globalCompositeOperation = 'destination-out'; pc.clearRect(selection.x, selection.y, selection.w, selection.h); pc.restore();
    upd(l.id, { src: paintCanvasFor(l).toDataURL() }); say('Selection cleared');
  };

  const exportCanvas = () => {
    const buf = document.createElement('canvas'); buf.width = DW; buf.height = DH;
    renderTo(buf.getContext('2d'), DW, DH);
    const out = document.createElement('canvas');
    out.width = crop ? crop.w : DW; out.height = crop ? crop.h : DH;
    const cx = out.getContext('2d'); cx.filter = gradeStr;
    if (crop) cx.drawImage(buf, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h); else cx.drawImage(buf, 0, 0);
    return out;
  };
  const doExport = () => { const c = exportCanvas(); c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `lively-ps.${exportFmt}`; a.click(); }, exportFmt === 'jpg' ? 'image/jpeg' : 'image/png', 0.92); say(`Exported ${exportFmt.toUpperCase()} ${c.width}×${c.height}`); };
  const sendToStage = () => { const url = exportCanvas().toDataURL('image/png'); onSendToStage?.(url, 'Photoshop composition'); };

  const onImageFile = (e, asLayer) => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    if (asLayer) { const im = new Image(); im.onload = () => { const w = 800, h = 800 * im.naturalHeight / im.naturalWidth; addLayer({ id: uid(), type: 'image', name: f.name.slice(0, 26), src: url, visible: true, opacity: 100, blend: 'normal', x: 200, y: 150, w, h: Math.min(h, 600), rot: 0 }); }; im.src = url; }
    else setLayers(ls => ls.map((l, i) => i === 0 ? { ...l, src: url } : l));
    e.target.value = '';
  };
  const saveProject = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ layers, grade, bgColor, crop }, null, 2)], { type: 'application/json' })); a.download = 'lively-ps-project.json'; a.click(); say('Photoshop project saved (JSON)'); };
  const loadProject = (e) => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); setLayers(d.layers); setGrade(d.grade || grade); setBgColor(d.bgColor || bgColor); setCrop(d.crop || null); paintCanvases.current.clear(); imgCache.current.clear(); say('Project loaded'); } catch { say('Invalid project file'); } }); e.target.value = ''; };

  const TOOLS = [
    ['move', '⤢', 'Move / select layer'], ['brush', '🖌', 'Brush'], ['eraser', '🧽', 'Eraser'],
    ['eyedropper', '💧', 'Eyedropper'], ['text', 'T', 'Text tool'], ['shape', '■', 'Shape tool'],
    ['select', '⛶', 'Rectangular selection'], ['crop', '✂', 'Crop'], ['zoom', '🔍', 'Zoom in'],
  ];
  const layerIcon = l => l.type === 'image' ? '🖼' : l.type === 'paint' ? '🖌' : l.type === 'text' ? 'T' : '■';

  return <div>
    <div className="row" style={{ marginBottom: 12 }}>
      <label className="btn primary">📤 Open photo<input type="file" accept="image/*" hidden onChange={e => onImageFile(e, false)} /></label>
      <label className="btn">＋ Image layer<input type="file" accept="image/*" hidden onChange={e => onImageFile(e, true)} /></label>
      <button className="btn" onClick={undo}>↩ Undo</button><button className="btn" onClick={redo}>↪ Redo</button>
      <button className="btn" onClick={saveProject}>💾 Save PSD-JSON</button>
      <label className="btn">📂 Open<input type="file" accept="application/json" hidden onChange={loadProject} /></label>
      <div className="spacer" />
      <label className="small muted">Canvas <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} style={{ verticalAlign: 'middle', width: 36, height: 28, padding: 0, border: 'none', background: 'none' }} /></label>
      <select className="input" style={{ width: 90 }} value={exportFmt} onChange={e => setExportFmt(e.target.value)}><option value="png">PNG</option><option value="jpg">JPEG</option></select>
      <button className="btn lime" onClick={doExport}>⬇ Export</button>
      <button className="btn cyan" onClick={sendToStage}>🎬 Send to Live Stage</button>
    </div>

    {/* options bar */}
    <div className="card" style={{ padding: '10px 14px', marginBottom: 12 }}>
      <div className="row">
        {tool === 'brush' || tool === 'eraser' ? <>
          <span className="small muted">Brush</span>
          <input type="range" style={{ width: 130 }} min="1" max="140" value={brush.size} onChange={e => setBrush(b => ({ ...b, size: +e.target.value }))} /><b className="small">{brush.size}px</b>
          <input type="range" style={{ width: 110 }} min="5" max="100" value={brush.opacity} onChange={e => setBrush(b => ({ ...b, opacity: +e.target.value }))} /><b className="small">{brush.opacity}%</b>
          <input type="color" value={brush.color} onChange={e => setBrush(b => ({ ...b, color: e.target.value }))} style={{ width: 44, height: 34, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }} />
          <span className="chip mono">{brush.color}</span>
          <span className="muted small">Paints on the active paint layer (auto-created if needed).</span></>
        : tool === 'text' ? <>
          <input className="input" style={{ width: 270 }} value={textDraft.text} onChange={e => setTextDraft(t => ({ ...t, text: e.target.value }))} placeholder="Type text, then click the canvas to place it" />
          <input type="range" style={{ width: 110 }} min="18" max="180" value={textDraft.size} onChange={e => setTextDraft(t => ({ ...t, size: +e.target.value }))} /><b className="small">{textDraft.size}px</b>
          <select className="input" style={{ width: 150 }} value={textDraft.font} onChange={e => setTextDraft(t => ({ ...t, font: e.target.value }))}>{FONTS.map(f => <option key={f}>{f}</option>)}</select>
          <input type="color" value={textDraft.color} onChange={e => setTextDraft(t => ({ ...t, color: e.target.value }))} style={{ width: 44, height: 34, padding: 0, border: 'none', background: 'none' }} /></>
        : tool === 'shape' ? <><div className="seg">{['rect', 'ellipse', 'triangle', 'star', 'line'].map(s => <button key={s} className={shapeDraft.shape === s ? 'on' : ''} onClick={() => setShapeDraft(d => ({ ...d, shape: s }))}>{s}</button>)}</div>
          <input type="color" value={shapeDraft.fill} onChange={e => setShapeDraft(d => ({ ...d, fill: e.target.value }))} style={{ width: 44, height: 34, padding: 0, border: 'none', background: 'none' }} /><span className="muted small">Drag on canvas to draw the shape.</span></>
        : tool === 'select' ? <><span className="muted small">Drag a rectangle, then:</span><button className="btn sm primary" onClick={fillSelection}>🎨 Fill selection</button><button className="btn sm" onClick={clearSelection}>🧽 Clear selection</button><button className="btn sm" onClick={() => setSelection(null)}>Deselect</button></>
        : tool === 'crop' ? <><span className="muted small">Drag on canvas to crop.</span>{crop && <span className="chip">Crop {crop.w}×{crop.h} @ {crop.x},{crop.y}</span>}<button className="btn sm" onClick={() => { snapshot(); setCrop(null); say('Crop removed'); }}>Reset crop</button></>
        : tool === 'move' ? <span className="muted small">Click a layer object on the canvas to select it, then drag to move. Edit details in the Layers panel →</span>
        : <span className="muted small">{TOOLS.find(t => t[0] === tool)?.[2]} — click / drag on the canvas.</span>}
        <div className="spacer" />
        <span className="small muted">Zoom</span><button className="btn sm" onClick={() => setZoom(z => Math.max(0.4, +(z - 0.25).toFixed(2)))}>−</button><b className="small">{Math.round(zoom * 100)}%</b><button className="btn sm" onClick={() => setZoom(z => Math.min(2.5, +(z + 0.25).toFixed(2)))}>+</button>
      </div>
    </div>

    <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 330px' }} id="ps-grid">
      <style>{`@media(max-width:1000px){#ps-grid{grid-template-columns:1fr!important}}`}</style>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <div className="ps-tools">
          {TOOLS.map(([id, ic, label]) => <button key={id} title={label} className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>{ic}</button>)}
          <button title="Add paint layer" onClick={() => addLayer({ id: uid(), type: 'paint', name: 'Paint layer', src: emptyPaint(), visible: true, opacity: 100, blend: 'normal', x: 0, y: 0, w: DW, h: DH, rot: 0 })}>＋</button>
        </div>
        <div className="ps-canvas-wrap" ref={wrapRef}>
          <canvas ref={canvasRef} width={DW} height={DH} style={{ width: `${zoom * 100}%`, maxWidth: 'none', cursor: tool === 'brush' || tool === 'eraser' ? 'crosshair' : tool === 'move' ? 'move' : 'default' }}
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <h3>📚 Layers <span className="muted small">({layers.length}) — top first</span></h3><div className="sub">👁 visibility · click to select · drag objects with Move tool.</div>
          <div style={{ maxHeight: 290, overflow: 'auto' }}>
            {[...layers].reverse().map(l => <div key={l.id} className={`ps-layer ${sel?.id === l.id ? 'sel' : ''}`} onClick={() => setSelId(l.id)}>
              <span className="ps-thumb">{layerIcon(l)}{l.type === 'image' && l.src?.startsWith('http') ? <img src={l.src} alt="" /> : null}</span>
              <span style={{ flex: 1, minWidth: 0 }}><b className="small" style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.name}</b><span className="muted small">{l.type} · {l.opacity}% · {l.blend}</span></span>
              <button className="btn sm" onClick={e => { e.stopPropagation(); upd(l.id, { visible: !l.visible }); }}>{l.visible ? '👁' : '—'}</button>
              <button className="btn sm" onClick={e => { e.stopPropagation(); const idx = layers.findIndex(x => x.id === l.id); if (idx < layers.length - 1) { snapshot(); const c = [...layers]; [c[idx], c[idx + 1]] = [c[idx + 1], c[idx]]; setLayers(c); } }} title="Bring forward">↑</button>
              <button className="btn sm" onClick={e => { e.stopPropagation(); const idx = layers.findIndex(x => x.id === l.id); if (idx > 0) { snapshot(); const c = [...layers]; [c[idx], c[idx - 1]] = [c[idx - 1], c[idx]]; setLayers(c); } }} title="Send backward">↓</button>
            </div>)}
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => { if (!sel) return; snapshot(); const c = { ...sel, id: uid(), name: sel.name + ' copy', x: (sel.x || 0) + 24, y: (sel.y || 0) + 24 }; setLayers(ls => [...ls, c]); setSelId(c.id); say('Layer duplicated'); }}>⧉ Duplicate</button>
            <button className="btn sm danger" disabled={layers.length <= 1} onClick={() => { snapshot(); setLayers(ls => ls.filter(x => x.id !== sel.id)); setSelId(null); say('Layer deleted'); }}>🗑 Delete</button>
          </div>
        </div>

        {sel && <div className="card">
          <h3>🎛 Layer properties</h3><div className="sub">{sel.name} · {sel.type}</div>
          <div className="field"><label>Name</label><input className="input" value={sel.name} onChange={e => upd(sel.id, { name: e.target.value })} /></div>
          <div className="range-row"><span>Opacity</span><input type="range" min="0" max="100" value={sel.opacity} onChange={e => upd(sel.id, { opacity: +e.target.value })} /><b>{sel.opacity}%</b></div>
          <div className="field"><label>Blend mode</label><select className="input" value={sel.blend} onChange={e => upd(sel.id, { blend: e.target.value })}>{BLENDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          {sel.type !== 'paint' && <>
            <div className="range-row"><span>Position X</span><input type="range" min="-200" max={DW} value={sel.x} onChange={e => upd(sel.id, { x: +e.target.value })} /><b>{Math.round(sel.x)}</b></div>
            <div className="range-row"><span>Position Y</span><input type="range" min="-200" max={DH} value={sel.y} onChange={e => upd(sel.id, { y: +e.target.value })} /><b>{Math.round(sel.y)}</b></div>
            <div className="range-row"><span>Width</span><input type="range" min="30" max={DW * 1.4} value={sel.w} onChange={e => upd(sel.id, { w: +e.target.value })} /><b>{Math.round(sel.w)}</b></div>
            <div className="range-row"><span>Height</span><input type="range" min="20" max={DH * 1.4} value={sel.h} onChange={e => upd(sel.id, { h: +e.target.value })} /><b>{Math.round(sel.h)}</b></div>
          </>}
          <div className="range-row"><span>Rotate</span><input type="range" min="-180" max="180" value={sel.rot || 0} onChange={e => upd(sel.id, { rot: +e.target.value })} /><b>{sel.rot || 0}°</b></div>
          {sel.type === 'text' && <>
            <div className="field"><label>Text</label><input className="input" value={sel.text} onChange={e => upd(sel.id, { text: e.target.value })} /></div>
            <div className="range-row"><span>Font size</span><input type="range" min="14" max="220" value={sel.size} onChange={e => upd(sel.id, { size: +e.target.value })} /><b>{sel.size}</b></div>
            <div className="field"><label>Font</label><select className="input" value={sel.font} onChange={e => upd(sel.id, { font: e.target.value })}>{FONTS.map(f => <option key={f}>{f}</option>)}</select></div>
            <div className="field"><label>Colour <input type="color" value={sel.color} onChange={e => upd(sel.id, { color: e.target.value })} style={{ verticalAlign: 'middle', width: 44, height: 32, padding: 0, border: 'none', background: 'none' }} /></label></div>
          </>}
          {sel.type === 'shape' && <div className="field"><label>Fill <input type="color" value={sel.fill} onChange={e => upd(sel.id, { fill: e.target.value })} style={{ verticalAlign: 'middle', width: 44, height: 32, padding: 0, border: 'none', background: 'none' }} /></label></div>}
        </div>}

        <div className="card">
          <h3>🌈 Document grade</h3><div className="sub">Applies to the whole composition on export.</div>
          {[['brightness', 40, 180], ['contrast', 40, 180], ['saturate', 0, 260], ['hue', -180, 180], ['blur', 0, 12], ['sepia', 0, 100], ['gray', 0, 100]].map(([k, mn, mx]) =>
            <div className="range-row" key={k}><span>{k}</span><input type="range" min={mn} max={mx} value={grade[k]} onChange={e => setGrade(g => ({ ...g, [k]: +e.target.value }))} /><b>{grade[k]}</b></div>)}
          <button className="btn sm" onClick={() => { snapshot(); setGrade({ brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, sepia: 0, gray: 0 }); }}>Reset grade + crop</button>
        </div>
      </div>
    </div>
  </div>;
}
