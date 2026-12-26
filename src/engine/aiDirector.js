// LIVELY AI Director — on-device intelligence (works offline, no key required).
// Parses a natural-language brief into a full scene: character, palette, motion,
// filter, on-screen text, shot list, script & captions. If the user adds an
// OpenAI-compatible endpoint in Settings, App.jsx can call it for long-form copy.

export const ANIMATION_STYLES = [
  { id: 'studio', name: 'Studio Clean', icon: '🎬', desc: 'Neutral, broadcast-ready', css: '', filter: '' },
  { id: 'neon', name: 'Neon Pulse', icon: '⚡', desc: 'Electric glow & pulse', css: 'anim-neon', filter: 'saturate(1.5) contrast(1.15)' },
  { id: 'anime', name: 'Anime Bounce', icon: '🌸', desc: 'Squashy overshoot cartoon', css: 'anim-anime', filter: 'saturate(1.35) brightness(1.06)' },
  { id: 'cinematic', name: 'Cinematic Zoom', icon: '🎥', desc: 'Slow Ken-Burns push-in', css: 'anim-cinematic', filter: 'contrast(1.12) saturate(1.1)' },
  { id: 'glitch', name: 'Glitch Cut', icon: '📼', desc: 'RGB glitch bursts', css: 'anim-glitch', filter: 'contrast(1.2) saturate(1.6)' },
  { id: 'vapor', name: 'Vaporwave', icon: '🌴', desc: 'Retro pink-cyan haze', css: 'anim-vapor', filter: 'hue-rotate(18deg) saturate(1.7) brightness(1.05)' },
  { id: 'clay', name: 'Claymation', icon: '🧸', desc: 'Stop-motion stepped motion', css: 'anim-clay', filter: 'saturate(1.25)' },
  { id: 'vhs', name: 'Retro VHS', icon: '📺', desc: 'Tape wobble & tracking', css: 'anim-vhs', filter: 'sepia(.35) contrast(1.1) saturate(.85)' },
  { id: 'comic', name: 'Comic Pop', icon: '💥', desc: 'Halftone pop energy', css: 'anim-comic', filter: 'contrast(1.3) saturate(1.8)' },
  { id: 'dream', name: 'Dreamy Fade', icon: '☁️', desc: 'Soft floating dream', css: 'anim-dream', filter: 'brightness(1.12) saturate(1.1) blur(.2px)' },
  { id: 'cyber', name: 'Cyber Slide', icon: '🤖', desc: 'Sharp sliding panels', css: 'anim-cyber', filter: 'contrast(1.18) hue-rotate(-12deg) saturate(1.45)' },
  { id: 'pixel', name: 'Pixel Jump', icon: '👾', desc: '8-bit stepped hops', css: 'anim-pixel', filter: 'contrast(1.25) saturate(1.5)' },
  { id: 'watercolor', name: 'Watercolor', icon: '🎨', desc: 'Painted soft edges', css: 'anim-watercolor', filter: 'saturate(1.2) brightness(1.08) contrast(.92)' },
  { id: 'noir', name: 'Film Noir', icon: '🕶️', desc: 'High-contrast monochrome', css: 'anim-cinematic', filter: 'grayscale(1) contrast(1.35)' },
];

export const FILTER_PRESETS = [
  { id: 'original', name: 'Original', adj: { brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, sepia: 0, gray: 0 } },
  { id: 'vivid', name: 'Vivid Pop', adj: { brightness: 104, contrast: 118, saturate: 165, hue: 0, blur: 0, sepia: 0, gray: 0 } },
  { id: 'sunset', name: 'Golden Sunset', adj: { brightness: 106, contrast: 110, saturate: 140, hue: -12, blur: 0, sepia: 38, gray: 0 } },
  { id: 'noir', name: 'Noir', adj: { brightness: 102, contrast: 138, saturate: 100, hue: 0, blur: 0, sepia: 0, gray: 100 } },
  { id: 'arctic', name: 'Arctic', adj: { brightness: 112, contrast: 104, saturate: 78, hue: 18, blur: 0, sepia: 0, gray: 0 } },
  { id: 'vintage', name: 'Vintage Film', adj: { brightness: 100, contrast: 104, saturate: 86, hue: 0, blur: 0, sepia: 55, gray: 0 } },
  { id: 'cyber', name: 'Cyberpunk', adj: { brightness: 104, contrast: 122, saturate: 160, hue: 24, blur: 0, sepia: 0, gray: 0 } },
  { id: 'pastel', name: 'Pastel Dream', adj: { brightness: 114, contrast: 92, saturate: 112, hue: 0, blur: 0, sepia: 8, gray: 0 } },
  { id: 'mono', name: 'Mono', adj: { brightness: 100, contrast: 112, saturate: 0, hue: 0, blur: 0, sepia: 0, gray: 0 } },
];

