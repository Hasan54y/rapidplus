// Draws a logo for every extension: a soft-lit rounded square in its own colours with the white mark on it.
//   node tools/ext-logos.js        redraws assets/ext/<page name>.svg for every extension page
// tools/ext.js calls logoSvg() for extensions it publishes, so a new extension gets its logo with its page.
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// [light, deep] colours per extension page name. Anything new is made from its own colour.
const PALETTE = {
  'ad-blocker': ['#ff6b6b', '#c4162a'], 'auto-scroll': ['#2dd4bf', '#0f766e'], 'back-to-top': ['#ff9a6a', '#e0431f'],
  'clean-links': ['#22d3ee', '#0e7490'], 'cookie-banner-hider': ['#e6b17a', '#9a5b2c'], 'dark-pages': ['#8b7bff', '#3b2fa8'],
  grayscale: ['#9a9aa4', '#3a3a42'], images: ['#ff7eb6', '#c2185b'], 'internet-speed': ['#ffb454', '#e8590c'],
  'larger-text': ['#ffd23f', '#d98a00'], 'night-light': ['#ffc15a', '#f07a1a'], 'no-images': ['#b89a8a', '#5a3d33'],
  'picture-in-picture': ['#ff8fa3', '#d6336c'], 'read-aloud': ['#ffa94d', '#d9480f'], 'reader-view': ['#7dd3a8', '#15803d'],
  'save-as-pdf': ['#ff5a5a', '#a50f1f'], 'stop-autoplay': ['#f43f5e', '#9f1239'], timer: ['#ff7a45', '#c2410c'],
  translate: ['#60a5fa', '#1d4ed8'], 'unlock-copying': ['#a3e635', '#4d7c0f'], 'video-and-audio': ['#d36bd6', '#7e22ce'],
  'video-speed': ['#ff8a5c', '#d6336c'], 'word-count': ['#c084fc', '#6d28d9']
};

