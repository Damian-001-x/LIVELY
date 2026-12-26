import React from 'react';

export const CHAR_DEFAULT = {
  name: 'Nova', species: 'human', skin: '#f2c49b', hairStyle: 'spiky', hairColor: '#22d3ee',
  eyeStyle: 'sparkle', eyeColor: '#1e293b', expression: 'happy', outfit: 'hoodie', outfitColor: '#7c3aed',
  accessory: 'headphones', prop: 'mic', pose: 'wave', bg: 'sunset', headScale: 1, earSize: 1,
  cheekColor: '#fb7185', shoeColor: '#facc15', transparentBg: false, outline: '#0f172a',
  skinTex: 'natural', bottomStyle: 'pants', bottomColor: '#334155', jacket: false, jacketColor: '#111827', cape: false, capeColor: '#dc2626', clothWind: 1,
  sleeveStyle: 'long', collar: 'crew', shoeStyle: 'sneakers', pattern: 'solid', gloves: false,
  acc: [], metal: 'gold', scarfColor: '#dc2626', bagColor: '#92400e'
};

export const SWATCHES = {
  skin: ['#f2c49b','#c68642','#8d5524','#ffdbac','#e8b88a','#5c3a21','#a5f3fc','#bbf7d0','#fbcfe8','#c4b5fd'],
  hair: ['#22d3ee','#f472b6','#facc15','#a78bfa','#34d399','#fb923c','#111827','#ef4444','#ffffff','#38bdf8'],
  outfit: ['#7c3aed','#ec4899','#f59e0b','#06b6d4','#22c55e','#ef4444','#111827','#f8fafc','#f97316','#3b82f6'],
  eye: ['#1e293b','#2563eb','#16a34a','#9333ea','#b45309','#dc2626','#0891b2']
};

const BGS = {
  sunset: ['#7c2d12','#f97316','#facc15'], neon: ['#020617','#4c1d95','#06b6d4'],
  candy: ['#fdf2f8','#f9a8d4','#a78bfa'], forest: ['#052e16','#16a34a','#86efac'],
  sky: ['#0ea5e9','#7dd3fc','#e0f2fe'], mono: ['#111827','#374151','#9ca3af'],
  lava: ['#450a0a','#dc2626','#fb923c'], grape: ['#2e1065','#7c3aed','#c4b5fd'], none: null
};
export const BG_KEYS = Object.keys(BGS);

