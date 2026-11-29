// Multi-layer ad-style thumbnails for every Rapid+ Blog article.
// Layers: graded photo background + colour wash, light streaks, optional cut-out person, a realistic tilted phone
// whose screen shows the story (alert / notifications / stat / list), floating brand-logo tiles, a 3D headline,
// a sub line, data badges and a sticker.
const fs = require('fs'), path = require('path');
const L = require('./logos.js');
const { streaks, phone, text3d } = require('./ad.js');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const A = (style, html) => `<div style="position:absolute;${style}">${html}</div>`;
const msLogo = s => `<svg viewBox="0 0 23 23" width="${s}" height="${s}"><rect width="11" height="11" fill="#f25022"/><rect x="12" width="11" height="11" fill="#7fba00"/><rect y="12" width="11" height="11" fill="#00a4ef"/><rect x="12" y="12" width="11" height="11" fill="#ffb900"/></svg>`;
const SPECIAL = {
  microsoft: s => msLogo(s), edge: s => L.edge(s), sony: s => L.s('sony', s, '#111'), x: s => L.s('x', s, '#111'), chrome: s => L.chrome(s), firefoxc: s => L.firefox(s), vizio: s => L.vizio(s * 1.6),
  outlook: s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><rect x="2" y="3" width="20" height="18" rx="3" fill="#0a64c4"/><circle cx="9" cy="12" r="4.2" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M14 8h6v8h-6" fill="#28a8ea"/></svg>`,
  exchange: s => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><rect x="2" y="3" width="20" height="18" rx="3" fill="#0f6cbd"/><path d="M8 8h8M8 12h6M8 16h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`
};
const logo = (n, s) => { if (SPECIAL[n]) return SPECIAL[n](s); try { return L.s(n, s); } catch (e) { return `<b style="font-size:${s * .45}px;color:#15171c">${n.toUpperCase().slice(0, 4)}</b>`; } };
const I = {
  warn: '<path d="M12 3L2.5 20h19L12 3z"/><path d="M12 10v5M12 17.5v.5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', bug: '<rect x="7" y="7" width="10" height="13" rx="5"/><path d="M12 7v13M4 11h3M17 11h3M4 17h3M17 17h3M9 4l1.5 2M15 4l-1.5 2"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.5"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>', robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><circle cx="9.5" cy="13" r="1.3"/><circle cx="14.5" cy="13" r="1.3"/><path d="M12 4v4M9 19v2M15 19v2"/>',
  gavel: '<path d="M14 4l6 6M11 7l6 6M13 5l-6 6M9 15l-6 6M16 12l-3-3"/>', speed: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-6"/>', layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>', plug: '<path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0V8zM12 17v5"/>', sd: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 3v4M12 3v4M15 4v3"/>'
};
const ico = (k, c = '#fff', s = 26, w = 2.3) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${I[k] || I.warn}</svg>`;
const CAT = {
  'tech-news': { c: '#3b82f6', c2: '#93c5fd', dark: '#06122b', label: 'TECH NEWS', streak: ['#60a5fa', '#a78bfa', '#e0f2fe'] },
  ai: { c: '#8b5cf6', c2: '#c4b5fd', dark: '#140a2e', label: 'AI', streak: ['#a78bfa', '#f0abfc', '#ede9fe'] },
  'hacks-breaches': { c: '#ef4444', c2: '#fca5a5', dark: '#1c0508', label: 'HACKS & BREACHES', streak: ['#f87171', '#fb923c', '#fee2e2'] },
  'scams-safety': { c: '#f59e0b', c2: '#fcd34d', dark: '#1f1203', label: 'SCAMS & SAFETY', streak: ['#fbbf24', '#fb7185', '#fef3c7'] },
  'privacy-vpn': { c: '#10b981', c2: '#6ee7b7', dark: '#03180f', label: 'PRIVACY & VPN', streak: ['#34d399', '#22d3ee', '#d1fae5'] },
  'phones-gadgets': { c: '#0ea5e9', c2: '#7dd3fc', dark: '#04172a', label: 'PHONES & GADGETS', streak: ['#38bdf8', '#f472b6', '#e0f2fe'] },
  'how-to': { c: '#ff6b00', c2: '#fdba74', dark: '#1f0d02', label: 'HOW-TO', streak: ['#fb923c', '#facc15', '#ffedd5'] }
};

// ---------- phone screens (inner area about 244 x 534)
const lockBg = k => `linear-gradient(165deg,${k.c} 0%,${k.dark} 75%)`;
const SCREENS = {
  alert: (d, k) => `<div style="position:absolute;inset:0;background:${d.dark === false ? '#f6f7f9' : '#0d0f14'};color:${d.dark === false ? '#15171c' : '#fff'};font-family:'Segoe UI',Inter,Arial,sans-serif">
    <div style="padding:44px 20px 0;display:flex;align-items:center;gap:9px;font-size:14px;font-weight:700;opacity:.85">${d.app ? `<span style="width:26px;height:26px;border-radius:8px;background:#fff;display:grid;place-items:center">${logo(d.app, 18)}</span>` : ''}${d.appName || ''}</div>
    <div style="margin:${(d.rows || []).length > 1 ? 22 : 46}px auto 0;width:${(d.rows || []).length > 1 ? 72 : 96}px;height:${(d.rows || []).length > 1 ? 72 : 96}px;border-radius:50%;background:${d.color || '#ef4444'};display:grid;place-items:center;box-shadow:0 0 0 12px ${(d.color || '#ef4444')}33,0 0 50px ${(d.color || '#ef4444')}aa">${ico(d.icon || 'warn', '#fff', 48, 2.4)}</div>
    <div style="margin-top:${(d.rows || []).length > 1 ? 18 : 28}px;text-align:center;padding:0 18px;font-size:${(d.rows || []).length > 1 ? 22 : 25}px;font-weight:900;line-height:1.15">${d.title}</div>
    <div style="margin-top:10px;text-align:center;padding:0 22px;font-size:15px;line-height:1.4;opacity:.75">${d.text}</div>
    ${(d.rows || []).map(r => `<div style="margin:12px 18px 0;padding:11px 13px;border-radius:12px;background:${d.dark === false ? '#fff' : 'rgba(255,255,255,.08)'};display:flex;justify-content:space-between;font-size:14px;font-weight:700"><span>${r[0]}</span><span style="color:${r[2] || d.color || '#ef4444'}">${r[1]}</span></div>`).join('')}
    <div style="position:absolute;left:18px;right:18px;bottom:26px;height:50px;border-radius:25px;background:${d.color || '#ef4444'};display:grid;place-items:center;font-size:17px;font-weight:800;color:#fff">${d.button || 'Update now'}</div></div>`,
  notif: (d, k) => `<div style="position:absolute;inset:0;background:${lockBg(k)};color:#fff;font-family:'Segoe UI',Inter,Arial,sans-serif">
    <div style="text-align:center;padding-top:52px;font-size:15px;font-weight:600;opacity:.9">${d.date || 'Tuesday 24 November'}</div>
    <div style="text-align:center;font-size:74px;font-weight:300;line-height:1;letter-spacing:-2px">${d.time || '9:41'}</div>
    <div style="padding:30px 12px 0;display:flex;flex-direction:column;gap:10px">${d.items.map(n => `<div style="padding:12px;border-radius:18px;background:rgba(255,255,255,.88);color:#15171c;box-shadow:0 10px 20px -8px rgba(0,0,0,.5)">
      <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:#5f6368"><span style="width:22px;height:22px;border-radius:6px;background:#fff;display:grid;place-items:center;box-shadow:0 0 0 1px #e5e7eb">${n.logo ? logo(n.logo, 15) : ico(n.icon || 'warn', n.c || '#ef4444', 15, 2.6)}</span>${n.app}<span style="margin-left:auto;font-weight:500">now</span></div>
      <div style="margin-top:6px;font-size:15px;font-weight:800;line-height:1.2">${n.title}</div><div style="margin-top:2px;font-size:13px;line-height:1.3;color:#3c4043">${n.text}</div></div>`).join('')}</div></div>`,
  stat: (d, k) => `<div style="position:absolute;inset:0;background:#fff;color:#15171c;font-family:'Segoe UI',Inter,Arial,sans-serif">
    <div style="padding:46px 18px 14px;display:flex;align-items:center;gap:10px;border-bottom:1px solid #eef0f4">${d.app ? `<span style="width:34px;height:34px;border-radius:10px;background:#f3f4f6;display:grid;place-items:center">${logo(d.app, 22)}</span>` : ''}<b style="font-size:17px">${d.appName || ''}</b></div>
    <div style="padding:22px 18px 0;font-size:14px;font-weight:700;color:#6b7280;letter-spacing:.5px;text-transform:uppercase">${d.label}</div>
    <div style="padding:4px 18px 0;font-size:${d.bigSize || 64}px;font-weight:900;letter-spacing:-2px;color:${d.color || k.c};line-height:1.05">${d.big}</div>
    <div style="padding:6px 18px 0;font-size:15px;color:#4b5563;line-height:1.35">${d.sub}</div>
    ${d.bar != null ? `<div style="margin:16px 18px 0;height:12px;border-radius:6px;background:#eef0f4;overflow:hidden"><div style="width:${d.bar}%;height:100%;background:linear-gradient(90deg,${d.color || k.c},${k.c2})"></div></div>` : ''}
    ${(d.rows || []).map(r => `<div style="margin:0 18px;padding:12px 0;border-bottom:1px solid #eef0f4;display:flex;align-items:center;gap:10px;font-size:14.5px;font-weight:700">${r.logo ? `<span style="width:26px;height:26px;border-radius:8px;background:#f3f4f6;display:grid;place-items:center">${logo(r.logo, 17)}</span>` : `<span style="width:10px;height:10px;border-radius:50%;background:${r.c || k.c}"></span>`}<span style="flex:1">${r.t}</span><span style="color:${r.c || k.c};font-size:13px">${r.v || ''}</span></div>`).join('')}</div>`,
  list: (d, k) => `<div style="position:absolute;inset:0;background:#f6f7f9;color:#15171c;font-family:'Segoe UI',Inter,Arial,sans-serif">
    <div style="padding:46px 18px 12px;font-size:22px;font-weight:900;line-height:1.15">${d.title}</div>
    ${d.rows.map(r => `<div style="margin:0 12px 9px;padding:12px;border-radius:14px;background:#fff;display:flex;align-items:center;gap:10px;box-shadow:0 2px 6px rgba(0,0,0,.05)"><span style="width:30px;height:30px;flex:none;border-radius:9px;background:${r.ok === false ? '#fee2e2' : r.ok ? '#dcfce7' : '#f3f4f6'};display:grid;place-items:center">${r.logo ? logo(r.logo, 19) : ico(r.ok === false ? 'x' : r.ok ? 'check' : (r.icon || 'check'), r.ok === false ? '#dc2626' : r.ok ? '#16a34a' : '#6b7280', 17, 2.8)}</span><span style="flex:1;font-size:14.5px;font-weight:700;line-height:1.25">${r.t}</span>${r.v ? `<span style="font-size:12px;font-weight:800;padding:4px 8px;border-radius:8px;background:${r.vc || k.c}1f;color:${r.vc || k.c}">${r.v}</span>` : ''}</div>`).join('')}</div>`
};

// high-contrast accent colour for the second headline line, light and saturated so it reads on dark backgrounds
const ACC = { 'tech-news': '#5cc8ff', ai: '#d4b5ff', 'hacks-breaches': '#ffd23f', 'scams-safety': '#ffe14d', 'privacy-vpn': '#4dffc3', 'phones-gadgets': '#7fe3ff', 'how-to': '#ffc04d' };
const bold3d = (txt, size, color) => { const d = Math.max(5, Math.round(size / 12)); const depth = Array.from({ length: d }, (_, j) => (j + 1) + 'px ' + (j + 1) + 'px 0 #05060a').join(','); return '<span style="display:inline-block;font-size:' + size + 'px;font-weight:900;letter-spacing:-1.5px;line-height:1;color:' + color + ';-webkit-text-stroke:' + Math.max(2, Math.round(size / 34)) + 'px #05060a;paint-order:stroke fill;text-shadow:' + depth + ',' + (d + 4) + 'px ' + (d + 8) + 'px 24px rgba(0,0,0,.75)">' + txt + '</span>'; };

// ---------- the composition: seven layouts
const LAYOUT = {
  'android-november-2026-google-system-updates': 'center', 'black-friday-phone-deals-2026': 'bignum', 'phone-storage-full-free-up-space': 'left',
  'android-17-security-privacy-features': 'cards', 'android-developer-verification': 'right', 'artex-ai-hacking-tool-fbi-warning': 'bignum',
  'ai-browser-prompt-injection': 'browser', 'chrome-gemini-autofill-gmail': 'cards', 'cisa-kev-cisco-expressway-vmware-sap-apache': 'center',
  'microsoft-entra-connect-health-breach': 'left', 'revolve-card-breach-1-5-million': 'bignum', 'scattered-spider-tyler-buchanan-sentenced': 'bottom',
  'usda-farmer-payments-system-breach': 'right', 'data-breach-roundup-13-19-november-2026': 'bignum', 'fireworks-ai-breach-uber-cursor': 'cards',
  'java4shell-cve-2026-114938': 'left', 'optimizely-supply-chain-attack': 'browser', 'outlook-flaw-cve-2026-124194': 'right',
  'ransomware-q3-2026-beazley-report': 'bignum', 'tfl-oyster-data-breach': 'center', 'vendor-breaches-infoblox-tsmc-maersk': 'cards',
  'chrome-zero-day-cve-2026-125350': 'browser', 'chrome-extensions-search-hijacking': 'left', 'binance-hack': 'bignum',
  'outage-week-apple-chase-united-nsa-faa': 'cards', 'microsoft-365-outage-november-2026': 'bignum', 'arc-browser-shutdown': 'browser',
  'internet-shutdowns-in-war': 'bottom', 'apple-uk-encryption-order-disclosed': 'left', 'chrome-https-by-default': 'center',
  'black-friday-2026-fake-domains-check-point': 'bignum', 'black-friday-fake-shops': 'left', 'passkeys-state-2026': 'center',
  'google-privacy-sandbox-retired': 'browser', 'firefox-free-vpn-unlimited': 'right', 'nyc-surveillance-pricing-ban': 'cards',
  'age-verification-privacy': 'bottom', 'smart-tv-tracking-opt-out': 'left', 'browser-fingerprinting': 'browser',
  'proxy-vs-vpn': 'center', 'ad-blocking-speed': 'browser', 'browser-profiles': 'cards', 'user-agent-string': 'bottom', '1password-breach-november-2026': 'cards', 'cyber-monday-2026-scams': 'bottom', 'crowdstrike-zscaler-acquisition': 'bignum', 'whatsapp-scams-police-warning-november-2026': 'center'
};
const BIGNUM = { 'black-friday-phone-deals-2026': '92%', 'artex-ai-hacking-tool-fbi-warning': '3h', 'revolve-card-breach-1-5-million': '1.5M', 'data-breach-roundup-13-19-november-2026': '9', 'ransomware-q3-2026-beazley-report': '38%', 'binance-hack': '$6.3B', 'microsoft-365-outage-november-2026': '24h', 'black-friday-2026-fake-domains-check-point': '4,000', 'crowdstrike-zscaler-acquisition': '$43.9B' };

function scene(p) {
  const k = CAT[p.cat], lay = p.lay || LAYOUT[p.slug] || 'right', acc = ACC[p.cat] || '#ffd23f';
  const headline = (size, align = 'left') => p.h.map((line, i) => `<div style="margin-top:${i ? 4 : 0}px;text-align:${align}">${bold3d(line, size, i === p.h.length - 1 && p.h.length > 1 ? acc : '#ffffff')}</div>`).join('');
  const tile = (n, x, y, r, s = 66) => A(`left:${x}px;top:${y}px;transform:rotate(${r}deg);width:${s}px;height:${s}px;border-radius:${s * .27}px;background:#fff;display:grid;place-items:center;box-shadow:0 18px 30px -10px rgba(0,0,0,.7),0 0 30px ${k.c}66`, logo(n, s * .6));
  const tiles = pos => (p.logos || []).slice(0, pos.length).map((n, i) => tile(n, ...pos[i])).join('');
  const badges = (x, y, w = 640, justify = 'flex-start') => A(`left:${x}px;top:${y}px;display:flex;flex-wrap:wrap;gap:10px;width:${w}px;justify-content:${justify}`, (p.badges || []).map(b => `<span style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 9px;border-radius:30px;background:rgba(255,255,255,.95);color:#15171c;font-size:16px;font-weight:800;box-shadow:0 12px 24px -10px rgba(0,0,0,.7)"><span style="width:26px;height:26px;border-radius:50%;background:${b.c || k.c};display:grid;place-items:center">${ico(b.icon || 'check', '#fff', 15, 3)}</span>${b.t}</span>`).join(''));
  const sticker = (x, y, r = -6) => p.sticker ? A(`left:${x}px;top:${y}px;transform:rotate(${r}deg);padding:12px 18px;border-radius:16px;background:${p.sticker.bg || k.c};color:${p.sticker.fg || '#fff'};box-shadow:0 20px 40px -12px rgba(0,0,0,.75),0 0 40px ${k.c}88;white-space:nowrap`, `${p.sticker.small ? `<div style="font-size:12px;font-weight:900;letter-spacing:1.6px;opacity:.9">${p.sticker.small}</div>` : ''}<div style="font-size:${p.sticker.size || 34}px;font-weight:900;letter-spacing:-1px;line-height:1">${p.sticker.big}</div>`) : '';
  const kicker = (x, y, center) => A(`${center ? 'left:0;right:0;justify-content:center' : `left:${x}px`};top:${y}px;display:flex;align-items:center;gap:10px`, `<span style="padding:8px 14px;border-radius:9px;background:${k.c};color:#fff;font-size:16px;font-weight:900;letter-spacing:2.5px;box-shadow:0 0 30px ${k.c}99">${k.label}</span>${p.kicker ? `<span style="font-size:16px;font-weight:800;letter-spacing:2px;color:${k.c2};text-shadow:0 2px 10px #000">${p.kicker}</span>` : ''}`);
  const sub = (x, y, w, align = 'left', size = 25) => A(`left:${x}px;top:${y}px;width:${w}px;text-align:${align};font-size:${size}px;font-weight:800;color:#fff;line-height:1.3;text-shadow:0 4px 16px rgba(0,0,0,.8)`, p.sub);
  const screen = SCREENS[p.screen.type](p.screen, k);
  const hs = p.hs || 74, lines = p.h.length;
  const bg = wash => `<div style="position:absolute;inset:0;background:url(../assets/bg/${p.bg}.jpg) ${p.bgpos || 'center'}/cover;filter:saturate(1.25) contrast(1.1) brightness(${p.bright || .8})"></div><div style="position:absolute;inset:0;background:${wash}"></div>${streaks(k.streak, .8)}`;
  const person = side => p.person ? `<img src="../assets/hacker-cut.png" style="position:absolute;${side === 'left' ? 'left:-80px;transform:scaleX(-1)' : 'right:-60px'};bottom:-30px;height:640px;opacity:.95;filter:drop-shadow(0 0 30px ${k.c}) brightness(.9)" alt="">` : '';
  const D = k.dark;
  let body = '';

  if (lay === 'left') body = `
    ${bg(`linear-gradient(270deg,${D}f7 0%,${D}e6 40%,${D}66 64%,${D}22 100%),radial-gradient(ellipse at 22% 45%,${k.c}55,transparent 60%)`)}
    ${person('left')}
    ${phone(`left:110px;top:58px;transform:rotateY(16deg) rotateZ(-5deg)`, screen, { w: 270, h: 560 })}
    ${tiles([[40, 70, -8], [400, 40, 7], [30, 420, 6]])}
    ${kicker(500, 46)}${A(`left:496px;top:108px;width:680px`, headline(Math.min(hs, 78)))}
    ${sub(500, 108 + lines * hs * 1.04 + 40, 640)}${badges(500, 500, 660)}${sticker(330, 470, 6)}`;

  else if (lay === 'center') { const s = Math.min(hs, 70), subTop = 96 + lines * s * 1.04 + 18; body = `
    ${bg(`linear-gradient(180deg,${D}f5 0%,${D}e0 ${Math.round(subTop / 6.3) + 8}%,${D}88 70%,${D}cc 100%),radial-gradient(ellipse at 50% 100%,${k.c}66,transparent 55%)`)}
    ${phone(`left:465px;top:${subTop + 78}px;transform:rotateX(8deg)`, screen, { w: 270, h: 560 })}
    ${tiles([[150, subTop + 110, -8, 74], [300, subTop + 200, 6, 62], [940, subTop + 110, 8, 74], [820, subTop + 200, -6, 62]])}
    ${kicker(0, 40, true)}${A(`left:40px;top:96px;width:1120px`, headline(s, 'center'))}
    ${sub(150, subTop, 900, 'center', 23)}${sticker(960, subTop + 240, 6)}`; }

  else if (lay === 'bignum') { const n = p.num || BIGNUM[p.slug] || (p.sticker && p.sticker.big) || ''; body = `
    ${bg(`linear-gradient(90deg,${D}f7 0%,${D}e6 38%,${D}88 62%,${D}55 100%)`)}
    ${person('right')}
    ${A(`left:${n.length > 4 ? 470 : 520}px;top:${n.length > 4 ? 330 : 270}px;transform:rotate(-7deg);font-size:${n.length > 4 ? 170 : 250}px;font-weight:900;letter-spacing:-8px;line-height:1;color:transparent;-webkit-text-stroke:5px ${acc};text-shadow:0 0 60px ${acc}88;opacity:.95;white-space:nowrap`, n)}
    ${phone(`left:900px;top:70px;transform:rotateY(-18deg) rotateZ(7deg) scale(.86)`, screen, { w: 270, h: 560 })}
    ${tiles([[1080, 40, 8], [720, 490, -6]])}
    ${kicker(56, 46)}${A(`left:52px;top:108px;width:680px`, headline(hs))}
    ${sub(58, 108 + lines * hs * 1.04 + 40, 540)}${badges(58, 500)}`; }

  else if (lay === 'cards') body = `
    ${bg(`linear-gradient(90deg,${D}f7 0%,${D}e6 40%,${D}77 64%,${D}33 100%),radial-gradient(ellipse at 75% 50%,${k.c}66,transparent 60%)`)}
    ${A(`left:690px;top:96px;width:280px;height:470px;border-radius:30px;background:linear-gradient(150deg,${k.c},${D});transform:rotate(-10deg);box-shadow:0 40px 70px -20px rgba(0,0,0,.8);opacity:.95`, `<div style="position:absolute;inset:0;display:grid;place-items:center">${p.logos && p.logos[0] ? `<span style="width:96px;height:96px;border-radius:26px;background:#fff;display:grid;place-items:center">${logo(p.logos[0], 60)}</span>` : ico('shield', '#fff', 90, 2)}</div>`)}
    ${A(`left:840px;top:40px;width:290px;height:540px;border-radius:28px;overflow:hidden;border:6px solid #fff;background:#fff;transform:rotateY(-14deg) rotateZ(5deg);box-shadow:0 50px 90px -24px rgba(0,0,0,.85),0 0 50px ${k.c}66`, `<div style="position:absolute;inset:0;transform:scale(1.05);transform-origin:top left">${screen}</div>`)}
    ${tiles([[1110, 470, 8], [760, 40, -8]].concat([]))}
    ${kicker(56, 46)}${A(`left:52px;top:108px;width:660px`, headline(hs))}
    ${sub(58, 108 + lines * hs * 1.04 + 40, 560)}${badges(58, 500)}${sticker(640, 470, -6)}`;

  else if (lay === 'browser') { const page = `<div style="position:absolute;inset:0;background:#f4f5f7;font-family:'Segoe UI',Inter,Arial,sans-serif">
      <div style="height:46px;background:#fff;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;gap:10px;padding:0 18px"><span style="width:22px;height:22px;border-radius:6px;background:${k.c}"></span><b style="font-size:15px;color:#111">${p.kicker || k.label}</b><span style="margin-left:auto;display:flex;gap:10px">${[1, 2, 3].map(() => '<i style="width:46px;height:8px;border-radius:4px;background:#e5e7eb;display:block"></i>').join('')}</span></div>
      <div style="position:absolute;left:22px;top:66px;width:250px"><div style="font-size:26px;font-weight:900;line-height:1.1;color:#111">${p.h.join(' ')}</div>${[90, 100, 84, 96, 70, 92].map(w => `<i style="display:block;margin-top:12px;height:10px;width:${w}%;border-radius:5px;background:#dfe2e7"></i>`).join('')}</div>
      <div style="position:absolute;right:18px;top:62px;width:240px;height:310px;border-radius:18px;overflow:hidden;box-shadow:0 18px 40px -14px rgba(0,0,0,.35)">${screen}</div></div>`;
    body = `
    ${bg(`linear-gradient(90deg,${D}f7 0%,${D}e6 36%,${D}88 60%,${D}44 100%),radial-gradient(ellipse at 75% 55%,${k.c}55,transparent 60%)`)}
    ${A(`left:600px;top:100px;width:560px;height:420px;border-radius:16px;overflow:hidden;background:#fff;transform:rotateY(-14deg) rotateZ(-2deg);transform-origin:left center;box-shadow:0 50px 90px -24px rgba(0,0,0,.85),0 0 0 1px rgba(255,255,255,.3),0 0 60px ${k.c}55`, `
      <div style="height:42px;background:#e8eaee;display:flex;align-items:center;gap:8px;padding:0 14px"><span style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></span><span style="width:12px;height:12px;border-radius:50%;background:#febc2e"></span><span style="width:12px;height:12px;border-radius:50%;background:#28c840"></span><span style="margin-left:12px;flex:1;height:26px;border-radius:13px;background:#fff;display:flex;align-items:center;padding:0 12px;gap:8px;font-size:13px;color:#3c4043;font-weight:600">${ico('lock', '#5f6368', 13, 2.6)}rapidplusbrowser.online/blog/${p.slug.slice(0, 22)}</span></div>
      <div style="position:absolute;left:0;right:0;top:42px;bottom:0">${page}</div>`)}
    ${tiles([[1090, 40, 8], [500, 470, -8], [1110, 470, 6]])}
    ${kicker(56, 46)}${A(`left:52px;top:108px;width:560px`, headline(Math.min(hs, 70)))}
    ${sub(58, 108 + lines * Math.min(hs, 70) * 1.04 + 40, 460, 'left', 23)}${badges(58, 520, 480)}`; }

  else if (lay === 'bottom') { const s = Math.min(Math.round(hs * 1.08), 92), top = 630 - lines * s * 1.04 - 70; body = `
    ${bg(`linear-gradient(0deg,${D}fa 0%,${D}e6 ${Math.round((630 - top) / 6.3) + 6}%,${D}55 75%,${D}88 100%),linear-gradient(90deg,${D}cc,transparent 60%)`)}
    ${person('left')}
    ${phone(`left:780px;top:-70px;transform:rotateY(-14deg) rotateZ(12deg) scale(1.1)`, screen, { w: 270, h: 560 })}
    ${tiles([[640, 70, -8, 74], [1100, 360, 8]])}
    ${kicker(56, 46)}${A(`left:56px;top:110px;width:520px;font-size:24px;font-weight:800;color:#fff;line-height:1.3;text-shadow:0 4px 16px rgba(0,0,0,.8)`, p.sub)}
    ${A(`left:50px;top:${top}px;width:1100px`, headline(s))}${sticker(1000, 470, -8)}`; }

  else body = `
    ${bg(`linear-gradient(90deg,${D}f7 0%,${D}e6 38%,${D}66 62%,${D}22 100%),radial-gradient(ellipse at 78% 45%,${k.c}55,transparent 60%)`)}
    ${person('right')}
    ${phone(`left:${p.px || 790}px;top:58px;transform:rotateY(-16deg) rotateZ(5deg)`, screen, { w: 270, h: 560 })}
    ${tiles([[1060, 60, 8], [1095, 230, -6], [700, 50, -8], [1080, 400, 5]])}
    ${kicker(56, 46)}${A(`left:52px;top:108px;width:700px`, headline(hs))}
    ${sub(58, 108 + lines * hs * 1.04 + 40, 560)}${badges(58, 500)}${sticker(p.sticker && p.sticker.x || 640, p.sticker && p.sticker.y || 450)}`;

  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=block"><link rel="stylesheet" href="../base.css"><style>body,div,span{font-family:'Segoe UI',Inter,Arial,sans-serif}</style></head><body><div style="position:relative;width:1200px;height:630px;overflow:hidden;background:${k.dark};perspective:1400px;font-family:'Segoe UI',Inter,Arial,sans-serif">${body}<div class="grain" style="opacity:.05"></div></div></body></html>`;
}


// node make.js [slug ...]  writes out/<slug>.html for the given slugs (all when none given)
const POSTS = require('./data.js');
const want = process.argv.slice(2);
const list = want.length ? POSTS.filter(p => want.includes(p.slug)) : POSTS;
if (want.length && list.length !== want.length) { console.error('not in data.js:', want.filter(w => !POSTS.some(p => p.slug === w)).join(', ')); process.exit(1); }
for (const p of list) fs.writeFileSync(path.join(OUT, p.slug + '.html'), scene(p));
console.log(list.length, 'scenes');