const mix = (hex, to, t) => {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(to);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
// Colours for an extension that has no entry above: lighter and darker versions of its own colour.
const fromColour = c => [mix(c, '#ffffff', 0.25), mix(c, '#000000', 0.38)];
const coloursFor = (slug, own) => PALETTE[slug] || fromColour(own || '#e4472f');

// `inner` is what sits inside the mark's <svg viewBox="0 0 24 24">. Plain: a solid colour and the white mark.
function logoSvg(inner, c1, c2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">` +
    `<rect width="256" height="256" rx="58" fill="${c2}"/>` +
    `<g fill="#fff" transform="translate(128 128) scale(6.4) translate(-12 -12)">${inner}</g></svg>\n`;
}

module.exports = { PALETTE, coloursFor, logoSvg };

// ---------------------------------------------------------------- one logo per extension
// Flat and plain on purpose: one or two solid colours and a simple shape, each built its own way,
// like logos from different small studios. No gradients, glows or shadows.
const S = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">${body}</svg>\n`;
const R = fill => `<rect width="256" height="256" rx="58" fill="${fill}"/>`;
const st = (c, w) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

const LOGOS = {
  // a framed ad with a bar through it
  'ad-blocker': () => S(R('#d92d20') + `<rect x="58" y="62" width="140" height="132" rx="26" ${st('#fff', 18)}/><path d="M72 196 184 60" stroke="#d92d20" stroke-width="34" stroke-linecap="round"/><path d="M72 196 184 60" stroke="#fff" stroke-width="18" stroke-linecap="round"/>`),
  // a white disc with a chevron
  'auto-scroll': () => S(R('#0e7c74') + `<circle cx="128" cy="128" r="84" fill="#fff"/><path d="M92 108 128 144 164 108" ${st('#0e7c74', 22)}/><circle cx="128" cy="76" r="9" fill="#0e7c74"/>`),
  // black, a white arrow under a yellow bar
  'back-to-top': () => S(R('#17181c') + `<rect x="68" y="56" width="120" height="20" rx="10" fill="#ffd60a"/><path d="M128 206V112M84 150l44-44 44 44" ${st('#fff', 22)}/>`),
  // cream, two links in ink with one orange link
  'clean-links': () => S(R('#f3efe6') + `<g transform="rotate(-35 128 128)"><rect x="36" y="100" width="112" height="56" rx="28" ${st('#1f2937', 18)}/><rect x="108" y="100" width="112" height="56" rx="28" ${st('#f97316', 18)}/></g>`),
  // tan with a bitten cookie
  'cookie-banner-hider': () => S(`<defs><mask id="m"><rect width="256" height="256" fill="#fff"/><circle cx="196" cy="62" r="40" fill="#000"/></mask></defs>` + R('#ebcf9f') + `<circle cx="128" cy="132" r="84" fill="#7a4a21" mask="url(#m)"/>` + [[98, 112, 11], [150, 104, 9], [122, 150, 12], [168, 150, 10], [90, 160, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ebcf9f"/>`).join('')),
  // indigo with a plain crescent
  'dark-pages': () => S(R('#1e1b4b') + `<circle cx="120" cy="128" r="72" fill="#fff"/><circle cx="154" cy="106" r="62" fill="#1e1b4b"/>`),
  // black and white halves with the circle swapped
  grayscale: () => S(`<defs><clipPath id="c"><rect width="256" height="256" rx="58"/></clipPath></defs><g clip-path="url(#c)"><rect width="128" height="256" fill="#111"/><rect x="128" width="128" height="256" fill="#fff"/><path d="M128 64a64 64 0 0 1 0 128z" fill="#111"/><path d="M128 64a64 64 0 0 0 0 128z" fill="#fff"/></g>`),
  // blue, a white mountain and a yellow sun
  images: () => S(R('#1d4ed8') + `<circle cx="178" cy="90" r="22" fill="#facc15"/><path d="M40 200 108 100 156 170 178 140 216 200z" fill="#fff"/>`),
  // dark, a white arc and a green needle
  'internet-speed': () => S(R('#111827') + `<path d="M50 176a78 78 0 0 1 156 0" ${st('#fff', 24)}/><path d="M128 176 168 118" ${st('#22c55e', 12)}/><circle cx="128" cy="176" r="16" fill="#22c55e"/>`),
  // yellow, a big and a small letter A in black
  'larger-text': () => S(R('#fde047') + `<path fill-rule="evenodd" d="M82 52h34l56 150h-34l-9-26H68l-9 26H26zm17 44-18 48h36z" fill="#111" transform="translate(22 0)"/><path fill-rule="evenodd" d="M186 134h22l34 68h-24l-5-11h-32l-5 11h-24zm11 24-9 20h18z" fill="#111" transform="translate(-10 6)"/>`),
  // dark slate, a yellow disc and one ring
  'night-light': () => S(R('#1f2937') + `<circle cx="128" cy="128" r="44" fill="#fbbf24"/><circle cx="128" cy="128" r="76" ${st('#fbbf24', 10)}/>`),
  // light grey frame with a red bar
  'no-images': () => S(R('#f4f4f5') + `<rect x="54" y="68" width="148" height="120" rx="20" ${st('#111', 14)}/><path d="M60 176 108 130l32 30 24-20 38 36" ${st('#111', 14)}/><path d="M62 208 196 52" stroke="#f4f4f5" stroke-width="32" stroke-linecap="round"/><path d="M62 208 196 52" stroke="#ef4444" stroke-width="16" stroke-linecap="round"/>`),
  // dark navy, a window outline and a small sky blue window
  'picture-in-picture': () => S(R('#0f172a') + `<rect x="46" y="60" width="164" height="124" rx="22" ${st('#fff', 14)}/><rect x="120" y="116" width="74" height="54" rx="12" fill="#38bdf8"/>`),
  // violet, a speech bubble with three bars
  'read-aloud': () => S(R('#7c3aed') + `<path d="M62 56h132a22 22 0 0 1 22 22v76a22 22 0 0 1-22 22H120l-42 36v-36H62a22 22 0 0 1-22-22V78a22 22 0 0 1 22-22z" fill="#fff"/><path d="M92 126v-20M128 140V92M164 126v-20" ${st('#7c3aed', 14)}/>`),
  // green, an open book
  'reader-view': () => S(R('#14532d') + `<path d="M128 84C108 66 74 64 50 72v108c24-8 58-6 78 12z" fill="#f5f0e6"/><path d="M128 84c20-18 54-20 78-12v108c-24-8-58-6-78 12z" fill="#f5f0e6" opacity=".78"/>`),
  // red, a white page with PDF
  'save-as-pdf': () => S(R('#dc2626') + `<path d="M74 40h74l42 42v134H74z" fill="#fff"/><path d="M148 40v42h42z" fill="#fca5a5"/><g ${st('#dc2626', 9)}><path d="M92 174v-34h14a11 11 0 0 1 0 22H92"/><path d="M122 174v-34h6a17 17 0 0 1 0 34z"/><path d="M156 174v-34h20M156 158h14"/></g>`),
  // dark, a white triangle in a red prohibition ring
  'stop-autoplay': () => S(R('#111827') + `<path d="M108 92v72l58-36z" fill="#fff"/><circle cx="128" cy="128" r="80" ${st('#ef4444', 18)}/><path d="M72 72 184 184" ${st('#ef4444', 18)}/>`),
  // orange, a white ring and hand
  timer: () => S(R('#f97316') + `<circle cx="128" cy="140" r="70" ${st('#fff', 18)}/><path d="M128 140V98" ${st('#fff', 14)}/><path d="M108 44h40" ${st('#fff', 16)}/>`),
  // blue, two arrows swapping
  translate: () => S(R('#2563eb') + `<path d="M56 98h140M162 64l34 34-34 34M200 158H60M94 124l-34 34 34 34" ${st('#fff', 20)}/>`),
  // green, a white open padlock
  'unlock-copying': () => S(R('#16a34a') + `<rect x="64" y="118" width="128" height="92" rx="20" fill="#fff"/><path d="M92 118V88a36 36 0 0 1 66-20" ${st('#fff', 18)}/><circle cx="128" cy="160" r="13" fill="#16a34a"/>`),
  // magenta, a play triangle and equalizer bars
  'video-and-audio': () => S(R('#be185d') + `<path d="M52 76v104l78-52z" fill="#fff"/><path d="M158 168v-40M184 168V92M210 168v-30" ${st('#fff', 16)}/>`),
  // indigo, two chevrons
  'video-speed': () => S(R('#4f46e5') + `<path d="M52 74l66 54-66 54z" fill="#fff"/><path d="M126 74l66 54-66 54z" fill="#fff"/>`),
  // cyan, a hash sign
  'word-count': () => S(R('#0891b2') + `<path d="M104 56 90 200M168 56 154 200M60 108h140M52 148h140" ${st('#fff', 20)}/>`)
};

// A new extension without a hand-made logo gets this one: its own colours and its white mark.
function logoFor(slug, inner, c1, c2) { return LOGOS[slug] ? LOGOS[slug]() : logoSvg(inner, c1, c2); }
module.exports.logoFor = logoFor;
module.exports.LOGOS = LOGOS;

// The white mark of each extension is kept in tools/ext-marks.json (page name -> svg inner).
const MARKS = path.join(__dirname, 'ext-marks.json');
const loadMarks = () => (fs.existsSync(MARKS) ? JSON.parse(fs.readFileSync(MARKS, 'utf8')) : {});
const saveMarks = m => fs.writeFileSync(MARKS, JSON.stringify(m, null, 1) + '\n');
module.exports.loadMarks = loadMarks;
module.exports.saveMarks = saveMarks;

if (require.main === module) {
  const dir = path.join(root, 'extensions');
  const out = path.join(root, 'assets', 'ext');
  fs.mkdirSync(out, { recursive: true });
  const marks = loadMarks();
  let n = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'index.html')) {
    const slug = f.slice(0, -5);
    const html = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = html.match(/<div class="xhero"[^>]*><span class="xico"[^>]*><svg viewBox="0 0 24 24"[^>]*>([\s\S]*?)<\/svg>/);
    if (!marks[slug] && m) marks[slug] = m[1];
    if (!marks[slug]) { console.log('no mark for', slug); continue; }
    const [c1, c2] = coloursFor(slug);
    fs.writeFileSync(path.join(out, slug + '.svg'), logoFor(slug, marks[slug], c1, c2));
    n++;
  }
  saveMarks(marks);
  console.log(n + ' logos written to assets/ext/');
}