function Mouth({ exp, skin }) {
  const s = { fill: 'none', stroke: '#7c2d12', strokeWidth: 5, strokeLinecap: 'round' };
  switch (exp) {
    case 'cool': return <path d="M178 196 Q200 206 222 196" {...s} stroke="#334155"/>;
    case 'surprised': return <ellipse cx="200" cy="200" rx="11" ry="14" fill="#7c2d12"/>;
    case 'sleepy': return <ellipse cx="200" cy="198" rx="13" ry="7" fill="#7c2d12"/>;
    case 'angry': return <path d="M180 204 Q200 190 220 204" {...s}/>;
    case 'love': return <path d="M174 192 Q200 216 226 192 Q200 202 174 192Z" fill="#e11d48"/>;
    case 'grin': return <path d="M168 186 Q200 222 232 186 Q200 202 168 186Z" fill="#fff" stroke="#7c2d12" strokeWidth="4"/>;
    default: return <path d="M172 188 Q200 214 228 188" {...s}/>;
  }
}
function Eyes({ style, color, exp }) {
  if (exp === 'sleepy') return <g stroke="#334155" strokeWidth="5" strokeLinecap="round"><path d="M148 176 Q162 184 176 176"/><path d="M224 176 Q238 184 252 176"/></g>;
  if (exp === 'love') return <g fill="#e11d48"><path d="M162 168c-10-12-32 0-20 16l20 14 20-14c12-16-10-28-20-16Z"/><path d="M238 168c-10-12-32 0-20 16l20 14 20-14c12-16-10-28-20-16Z"/></g>;
  if (exp === 'angry') return <g><circle cx="162" cy="172" r="10" fill={color}/><circle cx="238" cy="172" r="10" fill={color}/><path d="M144 152 L180 164 M256 152 L220 164" stroke="#334155" strokeWidth="6" strokeLinecap="round"/></g>;
  if (style === 'happyArc') return <g stroke="#1e293b" strokeWidth="6" fill="none" strokeLinecap="round"><path d="M146 180 Q162 162 178 180"/><path d="M222 180 Q238 162 254 180"/></g>;
  if (style === 'stars') return <g fill="#facc15" stroke="#b45309" strokeWidth="2"><path d="M162 150l5 12 13 1-10 8 3 12-11-7-11 7 3-12-10-8 13-1Z"/><path d="M238 150l5 12 13 1-10 8 3 12-11-7-11 7 3-12-10-8 13-1Z"/></g>;
  return <g><ellipse cx="162" cy="172" rx="13" ry="16" fill={color}/><ellipse cx="238" cy="172" rx="13" ry="16" fill={color}/><circle cx="166" cy="166" r="4.5" fill="#fff"/><circle cx="242" cy="166" r="4.5" fill="#fff"/>{style === 'sparkle' && <g fill="#fff"><circle cx="156" cy="180" r="2.4"/><circle cx="232" cy="180" r="2.4"/></g>}</g>;
}
function Hair({ style, color }) {
  const f = color;
  switch (style) {
    case 'mohawk': return <path d="M178 108 Q200 30 222 108 Q210 84 200 96 Q190 84 178 108Z" fill={f}/>;
    case 'bob': return <path d="M118 170 Q118 82 200 82 Q282 82 282 170 L264 214 Q200 196 136 214Z" fill={f}/>;
    case 'bun': return <g fill={f}><circle cx="200" cy="72" r="30"/><path d="M124 150 Q130 84 200 82 Q270 84 276 150 Q240 112 160 112 Q136 112 124 150Z"/></g>;
    case 'twin': return <g fill={f}><circle cx="108" cy="138" r="34"/><circle cx="292" cy="138" r="34"/><path d="M124 150 Q130 84 200 82 Q270 84 276 150 Q240 116 160 116 Q136 116 124 150Z"/></g>;
    case 'long': return <path d="M112 260 Q104 90 200 80 Q296 90 288 260 L252 260 Q266 160 200 150 Q134 160 148 260Z" fill={f}/>;
    case 'bald': return null;
    case 'caphair': return <path d="M126 142 Q138 84 200 84 Q262 84 274 142 Q200 118 126 142Z" fill={f}/>;
    default: return <g fill={f}><path d="M122 152 Q116 78 176 68 L162 92 L190 60 L196 88 L224 58 L232 92 L254 72 Q286 96 278 152 Q240 116 160 116 Q136 116 122 152Z"/></g>; // spiky
  }
}
function Accessory({ kind, color }) {
  if (kind === 'glasses') return <g stroke="#111827" strokeWidth="6" fill="rgba(255,255,255,.18)"><circle cx="162" cy="172" r="27"/><circle cx="238" cy="172" r="27"/><path d="M189 172h22M135 166l-28-10M265 166l28-10"/></g>;
  if (kind === 'sunglasses') return <g><path d="M132 158h244l-8 34q-52 14-72-10h-192q-20 24-72 10Z" fill="#111827"/><path d="M148 166l36 20M240 166l36 20" stroke="#64748b" strokeWidth="5"/></g>;
  if (kind === 'headphones') return <g><path d="M118 168 Q120 78 200 76 Q280 78 282 168" fill="none" stroke="#111827" strokeWidth="16"/><rect x="100" y="154" width="36" height="58" rx="16" fill="#111827"/><rect x="264" y="154" width="36" height="58" rx="16" fill="#111827"/><rect x="108" y="166" width="20" height="34" rx="9" fill="#22d3ee"/><rect x="272" y="166" width="20" height="34" rx="9" fill="#22d3ee"/></g>;
  if (kind === 'crown') return <g><path d="M150 104 L168 58 L200 90 L232 58 L250 104Z" fill="#facc15" stroke="#b45309" strokeWidth="4"/><rect x="148" y="100" width="104" height="16" rx="6" fill="#f59e0b"/><circle cx="200" cy="92" r="7" fill="#ef4444"/></g>;
  if (kind === 'cap') return <g><path d="M118 140 Q140 76 200 76 Q260 76 282 140Z" fill={color}/><path d="M282 138 Q340 146 330 164 Q290 168 262 152Z" fill={color} stroke="rgba(0,0,0,.25)"/></g>;
  if (kind === 'bow') return <g fill="#ec4899"><path d="M200 84 L150 56 Q138 92 152 118Z"/><path d="M200 84 L250 56 Q262 92 248 118Z"/><circle cx="200" cy="88" r="13"/></g>;
  if (kind === 'antenna') return <g stroke="#94a3b8" strokeWidth="6"><path d="M200 82 V38"/><circle cx="200" cy="30" r="13" fill="#22d3ee"><animate attributeName="opacity" values="1;.35;1" dur="1.2s" repeatCount="indefinite"/></circle></g>;
  return null;
}
function Prop({ kind }) {
  if (kind === 'mic') return <g transform="translate(286,300) rotate(24)"><rect x="-7" y="0" width="14" height="58" rx="7" fill="#334155"/><circle cx="0" cy="-12" r="19" fill="#111827"/><circle cx="-6" cy="-18" r="4" fill="#64748b"/><circle cx="7" cy="-10" r="4" fill="#64748b"/><circle cx="0" cy="-4" r="4" fill="#64748b"/></g>;
  if (kind === 'gamepad') return <g transform="translate(300,322)"><rect x="-44" y="-20" width="88" height="42" rx="19" fill="#111827"/><circle cx="-24" cy="1" r="6" fill="#22d3ee"/><circle cx="24" cy="-6" r="6" fill="#f472b6"/><circle cx="34" cy="6" r="6" fill="#facc15"/><path d="M-34 -4h14M-27 -11v14" stroke="#e2e8f0" strokeWidth="4"/></g>;
  if (kind === 'camera') return <g transform="translate(302,316)"><rect x="-36" y="-22" width="72" height="46" rx="10" fill="#1f2937"/><circle cx="0" cy="1" r="15" fill="#0ea5e9" stroke="#e2e8f0" strokeWidth="4"/><rect x="-12" y="-32" width="24" height="12" rx="4" fill="#374151"/></g>;
  if (kind === 'skateboard') return <g transform="translate(200,486)"><rect x="-78" y="-8" width="156" height="14" rx="7" fill="#f97316"/><circle cx="-48" cy="12" r="9" fill="#111827"/><circle cx="48" cy="12" r="9" fill="#111827"/></g>;
  if (kind === 'star') return <path d="M302 292l10 24 26 2-20 16 6 25-22-14-22 14 6-25-20-16 26-2Z" fill="#facc15" stroke="#b45309" strokeWidth="3"/>;
  if (kind === 'sword') return <g transform="translate(300,300) rotate(38)"><path d="M0 -70 L10 -20 L6 44 L-6 44 L-10 -20Z" fill="#e2e8f0" stroke="#94a3b8"/><rect x="-24" y="44" width="48" height="10" rx="5" fill="#f59e0b"/><rect x="-5" y="54" width="10" height="30" fill="#7c2d12"/></g>;
  return null;
}

