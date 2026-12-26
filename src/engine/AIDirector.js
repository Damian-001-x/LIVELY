/* LIVELY AI Director — on-device creative intelligence.
   Generates production-ready direction: grade, animation style,
   camera move, character staging, captions and export settings. */

export const AI_STYLES = [
  { id: 'none', name: 'Clean', emoji: '◐', cls: '', grade: 'neutral', gradeV: 0 },
  { id: 'neon', name: 'Neon Pulse', emoji: '✦', cls: 'anim-neon', grade: 'neon', gradeV: 0.8 },
  { id: 'anime', name: 'Anime Pop', emoji: '✧', cls: 'anim-anime', grade: 'vivid', gradeV: 0.9 },
  { id: 'cinematic', name: 'Cinematic', emoji: '◎', cls: 'anim-cinematic', grade: 'cinematic', gradeV: 0.85 },
  { id: 'glitch', name: 'Glitch', emoji: '⌁', cls: 'anim-glitch', grade: 'cyber', gradeV: 0.9 },
  { id: 'vapor', name: 'Vaporwave', emoji: '≋', cls: 'anim-vapor', grade: 'vapor', gradeV: 0.8 },
  { id: 'clay', name: 'Stop-Motion Clay', emoji: '⬢', cls: 'anim-clay', grade: 'warm', gradeV: 0.7 },
  { id: 'vhs', name: 'Retro VHS', emoji: '▣', cls: 'anim-vhs', grade: 'vhs', gradeV: 0.8 },
  { id: 'comic', name: 'Comic Pop', emoji: '💥', cls: 'anim-comic', grade: 'vivid', gradeV: 1 },
  { id: 'dream', name: 'Dream Glow', emoji: '☁', cls: 'anim-dream', grade: 'dream', gradeV: 0.75 },
  { id: 'cyber', name: 'Cyber Run', emoji: '⌬', cls: 'anim-cyber', grade: 'cyber', gradeV: 0.9 },
  { id: 'pixel', name: 'Pixel Bounce', emoji: '▦', cls: 'anim-pixel', grade: 'vivid', gradeV: 0.6 },
  { id: 'watercolor', name: 'Watercolor', emoji: '≈', cls: 'anim-watercolor', grade: 'dream', gradeV: 0.6 },
  { id: 'hero', name: 'Hero Momentum', emoji: '★', cls: 'anim-anime', grade: 'cinematic', gradeV: 1 },
];

export const GRADE_CSS = {
  neutral: 'none',
  vivid: 'saturate(1.45) contrast(1.12)',
  neon: 'saturate(1.4) contrast(1.2) brightness(1.05) hue-rotate(-12deg)',
  cinematic: 'contrast(1.18) saturate(0.82) sepia(0.22) brightness(0.98)',
  cyber: 'saturate(1.3) contrast(1.25) hue-rotate(14deg)',
  vapor: 'saturate(1.35) hue-rotate(24deg) brightness(1.08)',
  warm: 'sepia(0.32) saturate(1.15) brightness(1.05)',
  vhs: 'saturate(1.1) contrast(1.05) brightness(1.06) sepia(0.18)',
  dream: 'brightness(1.12) saturate(1.15) contrast(0.94)',
};

const MOODS = {
  knight: { grade: 'cinematic', style: 'hero', pose: 'hero', caption: 'THE KNIGHT AWAKENS', light: 'sunset' },
  dance: { grade: 'vivid', style: 'anime', pose: 'dance', caption: 'FEEL THE BEAT', light: 'neon' },
  chill: { grade: 'dream', style: 'dream', pose: 'idle', caption: 'GOLDEN HOUR DREAMS', light: 'sunset' },
  battle: { grade: 'cyber', style: 'glitch', pose: 'hero', caption: 'FULL SEND', light: 'neon' },
  cute: { grade: 'vivid', style: 'comic', pose: 'wave', caption: 'HELLO, BEAUTIFUL', light: 'studio' },
  night: { grade: 'neon', style: 'cyber', pose: 'idle', caption: 'NEON NIGHTS', light: 'neon' },
  sport: { grade: 'vivid', style: 'pixel', pose: 'run', caption: 'NEVER STOP', light: 'studio' },
  sleep: { grade: 'dream', style: 'watercolor', pose: 'sleep', caption: 'sweet dreams…', light: 'noir' },
};

const SCENES = [
  'a knight hero with a glowing sword at lava sunset, comic pop battle energy',
  'a street dancer under neon signs, rain-slick reflections, vaporwave palette',
  'a dreamy pastel portrait, soft god rays, watercolor edges, floating sparks',
  'a cyberpunk runner sprinting through a glitch city, chroma trails',
  'a cozy claymation scene, warm lamp light, hand-crafted textures',
  'a retro VHS birthday party, tracking lines, nostalgic warm grain',
  'an anime hero landing with impact lines, sunset sky, dramatic speed lines',
  'a sleepy character under moonlight, stars twinkling, calm indigo mood',
];

export function directScene(prompt = '') {
  const text = (prompt || '').toLowerCase();
  let mood = 'dance';
  for (const k of Object.keys(MOODS)) if (text.includes(k)) { mood = k; break; }
  if (/knight|sword|battle|warrior|hero|fight/.test(text)) mood = 'knight';
  if (/dance|music|party|disco/.test(text)) mood = 'dance';
  if (/sleep|dream|night|moon|calm|cozy/.test(text)) mood = /sleep/.test(text) ? 'sleep' : 'chill';
  if (/cyber|robot|future|neon city|glitch/.test(text)) mood = 'battle';
  if (/cute|kawaii|hello|wave/.test(text)) mood = 'cute';
  if (/run|sport|race|chase|speed/.test(text)) mood = 'sport';
  const m = MOODS[mood];
  const style = AI_STYLES.find(s => s.id === m.style) || AI_STYLES[1];
  return {
    mood, ...m,
    styleId: style.id, styleCls: style.cls, grade: m.grade,
    prompt: pick(SCENES),
    shotList: ['Establishing wide', 'Character hero push-in', 'Reaction close-up', 'Impact frame', 'Outro hold'],
    fps: 30, exportQ: '1080p',
  };
}

export function suggestCaption(seed = '') {
  const pool = ['MAIN CHARACTER ENERGY', 'WATCH ME GO', 'GOLDEN HOUR', 'ICONIC', 'STAY LIVELY', 'LEVEL UP', 'UNSTOPPABLE', 'AAAAND ACTION!'];
  let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}

function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
export const randomScenePrompt = () => pick(SCENES);
