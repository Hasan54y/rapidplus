// Brand logos for thumbnails: simple-icons plus a few official SVG files kept in ./logos.
const fs = require('fs'), path = require('path');
const LD = path.join(__dirname, 'logos');
const si = require('simple-icons');
const simple = (name, size = 40, fill) => { const i = si['si' + name[0].toUpperCase() + name.slice(1)] || (Object.entries(si).find(([k]) => k.toLowerCase() === 'si' + name) || [])[1]; if (!i) throw new Error('no icon ' + name); return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill || '#' + i.hex}"><path d="${i.path}"/></svg>`; };
const file = (fn, size = 40, w) => `<img src="data:image/svg+xml;base64,${fs.readFileSync(path.join(LD, fn)).toString('base64')}" style="height:${size}px;${w ? 'width:' + w + 'px;' : 'width:' + size + 'px;'}object-fit:contain" alt="">`;
const gemini = (size = 40) => { const i = Object.entries(si).find(([k]) => k.toLowerCase() === 'sigooglegemini')[1]; return `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><defs><linearGradient id="gg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72f2"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs><path fill="url(#gg)" d="${i.path}"/></svg>`; };
module.exports = {
  chrome: s => file('Google_Chrome_icon_February_2022.svg', s),
  firefox: s => file('Firefox_logo_2019.svg', s),
  edge: s => file('Microsoft_Edge_logo_2019.svg', s),
  vizio: (s, w) => file('Vizio_logo.svg', s, w || s * 71 / 17),
  gemini,
  s: simple
};
