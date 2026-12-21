// Rapid+ Blog thumbnails (1200x630). Each article has one line in cards.json:
//   "slug": { "a": "Your passport", "b": "may be out.", "note": "one plain line", "show": "X passport; L booking" }
// The story's real logo or photo is the subject, the Rapid+ logo's parts stay faint in the background,
// and every category has its own colours.
//
//   node tools/thumbs/card.js <slug> [<slug> ...]   write assets/blog/<slug>.jpg and print its alt text
//   node tools/thumbs/card.js --check <slug>        write tools/thumbs/out/<slug>.jpg for review only
//   node tools/thumbs/card.js --all                 every entry in cards.json
//   node tools/thumbs/card.js --all --part 1/3      a third of them (run several at once)
//
// "show" is a list separated by ";":
//   L a,b,c             real logos (files in ./logos, otherwise a simple-icons name)
//   T Company name      a name card, only when no real logo can be had
//   I package           a drawn object (see ICONS)
//   X passport          a passport
//   PH ios|Title|Small line|Button      a phone (ios only for Apple stories, otherwise android)
//   BIG $1|billion      a huge figure in the middle (use with L for the logos above it)
//   B 137|fixes         round number badge
//   S EXPOSED           a ribbon across the subject
//   F photo.jpg|Name|Who they are|Photo credit     a real, freely licensed photo from ./photos, never altered
// Needs the packages in tools/thumbs/package.json. On Windows set CHROME (a Chrome or Edge exe) and PUPPETEER_CORE.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), LOGOS = path.join(__dirname, 'logos'), PHOTOS = path.join(__dirname, 'photos');
const si = require('simple-icons');
const CARDS = require('./cards.json');
const D = fs.readFileSync(path.join(ROOT, 'home.js'), 'utf8').match(/const D = '([^']+)'/)[1];
const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const uri = f => `data:${MIME[path.extname(f).toLowerCase()]};base64,` + fs.readFileSync(f).toString('base64');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CATS = {
  'hacks-breaches': { bg: '#12040a', glow: '#b3122c', acc: '#ff5d6c', name: 'Hacks & Breaches' },
  'scams-safety': { bg: '#140d00', glow: '#a96a00', acc: '#ffc02e', name: 'Scams & Safety' },
  'privacy-vpn': { bg: '#02130d', glow: '#0b7a52', acc: '#4fe0a6', name: 'Privacy & VPN' },
  ai: { bg: '#0f0620', glow: '#7a27c9', acc: '#d98cff', name: 'AI' },
  'phones-gadgets': { bg: '#17040f', glow: '#a81d5b', acc: '#ff86ad', name: 'Phones & Gadgets' },
  'how-to': { bg: '#03101f', glow: '#0f62b3', acc: '#63c2ff', name: 'How-To' },
  'tech-news': { bg: '#160802', glow: '#b4430c', acc: '#ff8a4c', name: 'Tech News' }
};

