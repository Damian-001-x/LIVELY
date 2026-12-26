import React from 'react';

/* LIVELY v7 — Character2D engine (written from scratch).
   Procedural SVG character with full wardrobe, jewellery,
   fabric patterns, skin textures, cloth wind and expressions. */

export const SWATCHES = {
  skin: ['#f2c49b', '#c68642', '#8d5524', '#ffdbac', '#e8b88a', '#5c3a21', '#a5f3fc', '#bbf7d0', '#fbcfe8', '#c4b5fd'],
  hair: ['#22d3ee', '#f472b6', '#facc15', '#a78bfa', '#34d399', '#fb923c', '#111827', '#ef4444', '#ffffff', '#38bdf8'],
  outfit: ['#7c3aed', '#ec4899', '#f59e0b', '#06b6d4', '#22c55e', '#ef4444', '#111827', '#f8fafc', '#f97316', '#3b82f6'],
  eye: ['#1e293b', '#2563eb', '#16a34a', '#9333ea', '#b45309', '#dc2626', '#0891b2'],
};
export const POSES = ['idle', 'wave', 'dance', 'run', 'jump', 'hero', 'talk', 'sleep', 'spin'];
export const SPECIES = ['human', 'chibi', 'robot', 'creature', 'alien', 'fox'];

export const CHAR_DEFAULT = {
  name: 'Nova', species: 'human', skin: '#f2c49b', hairStyle: 'spiky', hairColor: '#22d3ee',
  eyeStyle: 'sparkle', eyeColor: '#1e293b', expression: 'happy', outfit: 'hoodie', outfitColor: '#7c3aed',
  accessory: 'headphones', prop: 'mic', pose: 'wave', bg: 'sunset', headScale: 1, earSize: 1,
  cheekColor: '#fb7185', shoeColor: '#facc15', transparentBg: false, outline: '#0f172a', cheek: 1,
  skinTex: 'natural', bottomStyle: 'pants', bottomColor: '#334155',
  jacket: false, jacketColor: '#111827', hood: false, belt: false,
  cape: false, capeColor: '#dc2626', clothWind: 1,
  sleeveStyle: 'long', collar: 'crew', shoeStyle: 'sneakers', pattern: 'solid', gloves: false,
  acc: [], metal: 'gold', scarfColor: '#dc2626', bagColor: '#92400e',
};

