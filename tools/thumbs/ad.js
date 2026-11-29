// Reusable layers for ad-style multi-layer thumbnails (product-ad look: photo background, light streaks,
// realistic devices with real screenshots, 3D headline text, logos, badges).
const L = require('./logos.js');
const A = (style, html) => `<div style="position:absolute;${style}">${html}</div>`;
const sm = (n, s, c) => L.s(n, s, c);

// photo background, graded, with an optional colour wash
const bg = (src, { pos = 'center', filter = 'saturate(1.3) contrast(1.1)', wash = '' } = {}) =>
  `<div style="position:absolute;inset:0;background:url(${src}) ${pos}/cover;filter:${filter}"></div>${wash ? `<div style="position:absolute;inset:0;background:${wash}"></div>` : ''}`;

// glowing light streaks sweeping across, like a product ad
const streaks = (colors = ['#ffb36b', '#ff6bd5', '#fff1c9'], op = .85) => `<svg style="position:absolute;inset:0;mix-blend-mode:screen;opacity:${op}" width="1200" height="630" viewBox="0 0 1200 630"><defs><filter id="gl"><feGaussianBlur stdDeviation="3"/></filter><filter id="gl2"><feGaussianBlur stdDeviation="14"/></filter></defs>
  ${[[`M-40 420 C 300 300, 700 170, 1260 60`, 0], [`M-40 470 C 340 360, 760 230, 1260 120`, 1], [`M-40 520 C 360 420, 820 300, 1260 200`, 2], [`M-40 380 C 260 280, 640 130, 1260 10`, 1]].map(([d, i]) => `<path d="${d}" stroke="${colors[i % colors.length]}" stroke-width="16" fill="none" filter="url(#gl2)" opacity=".45"/><path d="${d}" stroke="${colors[i % colors.length]}" stroke-width="2.6" fill="none" filter="url(#gl)"/><path d="${d}" stroke="#fff" stroke-width="1" fill="none" opacity=".9"/>`).join('')}</svg>`;

// realistic modern phone (front), screen = image url or html; transform for 3D tilt
const phone = (style, screenHtml, { w = 300, h = 620, frame = 'linear-gradient(135deg,#d9dde3,#8b9099 30%,#f4f6f8 52%,#7d828b 75%,#c9ccd2)' } = {}) => A(`${style};width:${w}px;height:${h}px;transform-style:preserve-3d`, `
  <div style="position:absolute;inset:0;border-radius:${w * .16}px;background:${frame};box-shadow:0 60px 90px -30px rgba(0,0,0,.75),0 20px 30px -10px rgba(0,0,0,.4)"></div>
  <div style="position:absolute;left:-4px;top:${h * .22}px;width:5px;height:${h * .1}px;border-radius:3px;background:#9aa0a8"></div>
  <div style="position:absolute;right:-4px;top:${h * .2}px;width:5px;height:${h * .16}px;border-radius:3px;background:#9aa0a8"></div>
  <div style="position:absolute;inset:5px;border-radius:${w * .145}px;background:#0b0c0f"></div>
  <div style="position:absolute;inset:13px;border-radius:${w * .12}px;overflow:hidden;background:#fff">${screenHtml}
    <div style="position:absolute;left:50%;top:10px;width:${w * .3}px;height:26px;margin-left:-${w * .15}px;border-radius:14px;background:#000"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.28) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 72%,rgba(255,255,255,.08) 100%)"></div></div>`);
const shot = src => `<img src="${src}" style="position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:top" alt="">`;

// desktop browser window with a real screenshot
const browser = (style, src, url, w = 640, h = 420) => A(`${style};width:${w}px;height:${h}px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 50px 90px -30px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.25)`, `
  <div style="height:40px;background:#e9ecf1;display:flex;align-items:center;gap:8px;padding:0 14px"><span style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></span><span style="width:12px;height:12px;border-radius:50%;background:#febc2e"></span><span style="width:12px;height:12px;border-radius:50%;background:#28c840"></span>
  <span style="margin-left:14px;flex:1;height:26px;border-radius:13px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:13px;color:#3c4043;font-weight:600"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5f6368" stroke-width="2.6"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${url}</span></div>
  <img src="${src}" style="display:block;width:100%;height:${h - 40}px;object-fit:cover;object-position:top" alt="">`);

// 3D extruded headline text (gradient face, white outline, stacked depth shadow)
const text3d = (txt, size, { face = 'linear-gradient(180deg,#fff 0%,#ffd9b8 100%)', side = '#7a2400', outline = '#fff', depth = 9, glow = 'rgba(255,107,0,.6)' } = {}) => {
  const sh = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${side}`).join(',');
  return `<span style="position:relative;display:inline-block;font-size:${size}px;font-weight:900;letter-spacing:-1px;line-height:1">
    <span style="position:absolute;left:0;top:0;color:${side};text-shadow:${sh},${depth + 6}px ${depth + 10}px 26px rgba(0,0,0,.55),0 0 40px ${glow};-webkit-text-stroke:${Math.round(size / 14)}px ${outline}">${txt}</span>
    <span style="position:relative;background:${face};-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:${Math.round(size / 30)}px ${outline}">${txt}</span></span>`;
};
const badge = (style, html, bgc = '#fff', fg = '#15171c') => A(`${style};padding:10px 16px;border-radius:14px;background:${bgc};color:${fg};font-weight:800;box-shadow:0 18px 30px -12px rgba(0,0,0,.6)`, html);
module.exports = { A, sm, bg, streaks, phone, shot, browser, text3d, badge };
