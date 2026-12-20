// One glossy piece of the Rapid+ logo for the share pictures (og.js and thumbs/og-default.js).
const fs = require('fs'), path = require('path');
const D = fs.readFileSync(path.join(__dirname, '..', 'home.js'), 'utf8').match(/const D = '([^']+)'/)[1];
// one glossy piece of the logo: deep colour, a light on its upper side and a thin bright rim
module.exports = (id, [light, dark, deep], x, y, size, turn, blur = 0, opacity = 1) => `<svg viewBox="202.8 79.8 320.9 320.9" style="position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;transform:rotate(${turn}deg);overflow:visible;opacity:${opacity};filter:${blur ? `blur(${blur}px) ` : ''}drop-shadow(0 34px 46px rgba(0,0,0,.75)) drop-shadow(0 0 60px ${dark}55)">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".52" stop-color="${dark}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<radialGradient id="s${id}" cx=".34" cy=".24" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="r${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="${D}" fill="url(#g${id})"/><path d="${D}" fill="url(#s${id})"/><path d="${D}" fill="none" stroke="url(#r${id})" stroke-width="2"/></svg>`;