const ICONS = {
  package: '<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10M8 5l8 4"/>', gift: '<rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M3 7h18v3H3zM12 7v13M12 7c-2-5-7-3-4 0M12 7c2-5 7-3 4 0"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', call: '<path d="M5 4h4l2 5-3 2c1.500 3 3 4.500 6 6l2-3 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 6a2 2 0 0 1 2-2z"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.500a10 10 0 0 1 14 0M8.500 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.500" r=".8"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>', card: '<rect x="3" y="6" width="18" height="12.500" rx="2.5"/><path d="M3 10h18M6 15h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.500 7l8.500 6 8.500-6"/>', message: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  key: '<circle cx="8" cy="15" r="4.5"/><path d="M11.500 11.500L20 3M16 7l3 3M14 9l2 2"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18"/>',
  warn: '<path d="M12 3.500L2.500 20h19z"/><path d="M12 10v5M12 17.500v.3"/>', bug: '<rect x="7" y="7" width="10" height="13" rx="5"/><path d="M12 8v12M3 11h4M17 11h4M3 18h4M17 18h4M9 3.500l1.500 3M15 3.500l-1.500 3"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  cloud: '<path d="M7 18a4.500 4.500 0 0 1-.500-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 17.500 18z"/>', bank: '<path d="M3 9l9-5.500L21 9zM5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 20.500h18"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.500-2.500 5.500-2.500 6 0M14 10h4M14 14h4"/>', satellite: '<path d="M9 9l6 6M4 8l4-4 4 4-4 4zM12 16l4-4 4 4-4 4zM4 20a6 6 0 0 1 6-6"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>', game: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M7.500 11v4M5.500 13h4M15.500 12v.3M18 14v.3"/>',
  users: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.500-4 3-6 6.500-6s6 2 6.500 6M16 5.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.800 3.300 2.600 3.500 5.500"/>', home: '<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5"/>',
  cart: '<path d="M3 4h2.500l2 11h10.500l2.500-8H6.500"/><circle cx="9" cy="19" r="1.500"/><circle cx="17" cy="19" r="1.500"/>', car: '<path d="M4 16l1.500-6a2 2 0 0 1 2-1.500h9a2 2 0 0 1 2 1.500L20 16v3h-3v-2H7v2H4zM7 13.500h.3M17 13.500h.3"/>',
  power: '<path d="M12 3v9M7 6a8 8 0 1 0 10 0"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>', dollar: '<path d="M12 3v18M16.500 7C15 5 7.500 5 7.500 9s9 2.500 9 6.500-7.500 4-9.500 1.500"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3.500"/><circle cx="9" cy="13.500" r="1.300"/><circle cx="15" cy="13.500" r="1.300"/><path d="M12 3v5M2 13v3M22 13v3"/>', code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>', cookie: '<path d="M12 3a9 9 0 1 0 9 9 3.500 3.500 0 0 1-4.500-4.500A3.500 3.500 0 0 1 12 3z"/><path d="M8.500 9.500v.3M9 15v.3M14.500 14v.3"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.500"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 6 2.500 7 2.500 7h-17S6 16 6 10M10 20.500h4"/>'
};