const has = (t, words) => words.some(w => t.includes(w));

export function directScene(prompt) {
  const t = (prompt || '').toLowerCase();
  const character = {};
  let bg = 'sunset', styleId = 'neon', filterId = 'vivid', pose = 'wave';
  const palette = ['#7c3aed', '#22d3ee', '#facc15'];
  let title = 'LIVE NOW';

  if (has(t, ['robot', 'android', 'cyborg', 'ai ', 'mech'])) { character.species = 'robot'; character.accessory = 'antenna'; character.eyeColor = '#22d3ee'; character.expression = 'cool'; }
  if (has(t, ['fox', 'animal', 'creature', 'monster'])) character.species = 'fox';
  if (has(t, ['alien', 'space', 'astronaut', 'planet'])) { character.species = 'alien'; character.outfit = 'spacesuit'; bg = 'grape'; styleId = 'cyber'; }
  if (has(t, ['kid', 'cute', 'chibi', 'baby', 'kawaii'])) { character.species = 'chibi'; character.expression = 'love'; pose = 'jump'; }
  if (has(t, ['cat ears', 'neko'])) character.species = 'creature';
  if (has(t, ['dj', 'music', 'singer', 'rapper', 'concert'])) { character.prop = 'mic'; character.accessory = 'headphones'; pose = 'dance'; bg = 'neon'; styleId = 'neon'; }
  if (has(t, ['gamer', 'game', 'esport', 'streamer'])) { character.prop = 'gamepad'; pose = 'hero'; bg = 'neon'; styleId = 'glitch'; }
  if (has(t, ['skater', 'skateboard'])) { character.prop = 'skateboard'; pose = 'run'; }
  if (has(t, ['camera', 'photographer', 'vlog'])) character.prop = 'camera';
  if (has(t, ['princess', 'queen', 'king', 'royal', 'crown'])) character.accessory = 'crown';
  if (has(t, ['glasses', 'nerd', 'scientist'])) character.accessory = 'glasses';
  if (has(t, ['sunglasses', 'cool', 'mafia', 'detective'])) { character.accessory = 'sunglasses'; character.expression = 'cool'; }
  if (has(t, ['knight', 'warrior', 'sword', 'hero', 'superhero'])) { character.prop = 'sword'; character.outfit = 'armor'; pose = 'hero'; styleId = 'comic'; }
  if (has(t, ['dance', 'dancing', 'party', 'fun'])) pose = 'dance';
  if (has(t, ['run', 'running', 'race', 'chase'])) pose = 'run';
  if (has(t, ['sleep', 'night', 'dream', 'tired'])) { pose = 'sleep'; character.expression = 'sleepy'; bg = 'grape'; styleId = 'dream'; }
  if (has(t, ['talk', 'speak', 'podcast', 'chat', 'interview'])) pose = 'talk';
  if (has(t, ['spin', 'rotate', 'showcase'])) pose = 'spin';
  if (has(t, ['jump', 'excited', 'celebrat'])) pose = 'jump';
  if (has(t, ['wave', 'hello', 'intro', 'welcome'])) pose = 'wave';
  if (has(t, ['happy', 'joy', 'smile'])) character.expression = 'happy';
  if (has(t, ['surprise', 'shocked', 'wow'])) character.expression = 'surprised';
  if (has(t, ['angry', 'mad', 'vs', 'versus', 'battle'])) { character.expression = 'angry'; styleId = 'glitch'; filterId = 'cyber'; }
  if (has(t, ['love', 'romantic', 'valentine'])) { character.expression = 'love'; bg = 'candy'; styleId = 'dream'; filterId = 'pastel'; }
  if (has(t, ['neon', 'cyberpunk', 'future', 'tokyo', 'night city'])) { bg = 'neon'; styleId = 'neon'; filterId = 'cyber'; palette.push('#ec4899'); }
  if (has(t, ['sunset', 'beach', 'summer', 'golden'])) { bg = 'sunset'; filterId = 'sunset'; styleId = 'cinematic'; }
  if (has(t, ['forest', 'jungle', 'nature', 'garden'])) { bg = 'forest'; filterId = 'vivid'; }
  if (has(t, ['ocean', 'sea', 'sky', 'day', 'blue'])) bg = 'sky';
  if (has(t, ['lava', 'fire', 'dragon', 'hot'])) { bg = 'lava'; filterId = 'sunset'; styleId = 'comic'; }
  if (has(t, ['vintage', 'retro', 'old film', '90s'])) { styleId = 'vhs'; filterId = 'vintage'; }
  if (has(t, ['vaporwave', 'aesthetic', 'tumblr'])) { styleId = 'vapor'; bg = 'candy'; }
  if (has(t, ['noir', 'black and white', 'detective', 'mystery'])) { styleId = 'noir'; filterId = 'noir'; bg = 'mono'; }
  if (has(t, ['pixel', '8-bit', 'arcade'])) { styleId = 'pixel'; }
  if (has(t, ['clay', 'stop motion'])) styleId = 'clay';
  if (has(t, ['cinematic', 'movie', 'film', 'trailer'])) { styleId = 'cinematic'; filterId = 'sunset'; }

  const quoted = prompt.match(/["“]([^"”]{2,60})["”]/);
  if (quoted) title = quoted[1].toUpperCase();
  else if (has(t, ['sale', 'discount', 'offer', 'shop', 'buy'])) title = 'BIG SALE 🔥';
  else if (has(t, ['live', 'stream', 'now'])) title = 'LIVE NOW ●';
  else if (has(t, ['new', 'launch', 'drop'])) title = 'NEW DROP ✦';
  else if (has(t, ['hello', 'welcome', 'hey'])) title = 'WELCOME! 👋';

  const subject = prompt.trim().replace(/\s+/g, ' ').slice(0, 90) || 'your live show';
  const script = [
    `OPENING (0–3s): “Welcome back to LIVELY!” — ${character.species ? `your ${character.species} host strikes a ${pose} pose` : 'host waves to camera'} over a ${bg} backdrop.`,
    `HOOK (3–8s): “Today we're diving into: ${subject}.” Punch-in zoom, title card drops with a ${styleId} motion style.`,
    `SHOWCASE (8–20s): Walk through the hero moment. Cut on the beat, keep the ${filterId} grade consistent, captions burned in for silent viewers.`,
    `PAYOFF (20–28s): Reaction beat — expression switch, prop moment, audience call-to-action on screen.`,
    `OUTRO (28–30s): “Follow for part two!” End card + logo sting. Export in WebM/MP4-ready recording or grab a PNG thumbnail.`
  ];
  const captions = [
    title,
    'Wait for it… 👀',
    'This changed everything ✨',
    'POV: you found LIVELY',
    'Part 2? Drop a 🔥',
    'Made live in LIVELY Studio'
  ];
  const hashtags = ['#LIVELY', '#LiveEdit', '#AIStudio', '#Shorts', '#CreatorTools'];
  if (has(t, ['dance', 'music', 'dj'])) hashtags.push('#DanceVideo', '#Edm');
  if (has(t, ['game', 'gamer'])) hashtags.push('#Gaming', '#VTuber');
  if (has(t, ['sale', 'shop'])) hashtags.push('#ShopNow', '#Deals');
  if (has(t, ['food', 'cook', 'recipe'])) hashtags.push('#Foodie', '#Recipe');

  return {
    character: { pose, bg, ...character },
    bg, styleId, filterId, pose, title, palette,
    script, captions, hashtags,
    shotList: ['Establishing wide — set the scene', 'Medium hero shot — character moment', 'Close-up punch-in — reaction', 'Product / detail insert', 'End card — CTA + logo']
  };
}

export function suggestName(prompt) {
  const t = (prompt || '').toLowerCase();
  if (has(t, ['robot'])) return 'Pixel';
  if (has(t, ['fox'])) return 'Finn';
  if (has(t, ['alien', 'space'])) return 'Zara';
  if (has(t, ['dj', 'music'])) return 'Nova';
  return 'Nova';
}