export function CharacterSVG({ cfg, animated = true, uid = 'c' }) {
  const c = { ...CHAR_DEFAULT, ...cfg };
  const bg = c.transparentBg ? null : BGS[c.bg] || BGS.sunset;
  const gid = `bg-${uid}-${c.name.replace(/\W/g, '')}`;
  const isRobot = c.species === 'robot';
  const isCreature = c.species === 'creature';
  const isChibi = c.species === 'chibi';
  const headW = isChibi ? 1.18 : 1;
  const armClass = c.pose === 'wave' ? 'char-arm-wave' : c.pose === 'dance' ? 'char-arm-dance' : c.pose === 'hero' ? 'char-arm-hero' : '';
  const skin = isRobot ? '#cbd5e1' : c.skin;
  return (
    <svg viewBox="0 0 400 520" className={`char-svg pose-${c.pose}`} role="img" aria-label={c.name}>
      <defs>
        {bg && <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={bg[0]}/><stop offset="55%" stopColor={bg[1]}/><stop offset="100%" stopColor={bg[2]}/></linearGradient>}
        <radialGradient id={`${gid}-glow`} cx="50%" cy="38%"><stop offset="0%" stopColor="#fff" stopOpacity=".35"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></radialGradient>
        <clipPath id={`${gid}-body`}><path d="M140 252 Q200 226 260 252 L254 424 Q200 440 146 424Z"/></clipPath>
      </defs>
      {bg && <g><rect width="400" height="520" rx="28" fill={`url(#${gid})`}/><rect width="400" height="520" rx="28" fill={`url(#${gid}-glow)`}/>
        <circle cx="52" cy="70" r="5" fill="#fff" opacity=".7"/><circle cx="344" cy="110" r="4" fill="#fff" opacity=".6"/><circle cx="70" cy="330" r="3.5" fill="#fff" opacity=".5"/><circle cx="330" cy="390" r="5" fill="#fff" opacity=".45"/><path d="M40 440 Q200 380 360 440" stroke="#fff" strokeWidth="3" fill="none" opacity=".25"/></g>}
      <g className={animated ? `char-anim pose-${c.pose}` : ''}>
        {c.cape && <path d="M138 250 Q96 330 108 470 Q150 500 176 452 Q168 340 172 268Z" fill={c.capeColor} className="cape-sway" style={{ animationDuration: `${2.2 / Math.max(0.2, c.clothWind || 1)}s` }}/>}
        {/* legs / shoes */}
        <g>
          <rect x="162" y="410" width="30" height="62" rx="13" fill={isRobot ? '#94a3b8' : (c.bottomStyle === 'none' ? skin : c.bottomColor)}/>
          <rect x="208" y="410" width="30" height="62" rx="13" fill={isRobot ? '#94a3b8' : (c.bottomStyle === 'none' ? skin : c.bottomColor)}/>
          {c.bottomStyle === 'skirt' && <path d="M140 392 Q200 372 260 392 L286 462 Q200 484 114 462Z" fill={c.bottomColor} className="cloth-sway" style={{ animationDuration: `${2.6 / Math.max(0.2, c.clothWind || 1)}s` }}/>}
          {c.bottomStyle === 'shorts' && <g fill={c.bottomColor}><rect x="158" y="404" width="38" height="34" rx="10"/><rect x="204" y="404" width="38" height="34" rx="10"/></g>}
          <ellipse cx="172" cy="480" rx="30" ry="13" fill={c.shoeColor} stroke="rgba(0,0,0,.2)"/>
          <ellipse cx="228" cy="480" rx="30" ry="13" fill={c.shoeColor} stroke="rgba(0,0,0,.2)"/>
          {c.shoeStyle === 'boots' && <g fill={c.shoeColor}><rect x="150" y="438" width="44" height="42" rx="10"/><rect x="206" y="438" width="44" height="42" rx="10"/></g>}
          {c.shoeStyle === 'heels' && <g fill={c.shoeColor}><path d="M150 492 h10 l-3 -18 h-6Z"/><path d="M210 492 h10 l-3 -18 h-6Z"/><path d="M152 466 Q172 456 196 466 L198 476 Q174 486 154 476Z" opacity=".85"/><path d="M212 466 Q232 456 256 466 L258 476 Q234 486 214 476Z" opacity=".85"/></g>}
        </g>
        {/* ears / creature features */}
        {isCreature && <g fill={skin}><path d="M126 128 L86 62 L152 96Z"/><path d="M274 128 L314 62 L248 96Z"/><path d="M126 128 L102 92 L140 108Z" fill="#f9a8d4"/><path d="M274 128 L298 92 L260 108Z" fill="#f9a8d4"/></g>}
        {c.species === 'alien' && <g fill={skin}><ellipse cx="112" cy="170" rx="18" ry="30" transform="rotate(-24 112 170)"/><ellipse cx="288" cy="170" rx="18" ry="30" transform="rotate(24 288 170)"/></g>}
        {c.species === 'fox' && <g fill="#fb923c"><path d="M124 132 L92 48 L164 92Z"/><path d="M276 132 L308 48 L236 92Z"/><path d="M132 118 L112 76 L150 100Z" fill="#fff7ed"/></g>}
        {/* body / outfit */}
        <g>
          {c.outfit === 'armor' && <g><path d="M138 250 Q200 222 262 250 L252 420 Q200 438 148 420Z" fill="#94a3b8" stroke="#64748b" strokeWidth="4"/><path d="M200 238 V424" stroke="#64748b" strokeWidth="5"/><rect x="176" y="282" width="48" height="36" rx="8" fill="#f59e0b"/><path d="M200 250 l14 22-14 22-14-22Z" fill="#22d3ee"/></g>}
          {c.outfit === 'spacesuit' && <g><path d="M136 252 Q200 224 264 252 L256 424 Q200 442 144 424Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="4"/><rect x="170" y="282" width="60" height="44" rx="10" fill="#1e293b"/><circle cx="184" cy="296" r="5" fill="#22d3ee"/><circle cx="200" cy="296" r="5" fill="#f472b6"/><circle cx="216" cy="296" r="5" fill="#facc15"/><rect x="182" y="308" width="36" height="8" rx="4" fill="#38bdf8"/></g>}
          {c.outfit === 'jersey' && <g><path d="M140 250 Q200 226 260 250 L250 418 Q200 434 150 418Z" fill={c.outfitColor}/><path d="M150 418 Q200 434 250 418 L248 392 Q200 406 152 392Z" fill="#fff"/><text x="200" y="348" textAnchor="middle" fontSize="62" fontWeight="900" fill="#fff" fontFamily="Arial">{(c.name || 'L').slice(0,2).toUpperCase()}</text></g>}
          {c.outfit === 'dress' && <g><path d="M168 246 Q200 232 232 246 L286 428 Q200 452 114 428Z" fill={c.outfitColor}/><path d="M168 246 Q200 276 232 246 L224 300 Q200 314 176 300Z" fill="rgba(255,255,255,.35)"/><circle cx="200" cy="352" r="7" fill="#fff"/><circle cx="168" cy="392" r="6" fill="#fff"/><circle cx="232" cy="392" r="6" fill="#fff"/></g>}
          {c.outfit === 'suit' && <g><path d="M140 252 Q200 228 260 252 L252 424 Q200 440 148 424Z" fill="#1f2937"/><path d="M176 244 L200 300 L224 244 L200 262Z" fill="#fff"/><path d="M200 262 L192 286 L200 340 L208 286Z" fill="#dc2626"/><path d="M176 244 L200 300 L168 330Z" fill="#374151"/><path d="M224 244 L200 300 L232 330Z" fill="#374151"/></g>}
          {!['armor','spacesuit','jersey','dress','suit'].includes(c.outfit) && <g>
            <path d="M140 252 Q200 226 260 252 L254 424 Q200 440 146 424Z" fill={c.outfitColor}/>
            <path d="M176 244 Q200 286 224 244 L216 232 Q200 256 184 232Z" fill="rgba(0,0,0,.28)"/>
            {c.outfit === 'hoodie' && <g><path d="M168 238 Q200 214 232 238 L228 268 Q200 250 172 268Z" fill="rgba(0,0,0,.22)"/><rect x="178" y="330" width="44" height="34" rx="8" fill="rgba(0,0,0,.18)"/><path d="M188 266 v26 M212 266 v26" stroke="#fff" strokeWidth="5" strokeLinecap="round"/></g>}
            <circle cx="200" cy="312" r="16" fill="#fff" opacity=".92"/><path d="M200 300l4 9 10 1-8 6 2 10-8-6-8 6 2-10-8-6 10-1Z" fill="#f59e0b"/>
          </g>}
        </g>
{c.pattern && c.pattern !== 'solid' && <g clipPath={`url(#${gid}-body)`}>
          {c.pattern === 'stripes' && <g fill="rgba(15,23,42,.22)">{[0,1,2,3,4,5].map(i => <rect key={i} x="136" y={248 + i * 32} width="128" height="15"/>)}</g>}
          {c.pattern === 'checker' && <g fill="rgba(15,23,42,.18)">{Array.from({ length: 6 }, (_, r) => Array.from({ length: 4 }, (_, x) => (x + r) % 2 ? <rect key={`${r}-${x}`} x={140 + x * 32} y={244 + r * 32} width="32" height="32"/> : null))}</g>}
          {c.pattern === 'camo' && <g opacity=".55"><ellipse cx="168" cy="290" rx="26" ry="16" fill="#166534"/><ellipse cx="226" cy="322" rx="30" ry="18" fill="#713f12"/><ellipse cx="182" cy="362" rx="24" ry="15" fill="#14532d"/><ellipse cx="234" cy="392" rx="20" ry="13" fill="#1e293b"/><ellipse cx="160" cy="404" rx="18" ry="12" fill="#166534"/></g>}
          {c.pattern === 'stars' && <g fill="rgba(255,255,255,.65)">{[[162,290],[206,268],[238,306],[176,340],[222,360],[196,398],[246,344],[158,382]].map(([x,y],i)=><path key={i} d={`M${x} ${y-9} l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z`}/>)}</g>}
        </g>}
        {c.collar === 'turtleneck' && <path d="M176 236 Q200 226 224 236 L222 262 Q200 252 178 262Z" fill={c.outfitColor}/>}
{c.jacket && <g><path d="M146 254 L196 248 L198 424 L150 420Z" fill={c.jacketColor}/><path d="M254 254 L204 248 L202 424 L250 420Z" fill={c.jacketColor}/><rect x="196" y="300" width="8" height="124" fill="rgba(255,255,255,.25)"/><path d="M158 262 L196 300 L188 340 L152 300Z" fill="rgba(255,255,255,.18)"/></g>}
        {/* arms */}
        <g className={armClass} style={{ transformOrigin: '262px 272px' }}>
          <path d="M256 268 Q302 292 296 340" stroke={skin} strokeWidth="26" fill="none" strokeLinecap="round"/>
          <path d="M252 262 Q292 278 292 306" stroke={c.outfitColor} strokeWidth="30" fill="none" strokeLinecap="round" opacity={(c.sleeveStyle || 'long') === 'none' ? 0 : (c.sleeveStyle || 'long') === 'short' ? .45 : ['armor','spacesuit'].includes(c.outfit) ? 1 : .95}/>
          <circle cx="297" cy="342" r="15" fill={c.gloves ? '#1f2937' : skin}/>
        </g>
        <g className={c.pose === 'dance' ? 'char-arm-left-dance' : ''} style={{ transformOrigin: '138px 272px' }}>
          <path d="M144 268 Q100 296 104 342" stroke={skin} strokeWidth="26" fill="none" strokeLinecap="round"/>
          <path d="M148 262 Q110 282 110 310" stroke={c.outfitColor} strokeWidth="30" fill="none" strokeLinecap="round" opacity={(c.sleeveStyle || 'long') === 'none' ? 0 : (c.sleeveStyle || 'long') === 'short' ? .45 : .95}/>
          <circle cx="103" cy="344" r="15" fill={c.gloves ? '#1f2937' : skin}/>
        </g>
        {/* neck + head */}
        <rect x="182" y="212" width="36" height="42" rx="12" fill={skin} opacity=".92"/>
        <g transform={`translate(200 168) scale(${c.headScale * headW}) translate(-200 -168)`}>
          {['bob','long','twin'].includes(c.hairStyle) && <Hair style={c.hairStyle} color={c.hairColor}/>}
          {isRobot
            ? <g><rect x="118" y="92" width="164" height="152" rx="42" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="5"/><rect x="140" y="116" width="120" height="96" rx="28" fill="#0f172a"/><ellipse cx="172" cy="158" rx="11" ry="15" fill="#22d3ee"><animate attributeName="ry" values="15;15;2;15;15" dur="3.4s" repeatCount="indefinite"/></ellipse><ellipse cx="228" cy="158" rx="11" ry="15" fill="#22d3ee"><animate attributeName="ry" values="15;15;2;15;15" dur="3.4s" repeatCount="indefinite"/></ellipse><path d="M176 192 Q200 206 224 192" stroke="#22d3ee" strokeWidth="5" fill="none" strokeLinecap="round"/><circle cx="132" cy="168" r="8" fill="#f472b6"/><circle cx="268" cy="168" r="8" fill="#f472b6"/></g>
            : <g>
              <ellipse cx="200" cy="168" rx="82" ry="86" fill={skin}/>
              <ellipse cx="138" cy="202" rx="18" ry="11" fill={c.cheekColor} opacity=".65"/>
              <ellipse cx="262" cy="202" rx="18" ry="11" fill={c.cheekColor} opacity=".65"/>
              <path d="M200 178 q7 14 0 22" stroke="rgba(146,64,14,.5)" strokeWidth="4" fill="none" strokeLinecap="round"/>
              <Eyes style={c.eyeStyle} color={c.eyeColor} exp={c.expression}/>
              <Mouth exp={c.expression}/>
              {c.skinTex === 'freckles' && <g fill="#92400e" opacity=".75">{[[168,192],[182,198],[196,194],[212,198],[226,192],[176,204],[220,204]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.2"/>)}</g>}
              {c.skinTex === 'stripes' && <g stroke="#92400e" strokeWidth="4" strokeLinecap="round" opacity=".55"><path d="M128 196 l22 4 M130 212 l20 2 M272 196 l-22 4 M270 212 l-20 2"/></g>}
              {c.skinTex === 'scales' && <g fill="none" stroke="#0f766e" strokeWidth="3" opacity=".5"><path d="M150 128 q10 10 20 0 q10 10 20 0 q10 10 20 0"/><path d="M205 122 q10 10 20 0 q10 10 20 0"/></g>}
              {c.skinTex === 'glitter' && <g fill="#facc15">{[[150,140],[188,118],[232,132],[258,158],[168,216],[238,210]].map(([x,y],i)=><path key={i} d={`M${x} ${y-7} l2 5 5 2 -5 2 -2 5 -2-5 -5-2 5-2Z`}/>)}</g>}
            </g>}
          {!['bob','long','twin'].includes(c.hairStyle) && !isRobot && <Hair style={c.hairStyle} color={c.hairColor}/>}
          {isRobot && c.hairStyle === 'mohawk' && <Hair style="mohawk" color={c.hairColor}/>}
          <Accessory kind={c.accessory} color={c.outfitColor}/>
          {c.pose === 'sleep' && <text x="282" y="96" fontSize="34" fontWeight="900" fill="#e0f2fe" fontFamily="Arial">Z z</text>}
          {c.pose === 'hero' && <text x="286" y="104" fontSize="30" fontWeight="900" fill="#facc15">✦</text>}
        </g>
{(() => { const metal = { gold: '#facc15', silver: '#e2e8f0', rose: '#fda4af' }[c.metal] || '#facc15'; const accList = [...new Set([c.accessory && c.accessory !== 'none' ? null : null, ...(c.acc || [])])]; return <g>
          {accList.includes('earrings') && <g fill={metal} stroke="rgba(0,0,0,.25)"><circle cx="120" cy="196" r="7"/><circle cx="120" cy="210" r="5"/><circle cx="280" cy="196" r="7"/><circle cx="280" cy="210" r="5"/></g>}
          {accList.includes('necklace') && <g><path d="M172 256 Q200 306 228 256" stroke={metal} strokeWidth="6" fill="none" strokeLinecap="round"/><path d="M200 296 l8 12 -8 12 -8 -12Z" fill="#22d3ee" stroke={metal} strokeWidth="2"/></g>}
          {accList.includes('watch') && <g><circle cx="108" cy="314" r="13" fill={metal} stroke="rgba(0,0,0,.3)"/><circle cx="108" cy="314" r="8" fill="#0f172a"/><path d="M108 314 v-5 M108 314 h4" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round"/></g>}
          {accList.includes('scarf') && <g><path d="M168 240 Q200 258 232 240 L230 264 Q200 278 170 264Z" fill={c.scarfColor || '#dc2626'}/><path d="M218 262 Q240 300 232 338 Q216 330 208 296Z" fill={c.scarfColor || '#dc2626'} className="cloth-sway" style={{ animationDuration: `${2.4 / Math.max(0.2, c.clothWind || 1)}s`, transformOrigin: '220px 262px' }}/></g>}
          {accList.includes('bag') && <g><path d="M186 258 Q250 330 252 396" stroke={c.bagColor || '#92400e'} strokeWidth="8" fill="none"/><rect x="222" y="392" width="56" height="46" rx="10" fill={c.bagColor || '#92400e'} stroke="rgba(0,0,0,.25)"/><rect x="238" y="380" width="24" height="16" rx="6" fill={metal}/></g>}
        </g>; })()}
        <Prop kind={c.prop}/>
      </g>
    </svg>
  );
}

export const POSES = ['idle','wave','dance','run','jump','hero','talk','sleep','spin'];
export const SPECIES = ['human','chibi','robot','creature','alien','fox'];
export const CHAR_PRESETS = [
  { ...CHAR_DEFAULT, name: 'Nova', species: 'human', hairStyle: 'spiky', hairColor: '#22d3ee', outfit: 'hoodie', outfitColor: '#7c3aed', accessory: 'headphones', prop: 'mic', pose: 'wave', bg: 'sunset' },
  { ...CHAR_DEFAULT, name: 'Pixel', species: 'robot', skin: '#cbd5e1', hairStyle: 'mohawk', hairColor: '#f472b6', outfit: 'armor', outfitColor: '#94a3b8', accessory: 'antenna', prop: 'gamepad', pose: 'dance', bg: 'neon', expression: 'cool', eyeColor: '#22d3ee' },
  { ...CHAR_DEFAULT, name: 'Mochi', species: 'creature', skin: '#fbcfe8', hairStyle: 'bun', hairColor: '#a78bfa', outfit: 'dress', outfitColor: '#ec4899', accessory: 'bow', prop: 'star', pose: 'jump', bg: 'candy', expression: 'love', cheekColor: '#f472b6' },
  { ...CHAR_DEFAULT, name: 'Kai', species: 'chibi', skin: '#8d5524', hairStyle: 'caphair', hairColor: '#111827', outfit: 'jersey', outfitColor: '#16a34a', accessory: 'cap', prop: 'skateboard', pose: 'run', bg: 'sky', expression: 'grin' },
  { ...CHAR_DEFAULT, name: 'Zara', species: 'alien', skin: '#a5f3fc', hairStyle: 'twin', hairColor: '#38bdf8', outfit: 'spacesuit', outfitColor: '#f8fafc', accessory: 'glasses', prop: 'sword', pose: 'hero', bg: 'grape', expression: 'surprised' },
  { ...CHAR_DEFAULT, name: 'Finn', species: 'fox', skin: '#fb923c', hairStyle: 'bald', hairColor: '#fb923c', outfit: 'hoodie', outfitColor: '#2563eb', accessory: 'sunglasses', prop: 'camera', pose: 'talk', bg: 'forest', expression: 'cool' }
];

const NAMES = ['Nova','Zed','Luna','Rio','Mika','Jax','Ivy','Onyx','Sora','Remy','Talia','Neo'];
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
export function randomCharacter(base = {}) {
  return {
    ...CHAR_DEFAULT, ...base,
    name: Math.random() > .4 ? pick(NAMES) : (base.name || pick(NAMES)),
    species: pick(SPECIES), skin: pick(SWATCHES.skin), hairStyle: pick(['spiky','bob','bun','mohawk','twin','long','caphair']),
    hairColor: pick(SWATCHES.hair), eyeStyle: pick(['sparkle','dot','happyArc','stars']), eyeColor: pick(SWATCHES.eye),
    expression: pick(['happy','grin','cool','surprised','love']), outfit: pick(['hoodie','jersey','suit','dress','armor','spacesuit']),
    outfitColor: pick(SWATCHES.outfit), accessory: pick(['none','glasses','sunglasses','headphones','cap','crown','bow','antenna']),
    prop: pick(['none','mic','gamepad','camera','star','sword','skateboard']), pose: pick(POSES), bg: pick(BG_KEYS.filter(k=>k!=='none')),
    shoeColor: pick(SWATCHES.hair), cheekColor: pick(['#fb7185','#f472b6','#facc15','#fdba74']),
    skinTex: pick(['natural','natural','freckles','stripes','scales','glitter']),
    bottomStyle: pick(['pants','shorts','skirt','none']), bottomColor: pick(SWATCHES.outfit),
    jacket: Math.random() > 0.6, jacketColor: pick(SWATCHES.outfit), cape: Math.random() > 0.78, capeColor: pick(['#dc2626','#7c3aed','#2563eb','#111827']), clothWind: +(0.4 + Math.random() * 1.4).toFixed(1),
    sleeveStyle: pick(['long','long','short','none']), collar: pick(['crew','turtleneck','none']), shoeStyle: pick(['sneakers','boots','heels']),
    pattern: pick(['solid','solid','stripes','checker','camo','stars']), gloves: Math.random() > 0.65,
    acc: Array.from({length: Math.floor(Math.random()*4)}, () => pick(['earrings','necklace','watch','scarf','bag'])).filter((v,i,a)=>a.indexOf(v)===i),
    metal: pick(['gold','silver','rose']), scarfColor: pick(SWATCHES.outfit), bagColor: pick(SWATCHES.outfit)
  };
}