export const WARDROBE_SETS = [
  { name: '👑 Royal Elite', patch: { outfit: 'armor', outfitColor: '#64748b', accessory: 'crown', acc: ['necklace', 'earrings'], cape: true, capeColor: '#7c2d12', jacket: false, bottomStyle: 'pants', bottomColor: '#1e293b', shoeStyle: 'boots', shoeColor: '#78350f', metal: 'gold', pattern: 'solid', sleeveStyle: 'long', collar: 'crew', gloves: true } },
  { name: '👜 Street Luxe', patch: { outfit: 'hoodie', outfitColor: '#111827', accessory: 'cap', acc: ['watch', 'bag', 'necklace'], jacket: false, bottomStyle: 'pants', bottomColor: '#2563eb', shoeStyle: 'sneakers', shoeColor: '#f8fafc', metal: 'silver', pattern: 'solid', sleeveStyle: 'long', bagColor: '#111827', gloves: false, hood: false } },
  { name: '💎 Gala Elite', patch: { outfit: 'dress', outfitColor: '#7c3aed', accessory: 'bow', acc: ['earrings', 'necklace', 'scarf'], scarfColor: '#facc15', metal: 'gold', bottomStyle: 'skirt', bottomColor: '#7c3aed', shoeStyle: 'heels', shoeColor: '#dc2626', pattern: 'stars', sleeveStyle: 'none', collar: 'none', gloves: false } },
  { name: '🏆 Sport Elite', patch: { outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', acc: ['watch', 'bag'], bottomStyle: 'shorts', bottomColor: '#f8fafc', shoeStyle: 'sneakers', shoeColor: '#ef4444', metal: 'silver', sleeveStyle: 'short', pattern: 'stripes', bagColor: '#dc2626', gloves: false } },
  { name: '🥷 Ninja Luxe', patch: { outfit: 'hoodie', outfitColor: '#0f172a', accessory: 'none', acc: ['scarf', 'bag'], scarfColor: '#111827', jacket: true, jacketColor: '#0f172a', hood: true, metal: 'silver', bottomStyle: 'pants', bottomColor: '#0f172a', shoeStyle: 'boots', shoeColor: '#111827', sleeveStyle: 'long', collar: 'turtleneck', pattern: 'solid', gloves: true, bagColor: '#111827' } },
];

const BGS = {
  sunset: ['#7c2d12', '#f97316', '#facc15'], neon: ['#020617', '#4c1d95', '#06b6d4'],
  candy: ['#fdf2f8', '#f9a8d4', '#a78bfa'], forest: ['#052e16', '#16a34a', '#86efac'],
  sky: ['#0c4a6e', '#38bdf8', '#e0f2fe'], grape: ['#2e1065', '#7c3aed', '#c4b5fd'],
  noir: ['#09090b', '#27272a', '#52525b'], rose: ['#4c0519', '#e11d48', '#fda4af'],
};
export const BG_KEYS = ['none', ...Object.keys(BGS)];

const HAIR_PATHS = {
  spiky: (c) => <path d="M118 128 L142 62 L168 104 L196 44 L222 98 L250 56 L282 124 Q200 84 118 128Z" fill={c}/>,
  bob: (c, skin) => <g><path d="M112 118 Q104 258 132 272 L268 272 Q296 258 288 118 Q282 58 200 52 Q118 58 112 118Z" fill={c}/><ellipse cx="200" cy="168" rx="79" ry="87" fill={skin}/></g>,
  bun: (c) => <g><circle cx="200" cy="56" r="30" fill={c}/><path d="M120 116 Q126 66 200 62 Q274 66 280 116 L274 138 Q200 104 126 138Z" fill={c}/></g>,
  mohawk: (c) => <path d="M186 96 L200 22 L214 96 Q200 84 186 96Z" fill={c}/>,
  twin: (c) => <g><circle cx="104" cy="128" r="34" fill={c}/><circle cx="296" cy="128" r="34" fill={c}/><path d="M124 108 Q200 46 276 108 L268 128 Q200 84 132 128Z" fill={c}/></g>,
  long: (c, skin) => <g><path d="M108 110 Q94 300 126 330 L274 330 Q306 300 292 110 Q284 50 200 48 Q116 50 108 110Z" fill={c}/><ellipse cx="200" cy="168" rx="79" ry="87" fill={skin}/></g>,
  caphair: (c) => <path d="M122 122 Q128 58 200 54 Q272 58 278 122 Q240 88 200 92 Q160 88 122 122Z" fill={c}/>,
};

function Eyes({ style, color, exp }) {
  const cy = 166;
  if (exp === 'sleepy') return <g stroke={color} strokeWidth="5" fill="none" strokeLinecap="round"><path d={`M148 ${cy} q16 10 32 0 M220 ${cy} q16 10 32 0`}/></g>;
  if (exp === 'love') return <g fill="#ec4899"><path d={`M164 ${cy+6} c-14-12-20-20-12-28 6-6 12-2 12 3 0-5 6-9 12-3 8 8 2 16-12 28Z`} transform="translate(-16 0)"/><path d={`M236 ${cy+6} c-14-12-20-20-12-28 6-6 12-2 12 3 0-5 6-9 12-3 8 8 2 16-12 28Z`} transform="translate(-16 0)"/></g>;
  if (style === 'dot') return <g fill={color}><circle cx="164" cy={cy} r="8"/><circle cx="236" cy={cy} r="8"/></g>;
  if (style === 'happyArc') return <g stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"><path d={`M148 ${cy+4} q16-18 32 0 M220 ${cy+4} q16-18 32 0`}/></g>;
  if (style === 'stars') return <g fill={color}><path d={`M164 ${cy-12} l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5-8 -8-3.5 8-3.5Z`}/><path d={`M236 ${cy-12} l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5-8 -8-3.5 8-3.5Z`}/></g>;
  if (exp === 'angry') return <g><g fill={color}><ellipse cx="164" cy={cy} rx="13" ry="16"/><ellipse cx="236" cy={cy} rx="13" ry="16"/></g><path d={`M144 ${cy-24} l34 10 M256 ${cy-24} l-34 10`} stroke={color} strokeWidth="6" strokeLinecap="round"/></g>;
  return <g><ellipse cx="164" cy={cy} rx="13" ry="17" fill={color}/><ellipse cx="236" cy={cy} rx="13" ry="17" fill={color}/><circle cx="168" cy={cy-6} r="5" fill="#fff"/><circle cx="240" cy={cy-6} r="5" fill="#fff"/><circle cx="160" cy={cy+5} r="2.6" fill="#fff" opacity=".8"/><circle cx="232" cy={cy+5} r="2.6" fill="#fff" opacity=".8"/></g>;
}

function Mouth({ exp }) {
  const y = 206;
  if (exp === 'grin') return <path d={`M172 ${y-6} Q200 ${y+22} 228 ${y-6} Q200 ${y+6} 172 ${y-6}Z`} fill="#7f1d1d" stroke="rgba(0,0,0,.25)"/>;
  if (exp === 'cool') return <path d={`M182 ${y+2} Q200 ${y+10} 218 ${y+2}`} stroke="#7f1d1d" strokeWidth="5" fill="none" strokeLinecap="round"/>;
  if (exp === 'surprised') return <ellipse cx="200" cy={y+4} rx="10" ry="13" fill="#7f1d1d"/>;
  if (exp === 'love') return <path d={`M176 ${y-4} Q200 ${y+18} 224 ${y-4}`} stroke="#9f1239" strokeWidth="6" fill="none" strokeLinecap="round"/>;
  if (exp === 'angry') return <path d={`M180 ${y+8} Q200 ${y-4} 220 ${y+8}`} stroke="#7f1d1d" strokeWidth="5" fill="none" strokeLinecap="round"/>;
  if (exp === 'sleepy') return <ellipse cx="200" cy={y+2} rx="8" ry="6" fill="#7f1d1d"/>;
  return <path d={`M178 ${y-2} Q200 ${y+14} 222 ${y-2}`} stroke="#9f1239" strokeWidth="5" fill="none" strokeLinecap="round"/>;
}

function Accessory({ kind, color, metal }) {
  if (!kind || kind === 'none') return null;
  if (kind === 'headphones') return <g><path d="M124 176 Q200 62 276 176" stroke="#111827" strokeWidth="15" fill="none"/><rect x="104" y="158" width="30" height="52" rx="14" fill="#111827"/><rect x="266" y="158" width="30" height="52" rx="14" fill="#111827"/><rect x="112" y="170" width="14" height="28" rx="7" fill="#22d3ee"/><rect x="274" y="170" width="14" height="28" rx="7" fill="#22d3ee"/></g>;
  if (kind === 'glasses' || kind === 'sunglasses') return <g stroke={kind === 'sunglasses' ? '#0f172a' : '#334155'} strokeWidth="6" fill={kind === 'sunglasses' ? '#0f172a' : 'rgba(255,255,255,.14)'}><rect x="140" y="150" width="48" height="34" rx="12"/><rect x="212" y="150" width="48" height="34" rx="12"/><path d="M188 162 Q200 154 212 162" fill="none"/></g>;
  if (kind === 'cap') return <g><path d="M126 118 Q200 44 274 118 Q200 96 126 118Z" fill={color}/><path d="M196 108 Q262 104 322 126 Q258 138 198 126Z" fill={color} opacity=".92"/></g>;
  if (kind === 'crown') return <g fill={metal} stroke="rgba(0,0,0,.25)"><path d="M150 96 L162 52 L186 84 L200 44 L214 84 L238 52 L250 96Z"/><rect x="148" y="92" width="104" height="16" rx="6"/><circle cx="200" cy="74" r="6" fill="#22d3ee"/><circle cx="166" cy="82" r="4.5" fill="#f43f5e"/><circle cx="234" cy="82" r="4.5" fill="#f43f5e"/></g>;
  if (kind === 'bow') return <g fill="#ec4899"><path d="M200 78 L150 52 Q142 84 158 104Z"/><path d="M200 78 L250 52 Q258 84 242 104Z"/><circle cx="200" cy="80" r="11"/></g>;
  if (kind === 'antenna') return <g><path d="M200 66 V26" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round"/><circle cx="200" cy="20" r="11" fill="#22d3ee"><animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/></circle></g>;
  return null;
}

function Prop({ kind }) {
  if (!kind || kind === 'none') return null;
  if (kind === 'mic') return <g transform="translate(292 330) rotate(18)"><rect x="-6" y="0" width="12" height="58" rx="6" fill="#334155"/><circle cx="0" cy="-14" r="17" fill="#475569"/><circle cx="-6" cy="-19" r="4" fill="#94a3b8"/><circle cx="6" cy="-19" r="4" fill="#94a3b8"/><circle cx="0" cy="-9" r="4" fill="#94a3b8"/></g>;
  if (kind === 'gamepad') return <g transform="translate(288 338)"><path d="M-34 -12 Q-40 22 -20 24 L-8 12 H8 L20 24 Q40 22 34 -12 Q30 -26 0 -26 Q-30 -26 -34 -12Z" fill="#7c3aed"/><circle cx="-16" cy="-6" r="5" fill="#22d3ee"/><circle cx="16" cy="-12" r="4" fill="#f43f5e"/><circle cx="24" cy="-4" r="4" fill="#facc15"/><circle cx="0" cy="2" r="3" fill="#fff"/></g>;
  if (kind === 'camera') return <g transform="translate(290 336)"><rect x="-30" y="-18" width="60" height="40" rx="9" fill="#111827"/><rect x="-10" y="-27" width="20" height="10" rx="3" fill="#334155"/><circle cx="0" cy="2" r="13" fill="#0f172a" stroke="#22d3ee" strokeWidth="4"/><circle cx="18" cy="-10" r="4" fill="#f43f5e"/></g>;
  if (kind === 'star') return <path d="M302 292 l9 20 22 2 -17 14 5 22 -19 -12 -19 12 5 -22 -17 -14 22 -2Z" fill="#facc15" stroke="#b45309" strokeWidth="3"/>;
  if (kind === 'sword') return <g transform="translate(296 300) rotate(38)"><path d="M0 -66 L10 -40 L7 22 L-7 22 L-10 -40Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2"/><rect x="-22" y="20" width="44" height="9" rx="4" fill="#f59e0b"/><rect x="-5" y="29" width="10" height="26" rx="5" fill="#78350f"/></g>;
  if (kind === 'skateboard') return <g transform="translate(282 356) rotate(-8)"><rect x="-52" y="-6" width="104" height="12" rx="6" fill="#dc2626"/><circle cx="-32" cy="12" r="8" fill="#111827"/><circle cx="32" cy="12" r="8" fill="#111827"/></g>;
  return null;
}

const Character2D = React.forwardRef(function Character2D({ cfg: c, animated = true, tear = false }, ref) {
  const gid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const bg = c.transparentBg ? null : BGS[c.bg];
  const isRobot = c.species === 'robot';
  const isCreature = c.species === 'creature';
  const skin = isRobot ? '#cbd5e1' : c.skin;
  const headW = c.species === 'chibi' ? 1.45 : 1;
  const metal = { gold: '#f5c451', silver: '#e2e8f0', rose: '#fda4af' }[c.metal] || '#f5c451';
  const accList = c.acc || [];
  const sleeveOp = (c.sleeveStyle || 'long') === 'none' ? 0 : (c.sleeveStyle || 'long') === 'short' ? 0.45 : 0.95;
  const armClass = c.pose === 'wave' ? 'char-arm-wave' : c.pose === 'dance' ? 'char-arm-dance' : c.pose === 'hero' ? 'char-arm-hero' : '';
  const windDur = (base) => `${base / Math.max(0.2, c.clothWind || 1)}s`;

  const skinTexFace = <>
    {c.skinTex === 'freckles' && <g fill="#92400e" opacity=".75">{[[168, 192], [182, 198], [196, 194], [212, 198], [226, 192], [176, 204], [220, 204]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" />)}</g>}
    {c.skinTex === 'stripes' && <g stroke="#92400e" strokeWidth="4" strokeLinecap="round" opacity=".55"><path d="M128 196 l22 4 M130 212 l20 2 M272 196 l-22 4 M270 212 l-20 2" /></g>}
    {c.skinTex === 'scales' && <g fill="none" stroke="#0f766e" strokeWidth="3" opacity=".5"><path d="M150 128 q10 10 20 0 q10 10 20 0 q10 10 20 0 M205 122 q10 10 20 0 q10 10 20 0" /></g>}
    {c.skinTex === 'glitter' && <g fill="#facc15">{[[150, 140], [188, 118], [232, 132], [258, 158], [168, 216], [238, 210]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 7} l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z`} />)}</g>}
  </>;

  const patternOverlay = c.pattern && c.pattern !== 'solid' && <g clipPath={`url(#${gid}-body)`}>
    {c.pattern === 'stripes' && <g fill="rgba(15,23,42,.22)">{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="136" y={248 + i * 32} width="128" height="15" />)}</g>}
    {c.pattern === 'checker' && <g fill="rgba(15,23,42,.18)">{Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, x) => (x + r) % 2 ? <rect key={`${r}-${x}`} x={140 + x * 32} y={244 + r * 32} width="32" height="32" /> : null))}</g>}
    {c.pattern === 'camo' && <g opacity=".55"><ellipse cx="168" cy="290" rx="26" ry="16" fill="#166534" /><ellipse cx="226" cy="322" rx="30" ry="18" fill="#713f12" /><ellipse cx="182" cy="362" rx="24" ry="15" fill="#14532d" /><ellipse cx="234" cy="392" rx="20" ry="13" fill="#1e293b" /><ellipse cx="160" cy="404" rx="18" ry="12" fill="#166534" /></g>}
    {c.pattern === 'stars' && <g fill="rgba(255,255,255,.65)">{[[162, 290], [206, 268], [238, 306], [176, 340], [222, 360], [196, 398], [246, 344], [158, 382]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 9} l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z`} />)}</g>}
  </g>;

  return (
    <svg ref={ref} viewBox="0 0 400 520" className={`char-svg ${animated ? `pose-${c.pose}` : ''}`} role="img" aria-label={c.name} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {bg && <linearGradient id={`${gid}-bg`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={bg[0]} /><stop offset="55%" stopColor={bg[1]} /><stop offset="100%" stopColor={bg[2]} /></linearGradient>}
        <radialGradient id={`${gid}-glow`} cx="50%" cy="38%"><stop offset="0%" stopColor="#fff" stopOpacity=".35" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <clipPath id={`${gid}-body`}><path d="M140 252 Q200 226 260 252 L254 424 Q200 440 146 424Z" /></clipPath>
      </defs>
      {bg && <g><rect width="400" height="520" rx="28" fill={`url(#${gid}-bg)`} /><rect width="400" height="520" rx="28" fill={`url(#${gid}-glow)`} /><circle cx="52" cy="70" r="5" fill="#fff" opacity=".7" /><circle cx="344" cy="110" r="4" fill="#fff" opacity=".6" /><circle cx="70" cy="330" r="3.5" fill="#fff" opacity=".5" /><circle cx="330" cy="390" r="5" fill="#fff" opacity=".45" /><path d="M40 440 Q200 380 360 440" stroke="#fff" strokeWidth="3" fill="none" opacity=".25" /></g>}
      <g className={animated ? `char-anim pose-${c.pose}` : ''}>
        {c.cape && !tear && <path d="M138 250 Q96 330 108 470 Q150 500 176 452 Q168 340 172 268Z" fill={c.capeColor} className="cape-sway" style={{ animationDuration: windDur(2.2) }} />}
        {/* legs + shoes */}
        <g>
          <rect x="162" y="410" width="30" height="62" rx="13" fill={isRobot ? '#94a3b8' : c.bottomStyle === 'none' ? skin : c.bottomColor} />
          <rect x="208" y="410" width="30" height="62" rx="13" fill={isRobot ? '#94a3b8' : c.bottomStyle === 'none' ? skin : c.bottomColor} />
          {c.bottomStyle === 'skirt' && <path d="M140 392 Q200 372 260 392 L286 462 Q200 484 114 462Z" fill={c.bottomColor} className="cloth-sway" style={{ animationDuration: windDur(2.6) }} />}
          {c.bottomStyle === 'shorts' && <g fill={c.bottomColor}><rect x="158" y="404" width="38" height="34" rx="10" /><rect x="204" y="404" width="38" height="34" rx="10" /></g>}
          {c.shoeStyle === 'boots' && <g fill={c.shoeColor}><rect x="150" y="436" width="44" height="44" rx="10" /><rect x="206" y="436" width="44" height="44" rx="10" /></g>}
          <ellipse cx="172" cy="480" rx="30" ry="13" fill={c.shoeColor} stroke="rgba(0,0,0,.2)" />
          <ellipse cx="228" cy="480" rx="30" ry="13" fill={c.shoeColor} stroke="rgba(0,0,0,.2)" />
          {c.shoeStyle === 'heels' && <g fill={c.shoeColor}><path d="M150 492 h10 l-3 -18 h-6Z" /><path d="M210 492 h10 l-3 -18 h-6Z" /></g>}
        </g>
        {/* species ears */}
        {isCreature && <g fill={skin}><path d="M126 128 L86 62 L152 96Z" /><path d="M274 128 L314 62 L248 96Z" /><path d="M126 128 L102 92 L140 108Z" fill="#f9a8d4" /><path d="M274 128 L298 92 L260 108Z" fill="#f9a8d4" /></g>}
        {c.species === 'alien' && <g fill={skin}><ellipse cx="112" cy="170" rx="18" ry="30" transform="rotate(-24 112 170)" /><ellipse cx="288" cy="170" rx="18" ry="30" transform="rotate(24 288 170)" /></g>}
        {c.species === 'fox' && <g fill="#fb923c"><path d="M124 132 L92 48 L164 92Z" /><path d="M276 132 L308 48 L236 92Z" /><path d="M132 118 L112 76 L150 100Z" fill="#fff7ed" /><path d="M268 118 L288 76 L250 100Z" fill="#fff7ed" /></g>}
        {/* torso / outfit */}
        <g>
          {c.outfit === 'armor' && <g><path d="M138 250 Q200 222 262 250 L252 420 Q200 438 148 420Z" fill="#94a3b8" stroke="#64748b" strokeWidth="4" /><path d="M200 238 V424" stroke="#64748b" strokeWidth="5" /><rect x="176" y="282" width="48" height="36" rx="8" fill={metal} /><path d="M200 250 l14 22-14 22-14-22Z" fill="#22d3ee" /></g>}
          {c.outfit === 'spacesuit' && <g><path d="M136 252 Q200 224 264 252 L256 424 Q200 442 144 424Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4" /><rect x="170" y="282" width="60" height="44" rx="10" fill="#1e293b" /><circle cx="184" cy="296" r="5" fill="#22d3ee" /><circle cx="200" cy="296" r="5" fill="#f472b6" /><circle cx="216" cy="296" r="5" fill="#facc15" /><rect x="182" y="308" width="36" height="8" rx="4" fill="#38bdf8" /></g>}
          {c.outfit === 'jersey' && <g><path d="M140 250 Q200 226 260 250 L250 418 Q200 434 150 418Z" fill={c.outfitColor} /><path d="M150 418 Q200 434 250 418 L248 392 Q200 406 152 392Z" fill="#fff" /><text x="200" y="348" textAnchor="middle" fontSize="62" fontWeight="900" fill="#fff" fontFamily="Arial">{(c.name || 'L').slice(0, 2).toUpperCase()}</text></g>}
          {c.outfit === 'dress' && <g><path d="M168 246 Q200 232 232 246 L286 428 Q200 452 114 428Z" fill={c.outfitColor} /><path d="M168 246 Q200 276 232 246 L224 300 Q200 314 176 300Z" fill="rgba(255,255,255,.35)" /><circle cx="200" cy="352" r="7" fill="#fff" /><circle cx="168" cy="392" r="6" fill="#fff" /><circle cx="232" cy="392" r="6" fill="#fff" /></g>}
          {c.outfit === 'suit' && <g><path d="M140 252 Q200 228 260 252 L252 424 Q200 440 148 424Z" fill="#1f2937" /><path d="M176 244 L200 300 L224 244 L200 262Z" fill="#fff" /><path d="M200 262 L192 286 L200 340 L208 286Z" fill="#dc2626" /><path d="M176 244 L200 300 L168 330Z" fill="#374151" /><path d="M224 244 L200 300 L232 330Z" fill="#374151" /></g>}
          {!['armor', 'spacesuit', 'jersey', 'dress', 'suit'].includes(c.outfit) && <g>
            <path d="M140 252 Q200 226 260 252 L254 424 Q200 440 146 424Z" fill={c.outfitColor} />
            {c.hood && <path d="M160 246 Q200 196 240 246 L232 282 Q200 248 168 282Z" fill={c.outfitColor} stroke="rgba(0,0,0,.25)" strokeWidth="3" />}
            <path d="M176 244 Q200 286 224 244 L216 232 Q200 256 184 232Z" fill="rgba(0,0,0,.28)" />
            {c.outfit === 'hoodie' && <g><path d="M168 238 Q200 214 232 238 L228 268 Q200 250 172 268Z" fill="rgba(0,0,0,.22)" /><rect x="178" y="330" width="44" height="34" rx="8" fill="rgba(0,0,0,.18)" /><path d="M188 266 v26 M212 266 v26" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>}
            <circle cx="200" cy="312" r="16" fill="#fff" opacity=".92" /><path d="M200 300l4 9 10 1-8 6 2 10-8-6-8 6 2-10-8-6 10-1Z" fill="#f59e0b" />
          </g>}
        </g>
        {patternOverlay}
        {c.collar === 'turtleneck' && <path d="M176 234 Q200 224 224 234 L222 262 Q200 252 178 262Z" fill={c.outfitColor} />}
        {c.belt && <g><rect x="146" y="408" width="108" height="18" rx="6" fill="#111827" /><rect x="188" y="406" width="24" height="22" rx="5" fill={metal} /></g>}
        {c.jacket && !tear && <g><path d="M146 254 L196 248 L198 424 L150 420Z" fill={c.jacketColor} /><path d="M254 254 L204 248 L202 424 L250 420Z" fill={c.jacketColor} /><rect x="196" y="300" width="8" height="124" fill="rgba(255,255,255,.25)" /><path d="M158 262 L196 300 L188 340 L152 300Z" fill="rgba(255,255,255,.18)" /></g>}
        {/* arms */}
        <g className={armClass} style={{ transformOrigin: '262px 272px' }}>
          <path d="M256 268 Q302 292 296 340" stroke={skin} strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M252 262 Q292 278 292 306" stroke={c.outfitColor} strokeWidth="30" fill="none" strokeLinecap="round" opacity={['armor', 'spacesuit'].includes(c.outfit) ? 1 : sleeveOp} />
          <circle cx="297" cy="342" r="15" fill={c.gloves ? '#1f2937' : skin} />
        </g>
        <g className={c.pose === 'dance' ? 'char-arm-left-dance' : ''} style={{ transformOrigin: '138px 272px' }}>
          <path d="M144 268 Q100 296 104 342" stroke={skin} strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M148 262 Q110 282 110 310" stroke={c.outfitColor} strokeWidth="30" fill="none" strokeLinecap="round" opacity={sleeveOp} />
          <circle cx="103" cy="344" r="15" fill={c.gloves ? '#1f2937' : skin} />
        </g>
        {/* jewellery layers */}
        {accList.includes('earrings') && <g fill={metal} stroke="rgba(0,0,0,.25)"><circle cx="120" cy="196" r="7" /><circle cx="120" cy="211" r="5" /><circle cx="280" cy="196" r="7" /><circle cx="280" cy="211" r="5" /></g>}
        {accList.includes('necklace') && <g><path d="M172 256 Q200 306 228 256" stroke={metal} strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M200 296 l8 12 -8 12 -8 -12Z" fill="#22d3ee" stroke={metal} strokeWidth="2" /></g>}
        {accList.includes('watch') && <g><circle cx="108" cy="314" r="13" fill={metal} stroke="rgba(0,0,0,.3)" /><circle cx="108" cy="314" r="8" fill="#0f172a" /><path d="M108 314 v-5 M108 314 h4" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" /></g>}
        {accList.includes('scarf') && <g><path d="M168 240 Q200 258 232 240 L230 264 Q200 278 170 264Z" fill={c.scarfColor} /><path d="M218 262 Q240 300 232 338 Q216 330 208 296Z" fill={c.scarfColor} className="cloth-sway" style={{ animationDuration: windDur(2.4), transformOrigin: '220px 262px' }} /></g>}
        {accList.includes('bag') && <g><path d="M186 258 Q250 330 252 396" stroke={c.bagColor} strokeWidth="8" fill="none" /><rect x="222" y="392" width="56" height="46" rx="10" fill={c.bagColor} stroke="rgba(0,0,0,.25)" /><rect x="238" y="380" width="24" height="16" rx="6" fill={metal} /></g>}
        {/* head */}
        <rect x="182" y="212" width="36" height="42" rx="12" fill={skin} opacity=".92" />
        <g transform={`translate(200 168) scale(${(c.headScale || 1) * headW}) translate(-200 -168)`}>
          {['bob', 'long', 'twin'].includes(c.hairStyle) && HAIR_PATHS[c.hairStyle](c.hairColor, skin)}
          {isRobot
            ? <g><rect x="118" y="92" width="164" height="152" rx="42" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="5" /><rect x="140" y="116" width="120" height="96" rx="28" fill="#0f172a" /><ellipse cx="172" cy="158" rx="11" ry="15" fill="#22d3ee"><animate attributeName="ry" values="15;15;2;15;15" dur="3.4s" repeatCount="indefinite" /></ellipse><ellipse cx="228" cy="158" rx="11" ry="15" fill="#22d3ee"><animate attributeName="ry" values="15;15;2;15;15" dur="3.4s" repeatCount="indefinite" /></ellipse><path d="M176 192 Q200 206 224 192" stroke="#22d3ee" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="132" cy="168" r="8" fill="#f472b6" /><circle cx="268" cy="168" r="8" fill="#f472b6" /></g>
            : <g>
              <ellipse cx="200" cy="168" rx="82" ry="86" fill={skin} />
              <ellipse cx="140" cy="202" rx={18 * (c.cheek ?? 1)} ry={11 * (c.cheek ?? 1)} fill={c.cheekColor} opacity=".65" />
              <ellipse cx="260" cy="202" rx={18 * (c.cheek ?? 1)} ry={11 * (c.cheek ?? 1)} fill={c.cheekColor} opacity=".65" />
              <path d="M200 178 q7 14 0 22" stroke="rgba(146,64,14,.5)" strokeWidth="4" fill="none" strokeLinecap="round" />
              <Eyes style={c.eyeStyle} color={c.eyeColor} exp={c.expression} />
              <Mouth exp={c.expression} />
              {skinTexFace}
            </g>}
          {!['bob', 'long', 'twin'].includes(c.hairStyle) && !isRobot && HAIR_PATHS[c.hairStyle] && HAIR_PATHS[c.hairStyle](c.hairColor, skin)}
          {isRobot && c.hairStyle === 'mohawk' && HAIR_PATHS.mohawk(c.hairColor)}
          <Accessory kind={c.accessory} color={c.outfitColor} metal={metal} />
          {c.pose === 'sleep' && <text x="282" y="96" fontSize="34" fontWeight="900" fill="#e0f2fe" fontFamily="Arial">Z z</text>}
          {c.pose === 'hero' && <text x="286" y="104" fontSize="30" fontWeight="900" fill="#facc15">✦</text>}
        </g>
        <Prop kind={c.prop} />
      </g>
    </svg>
  );
});

export const CHAR_PRESETS = [
  { ...CHAR_DEFAULT, name: 'Nova', species: 'human', hairStyle: 'spiky', hairColor: '#22d3ee', outfitColor: '#7c3aed', accessory: 'headphones', prop: 'mic', pose: 'wave', bg: 'sunset', acc: ['watch'], metal: 'gold' },
  { ...CHAR_DEFAULT, name: 'Pixel', species: 'robot', skin: '#cbd5e1', hairStyle: 'mohawk', hairColor: '#f472b6', outfit: 'armor', outfitColor: '#94a3b8', accessory: 'antenna', prop: 'gamepad', pose: 'dance', bg: 'neon', expression: 'cool', eyeColor: '#22d3ee' },
  { ...CHAR_DEFAULT, name: 'Mochi', species: 'creature', skin: '#fbcfe8', hairStyle: 'bun', hairColor: '#a78bfa', outfit: 'dress', outfitColor: '#ec4899', accessory: 'bow', prop: 'star', pose: 'jump', bg: 'candy', expression: 'love', cheekColor: '#f472b6' },
  { ...CHAR_DEFAULT, name: 'Kai', species: 'chibi', skin: '#8d5524', hairStyle: 'caphair', hairColor: '#111827', outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', prop: 'skateboard', pose: 'run', bg: 'sky', expression: 'grin' },
  { ...CHAR_DEFAULT, name: 'Zara', species: 'alien', skin: '#a5f3fc', hairStyle: 'twin', hairColor: '#38bdf8', outfit: 'spacesuit', outfitColor: '#f8fafc', accessory: 'glasses', prop: 'sword', pose: 'hero', bg: 'grape', expression: 'surprised' },
  { ...CHAR_DEFAULT, name: 'Finn', species: 'fox', skin: '#fb923c', hairStyle: 'bald', hairColor: '#fb923c', outfit: 'hoodie', outfitColor: '#2563eb', accessory: 'sunglasses', prop: 'camera', pose: 'talk', bg: 'forest', expression: 'cool' },
];

const NAMES = ['Nova', 'Zed', 'Luna', 'Rio', 'Mika', 'Jax', 'Ivy', 'Onyx', 'Sora', 'Remy', 'Talia', 'Neo'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function randomCharacter(base = {}) {
  const accPool = ['earrings', 'necklace', 'watch', 'scarf', 'bag'];
  return {
    ...CHAR_DEFAULT, ...base,
    name: Math.random() > 0.4 ? pick(NAMES) : (base.name || pick(NAMES)),
    species: pick(SPECIES), skin: pick(SWATCHES.skin),
    hairStyle: pick(['spiky', 'bob', 'bun', 'mohawk', 'twin', 'long', 'caphair']),
    hairColor: pick(SWATCHES.hair), eyeStyle: pick(['sparkle', 'dot', 'happyArc', 'stars']),
    eyeColor: pick(SWATCHES.eye), expression: pick(['happy', 'grin', 'cool', 'surprised', 'love']),
    outfit: pick(['hoodie', 'jersey', 'suit', 'dress', 'armor', 'spacesuit']),
    outfitColor: pick(SWATCHES.outfit),
    accessory: pick(['none', 'glasses', 'sunglasses', 'headphones', 'cap', 'crown', 'bow', 'antenna']),
    prop: pick(['none', 'mic', 'gamepad', 'camera', 'star', 'sword', 'skateboard']),
    pose: pick(POSES), bg: pick(BG_KEYS.filter(k => k !== 'none')),
    shoeColor: pick(SWATCHES.hair), cheekColor: pick(['#fb7185', '#f472b6', '#facc15', '#fdba74']),
    skinTex: pick(['natural', 'natural', 'freckles', 'stripes', 'scales', 'glitter']),
    bottomStyle: pick(['pants', 'shorts', 'skirt', 'none']), bottomColor: pick(SWATCHES.outfit),
    jacket: Math.random() > 0.6, jacketColor: pick(SWATCHES.outfit),
    hood: Math.random() > 0.8, belt: Math.random() > 0.7,
    cape: Math.random() > 0.78, capeColor: pick(['#dc2626', '#7c3aed', '#2563eb', '#111827']),
    clothWind: +(0.4 + Math.random() * 1.4).toFixed(1),
    sleeveStyle: pick(['long', 'long', 'short', 'none']),
    collar: pick(['crew', 'turtleneck', 'none']),
    shoeStyle: pick(['sneakers', 'boots', 'heels']),
    pattern: pick(['solid', 'solid', 'stripes', 'checker', 'camo', 'stars']),
    gloves: Math.random() > 0.65,
    acc: Array.from({ length: Math.floor(Math.random() * 4) }, () => pick(accPool)).filter((v, i, a) => a.indexOf(v) === i),
    metal: pick(['gold', 'silver', 'rose']),
    scarfColor: pick(SWATCHES.outfit), bagColor: pick(SWATCHES.outfit),
  };
}

/* Serialize a rendered character SVG node to a PNG data URL. */
export function svgNodeToPNG(svgEl, scale = 2) {
  if (!svgEl) return null;
  const xml = new XMLSerializer().serializeToString(svgEl);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = 400 * scale; cv.height = 520 * scale;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/png'));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export default Character2D;