// Real logos. Files first (official artwork), then simple-icons in the brand's own colour.
const FILES = { chrome: 'Google_Chrome_icon_February_2022.svg', firefox: 'Firefox_logo_2019.svg', edge: 'Microsoft_Edge_logo_2019.svg', amazon: 'Amazon_logo.svg', vizio: 'Vizio_logo.svg' };
const NAMES = { '1password': '1Password', appstore: 'App Store', chatgpt: 'ChatGPT', openai: 'ChatGPT', google: 'Google', googlechrome: 'Chrome', chrome: 'Chrome', gemini: 'Gemini', googlegemini: 'Gemini', booking: 'Booking.com', whatsapp: 'WhatsApp', paypal: 'PayPal', ublockorigin: 'uBlock Origin', haveibeenpwned: 'Have I Been Pwned', doordash: 'DoorDash', torbrowser: 'Tor Browser', usps: 'USPS', ups: 'UPS', dhl: 'DHL', fedex: 'FedEx', sap: 'SAP', cnn: 'CNN', lg: 'LG', vmware: 'VMware', x: 'X', icloud: 'iCloud', cashapp: 'Cash App', transunion: 'TransUnion', tsmc: 'TSMC', linkedin: 'LinkedIn', pcloud: 'pCloud', crowdstrike: 'CrowdStrike', nestle: 'Nestlé', metlife: 'MetLife', libertymutual: 'Liberty Mutual', collegeboard: 'College Board', flightcentre: 'Flight Centre', tfl: 'Transport for London', barnesnoble: 'Barnes & Noble', usda: 'USDA', googledrive: 'Google Drive', googlephotos: 'Google Photos', googlemaps: 'Google Maps', googleplay: 'Google Play', applearcade: 'Apple Arcade', unitedairlines: 'United', ebay: 'eBay', aliexpress: 'AliExpress', fifa: 'FIFA', googleauthenticator: 'Google Authenticator', googlemessages: 'Google Messages', googletranslate: 'Google Translate', huggingface: 'Hugging Face', letsencrypt: "Let's Encrypt", microsoftoutlook: 'Outlook', openjdk: 'OpenJDK', raspberrypi: 'Raspberry Pi', spacex: 'SpaceX', wireguard: 'WireGuard', airtag: 'AirTag', github: 'GitHub', tiktok: 'TikTok', youtube: 'YouTube', adblockplus: 'Adblock Plus', nordvpn: 'NordVPN', protonvpn: 'Proton VPN', nextdns: 'NextDNS', duckduckgo: 'DuckDuckGo', android: 'Android', apple: 'Apple' };
const nice = n => NAMES[n] || n.charAt(0).toUpperCase() + n.slice(1);
const squares = (cols) => `<svg xmlns="http://www.w3.org/2000/svg" width="230" height="230" viewBox="0 0 23 23"><rect width="11" height="11" fill="${cols[0]}"/><rect x="12" width="11" height="11" fill="${cols[1]}"/><rect y="12" width="11" height="11" fill="${cols[2]}"/><rect x="12" y="12" width="11" height="11" fill="${cols[3]}"/></svg>`;
const svgUri = s => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
const OWN = { arc: '#3139fb' };
function ink(name, hex) {
  if (OWN[name]) return OWN[name];
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  return .2126 * r + .7152 * g + .0722 * b > .82 ? '#111111' : '#' + hex;
}
function logoUri(name) {
  if (name === 'chatgpt') name = 'openai';
  if (name === 'gemini') name = 'googlegemini';
  if (FILES[name]) return uri(path.join(LOGOS, FILES[name]));
  for (const ext of ['.svg', '.png']) if (fs.existsSync(path.join(LOGOS, name + ext))) return uri(path.join(LOGOS, name + ext));
  if (name === 'microsoft') return svgUri(squares(['#f25022', '#7fba00', '#00a4ef', '#ffb900']));
  if (name === 'windows') return svgUri(squares(['#0078d4', '#0078d4', '#0078d4', '#0078d4']));
  const hit = Object.entries(si).find(([k]) => k.toLowerCase() === 'si' + name);
  if (!hit) throw new Error('no logo for "' + name + '": add logos/' + name + '.svg');
  const i = hit[1];
  if (name === 'googlegemini' || name === 'gemini') return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4285f4"/><stop offset=".55" stop-color="#9b72f2"/><stop offset="1" stop-color="#d96570"/></linearGradient></defs><path fill="url(#g)" d="${i.path}"/></svg>`);
  return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24" fill="${ink(name, i.hex)}"><path d="${i.path}"/></svg>`);
}
const icon = (name, size, col, w = 1.5) => {
  if (!ICONS[name]) throw new Error('no icon "' + name + '"');
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="display:block">${ICONS[name]}</svg>`;
};

const at = (css, html) => `<div style="position:absolute;${css}">${html}</div>`;
const part = (col, x, y, s, r, op, line = 0) => `<svg viewBox="202.8 79.8 320.9 320.9" style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;rotate:${r}deg;opacity:${op};overflow:visible"><path d="${D}" ${line ? `fill="none" stroke="${col}" stroke-width="${line}" vector-effect="non-scaling-stroke"` : `fill="${col}"`}/></svg>`;
// a thick tile holding a real logo; a wide logo (a wordmark) widens the tile, see fit() below
const tile = (cx, cy, s, r, name) => `<div class="tile" data-cx="${cx}" data-cy="${cy}" data-s="${s}" style="position:absolute;display:grid;place-items:center;background:#fff;rotate:${r}deg;box-shadow:0 ${s * .12}px ${s * .24}px -${s * .06}px rgba(0,0,0,.65),inset 0 -${Math.max(5, s * .03)}px 0 rgba(0,0,0,.14)"><img src="${logoUri(name)}" alt=""></div>`;

// The faint parts of the logo behind everything, arranged differently from card to card
function backdrop(c, seed, flip) {
  const x = v => flip ? 1200 - v : v;
  const v = seed % 4;
  if (v === 0) return part(c.acc, x(900) - 380, -130, 800, 24, .12, 3) + part(c.acc, x(900) - 300, 40, 600, 24, .09);
  if (v === 1) return part(c.acc, x(1050) - 300, -210, 620, 20, .12) + part(c.acc, x(150) - 280, 260, 560, 200, .11);
  if (v === 2) return [0, 1, 2].map(i => part(c.acc, x(900) - 350 + i * 8, -40 - i * 10, 700 + i * 60, -14 + i * 120, .12, 2)).join('');
  return [[980, 40, 90, 30], [1090, 180, 60, 110], [1020, 480, 120, 200], [560, 510, 74, 70], [520, 26, 56, 160], [1120, 350, 82, 260]].map(([px, py, s, r]) => part(c.acc, x(px) - s / 2, py, s, r, .2)).join('');
}

function parseShow(show) {
  const o = {};
  for (const seg of String(show || '').split(';').map(s => s.trim()).filter(Boolean)) {
    const sp = seg.indexOf(' '), k = seg.slice(0, sp), v = seg.slice(sp + 1).trim();
    if (k === 'L') o.logos = v.split(',').map(s => s.trim());
    else if (k === 'PH' || k === 'BIG' || k === 'B' || k === 'F') o[k] = v.split('|');
    else if (k === 'T' || k === 'I' || k === 'X' || k === 'S') o[k] = v;
    else throw new Error('unknown "show" part: ' + seg);
  }
  return o;
}

// The subject, drawn inside a box whose middle is (cx, 315)
function subject(o, c, cx, seed) {
  const tilt = [-6, 5, -4, 7][seed % 4], logos = o.logos || [];
  let h = '';
  const mainIsObject = o.F || o.PH || o.X || o.I || o.T;
  if (o.F) {
    const [file, name, who, credit] = o.F;
    h += at(`left:${cx - 192}px;top:52px;width:384px;height:526px;border-radius:30px;overflow:hidden;box-shadow:0 46px 80px -24px rgba(0,0,0,.85);border:2px solid rgba(255,255,255,.2)`,
      `<img src="${uri(path.join(PHOTOS, file))}" alt="" style="width:100%;height:100%;object-fit:cover;object-position:50% 12%">`
      + at('left:0;right:0;bottom:0;padding:44px 24px 20px;background:linear-gradient(transparent,rgba(0,0,0,.92) 55%)', `<div style="font:800 26px/1.15 Geist;letter-spacing:-.02em">${esc(name)}</div><div style="font:500 17px/1.3 Geist;color:${c.acc};margin-top:3px">${esc(who)}</div>`))
      + at(`left:${cx - 192}px;width:384px;top:596px;text-align:center;font:500 13px/1 Geist;color:rgba(255,255,255,.5)`, 'Photo: ' + esc(credit));
  } else if (o.PH) {
    const [os, title, sub, button] = o.PH, ios = os === 'ios';
    h += at(`left:${cx - 172}px;top:44px;width:344px;height:700px;border-radius:${ios ? 62 : 46}px;padding:12px;box-sizing:border-box;background:linear-gradient(150deg,#5b5d66,#17181c 40%,#3a3c44);rotate:${tilt + 2}deg;box-shadow:0 50px 90px -20px rgba(0,0,0,.85)`,
      `<div style="position:relative;width:100%;height:100%;border-radius:${ios ? 52 : 36}px;overflow:hidden;background:linear-gradient(170deg,${c.glow}66,#0b0b10 62%),#0b0b10">`
      + (ios ? at('left:50%;top:16px;width:104px;height:30px;margin-left:-52px;border-radius:20px;background:#000', '') : at('left:50%;top:18px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#000', ''))
      + at('left:0;right:0;top:88px;display:grid;justify-items:center', logos.length ? `<div style="width:128px;height:128px;border-radius:30px;background:#fff;display:grid;place-items:center"><img src="${logoUri(logos[0])}" alt="" style="max-width:88px;max-height:88px;min-width:72px"></div>` : icon(o.I || 'phone', 120, '#fff'))
      + at('left:14px;right:14px;top:244px;text-align:center', `<div style="font:800 ${title.length > 11 ? 34 : 46}px/1.05 Geist;letter-spacing:-.04em">${esc(title)}</div><div style="font:500 19px/1.35 Geist;color:#d2d2da;margin-top:10px">${esc(sub || '')}</div>`)
      + (button ? at('left:30px;right:30px;top:372px;height:62px;border-radius:40px;background:#fff;color:#111;display:grid;place-items:center;font:700 21px/1 Geist', esc(button)) : '') + '</div>');
    logos.slice(1, 3).forEach((n, i) => { h += tile(cx + (i ? 190 : -200), i ? 250 : 420, 124, i ? 9 : -10, n); });
  } else if (o.X) {
    h += at(`left:${cx - 155}px;top:74px;width:310px;height:432px;border-radius:14px 30px 30px 14px;rotate:${Math.abs(tilt) + 2}deg;background:linear-gradient(150deg,#1d2f63,#0c1636);box-shadow:-10px 0 0 #081027,0 50px 80px -20px rgba(0,0,0,.8);border:1px solid rgba(255,255,255,.14)`,
      at('left:0;right:0;top:54px;text-align:center;font:700 30px/1 Geist;letter-spacing:.24em;color:#d9b869', 'PASSPORT') + at('left:85px;top:126px', icon('globe', 140, '#d9b869', .8)));
    if (logos[0]) h += tile(cx - 70, 506, 150, -6, logos[0]);
  } else if (o.I || o.T) {
    const s = 330;
    h += at(`left:${cx - s / 2}px;top:${300 - s / 2}px;width:${s}px;height:${s}px;border-radius:${s * .24}px;rotate:${tilt}deg;display:grid;place-items:center;background:linear-gradient(150deg,${c.acc},${c.glow} 62%,#1a0d12 130%);box-shadow:0 40px 70px -20px rgba(0,0,0,.75),inset 0 -9px 0 rgba(0,0,0,.2),inset 0 2px 0 rgba(255,255,255,.3)`,
      icon(o.I || 'shield', s * .62, '#fff', 1.35));
    if (o.T) h += at(`left:${cx - 250}px;width:500px;top:${o.S ? 92 : 446}px;display:flex;justify-content:center`, `<div style="padding:20px 30px;border-radius:24px;background:#fff;color:#14151a;rotate:${-tilt / 2}deg;font:900 ${o.T.length > 14 ? 34 : 46}px/1 Geist;letter-spacing:-.035em;white-space:nowrap;box-shadow:0 30px 50px -16px rgba(0,0,0,.75)">${esc(o.T)}</div>`);
    else logos.slice(0, 3).forEach((n, i) => { h += tile(cx + (o.S ? [-166, 170, -10] : [-160, 164, 150])[i], (o.S ? [158, 150, 92] : [446, 452, 144])[i], logos.length > 1 ? 132 : 164, [-9, 8, 10][i], n); });
  }
  if (!mainIsObject) {
    if (logos.length === 1) h += tile(cx, 305, 330, tilt, logos[0]);
    else if (logos.length === 2) h += o.S ? tile(cx - 108, 196, 230, -7, logos[0]) + tile(cx + 118, 302, 206, 8, logos[1]) : tile(cx - 96, 236, 250, -7, logos[0]) + tile(cx + 108, 400, 224, 8, logos[1]);
    else if (logos.length >= 3) h += tile(cx - 138, 182, 190, -9, logos[0]) + tile(cx + 108, 298, 190, 6, logos[1]) + tile(cx - 74, 440, 178, -4, logos[2]);
  }
  if (o.S) h += at(`left:${cx - 210}px;width:420px;top:${o.X ? 382 : 440}px;padding:17px 0;text-align:center;rotate:${-Math.abs(tilt) - 1}deg;background:#e8233c;font:900 ${o.S.length > 14 ? 26 : 32}px/1 Geist;letter-spacing:.05em;color:#fff;box-shadow:0 16px 34px rgba(0,0,0,.55);z-index:3`, esc(o.S));
  if (o.B) h += at(`left:${cx + 112}px;top:${o.F ? 40 : o.T ? 90 : 400}px;width:148px;height:148px;border-radius:50%;background:#fff;color:#111;display:grid;place-content:center;text-align:center;box-shadow:0 26px 50px -12px rgba(0,0,0,.7);z-index:4`, `<div style="font:900 ${o.B[0].length > 3 ? 40 : 56}px/1 Geist;letter-spacing:-.05em">${esc(o.B[0])}</div><div style="font:700 17px/1.2 Geist;padding:0 8px">${esc(o.B[1] || '')}</div>`);
  return h;
}

// the blog's own logo, drawn as it is in the site's header (blog.css .blg)
const BLOG_LOGO = `<span style="display:inline-flex;flex-direction:column;line-height:1;font-family:Geist,Arial,sans-serif;font-size:50px;padding-bottom:.1em;color:#fff"><span style="display:flex;justify-content:space-between;padding:0 .14em;margin-bottom:.08em;font-size:.3em;font-weight:800"><i style="font-style:normal">R</i><i style="font-style:normal">A</i><i style="font-style:normal">P</i><i style="font-style:normal">I</i><i style="font-style:normal">D</i><b style="color:#ff5a52;font-weight:800">+</b></span><span style="font-weight:900;letter-spacing:-.05em;padding-right:.05em">Bl<img src="${uri(path.join(ROOT, 'assets', 'logo.png'))}" alt="" style="display:inline-block;width:.811em;height:.811em;margin:0 .03em;vertical-align:-.134em">g</span></span>`;

function cardHtml(slug, card) {
  const c = CATS[card.cat];
  if (!c) throw new Error(slug + ': unknown category ' + card.cat);
  const o = parseShow(card.show);
  const seed = [...slug].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const flip = card.flip === undefined ? (seed >>> 5) % 2 === 1 : !!card.flip;
  const pill = `<span style="display:inline-block;padding:11px 18px;border-radius:40px;border:1.5px solid ${c.acc}66;background:${c.acc}14;font:700 17px/1 Geist;letter-spacing:.2em;text-transform:uppercase;color:${c.acc};white-space:nowrap">${esc(c.name)}</span>`;
  let body = backdrop(c, seed >>> 9, flip);
  if (o.BIG) {
    const logos = o.logos || [];
    logos.slice(0, 3).forEach((n, i) => { body += tile(600 + (i - (Math.min(logos.length, 3) - 1) / 2) * 172, 112, 136, [-7, 7, -5][i], n); });
    body += at('left:0;right:0;top:198px;text-align:center', `<div class="big" style="display:inline-block;font:900 190px/1.02 Geist;letter-spacing:-.065em;white-space:nowrap;text-shadow:0 14px 60px rgba(0,0,0,.6)">${esc(o.BIG[0])}${o.BIG[1] ? ` <span style="color:${c.acc}">${esc(o.BIG[1])}</span>` : ''}</div>`)
      + at('left:90px;right:90px;top:412px;text-align:center', `<div class="head" data-max="54" data-width="1020" style="display:inline-block;font:800 54px/1.1 Geist;letter-spacing:-.04em;white-space:nowrap">${esc(card.a)} <span style="color:${c.acc}">${esc(card.b)}</span></div><div style="font:500 26px/1.4 Geist;color:rgba(255,255,255,.66);margin-top:10px">${esc(card.note)}</div>`)
      + at('left:56px;top:46px', pill) + at('right:56px;bottom:28px', BLOG_LOGO);
  } else {
    const left = flip ? 584 : 64;
    body += subject(o, c, flip ? 300 : 910, seed)
      + at(`left:${left}px;top:56px`, pill)
      + at(`left:${left - 4}px;top:128px;width:576px;height:356px;display:flex;flex-direction:column;justify-content:center`,
        `<div style="padding-left:4px"><div class="head" data-max="94" data-width="548" style="display:inline-block;font:800 94px/1.02 Geist;letter-spacing:-.047em;white-space:nowrap;text-shadow:0 6px 40px rgba(0,0,0,.6)">${esc(card.a)}<br><span style="color:${c.acc}">${esc(card.b)}</span></div><div style="font:500 28px/1.38 Geist;color:rgba(255,255,255,.76);margin-top:24px;max-width:520px">${esc(card.note)}</div></div>`)
      + at(`left:${left}px;bottom:30px`, BLOG_LOGO);
  }
  return `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500;700;800;900&display=swap"><style>html,body{margin:0;background:#000;color:#fff}#c{position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 620px at ${flip ? 18 : 82}% 40%,${c.glow}88,transparent 68%),radial-gradient(700px 500px at ${flip ? 100 : 0}% 110%,${c.glow}44,transparent 70%),${c.bg}}</style><div id="c">${body}</div>`;
}

// runs in the page: size the logo tiles to their artwork, and shrink long headlines to fit
function fit() {
  for (const t of document.querySelectorAll('.tile')) {
    const i = t.querySelector('img'), s = +t.dataset.s, ratio = i.naturalWidth && i.naturalHeight ? i.naturalWidth / i.naturalHeight : 1;
    let w = s, h = s;
    if (ratio > 1.9) { w = Math.min(s * 1.42, 440); h = Math.max(s * .56, Math.min(s, w * .8 / ratio + s * .24)); i.style.width = w * .8 + 'px'; i.style.height = Math.min(h * .72, w * .8 / ratio) + 'px'; }
    else { i.style.width = (ratio >= 1 ? s * .64 : s * .64 * ratio) + 'px'; i.style.height = (ratio >= 1 ? s * .64 / ratio : s * .64) + 'px'; }
    i.style.objectFit = 'contain';
    t.style.width = w + 'px'; t.style.height = h + 'px'; t.style.borderRadius = Math.min(w, h) * .24 + 'px';
    const cx = +t.dataset.cx, x = Math.max(24, Math.min(1176 - w, cx - w / 2));
    t.style.left = x + 'px'; t.style.top = (+t.dataset.cy - h / 2) + 'px';
  }
  for (const h of document.querySelectorAll('.head')) {
    let size = +h.dataset.max;
    while (h.getBoundingClientRect().width > +h.dataset.width && size > 34) h.style.fontSize = (size -= 2) + 'px';
  }
  const big = document.querySelector('.big');
  if (big) { let size = 190; while (big.getBoundingClientRect().width > 1080 && size > 80) big.style.fontSize = (size -= 4) + 'px'; }
  return [...document.images].filter(i => !i.naturalWidth).length;
}

function altText(card) {
  const o = parseShow(card.show);
  const end = t => t && !/[.?!]$/.test(t) ? t + '.' : t;
  const parts = [end(`${card.a} ${card.b}`), end(String(card.note || ''))];
  if (o.F) parts.push(`Photo of ${o.F[1]}.`);
  if (o.logos && o.logos.length) parts.push(`With the ${o.logos.map(nice).join(', ')} logo${o.logos.length > 1 ? 's' : ''}.`);
  return parts.join(' ').replace(/["<>]/g, '').replace(/\s+/g, ' ').trim();
}

module.exports = { CARDS, altText, cardHtml, CATS, BLOG_LOGO, D, ICONS, logoUri, icon };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), check = args.includes('--check');
  const pi = args.indexOf('--part'), [n, of] = pi >= 0 ? args[pi + 1].split('/').map(Number) : [1, 1];
  let slugs = args.includes('--all') ? Object.keys(CARDS) : args.filter((a, i) => !a.startsWith('--') && (pi < 0 || i !== pi + 1));
  slugs = slugs.filter((s, i) => i % of === n - 1);
  if (!slugs.length) { console.error('usage: node tools/thumbs/card.js <slug>... | --all [--part 1/3] [--check]'); process.exit(2); }
  let puppeteer, launch = { headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('puppeteer');
  const browser = await puppeteer.launch(launch);
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  const dir = check ? path.join(__dirname, 'out') : path.join(ROOT, 'assets', 'blog');
  fs.mkdirSync(dir, { recursive: true });
  let failed = 0;
  for (const slug of slugs) {
    try {
      const card = CARDS[slug];
      if (!card) throw new Error('no entry in cards.json');
      await page.setContent(cardHtml(slug, card), { waitUntil: 'load', timeout: 20000 });
      const ok = await page.evaluate(async () => { await Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 40px Geist'))); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); return document.fonts.check('800 40px Geist'); });
      const broken = await page.evaluate(fit);
      if (!ok || broken) throw new Error(!ok ? 'the Geist font did not load' : broken + ' pictures did not load');
      await page.screenshot({ path: path.join(dir, slug + '.jpg'), type: 'jpeg', quality: 86 });
      console.log(JSON.stringify({ slug, alt: altText(card) }));
    } catch (e) { failed++; console.error('FAILED ' + slug + ': ' + e.message); }
  }
  await browser.close();
  if (failed) process.exit(1);
})().catch(e => { console.error(e.message); process.exit(1); });
