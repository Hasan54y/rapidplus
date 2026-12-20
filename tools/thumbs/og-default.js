// The share picture of the blog home and category pages: node tools/thumbs/og-default.js
// Same environment variables as card.js.
const path = require('path');
const { BLOG_LOGO, D } = require('./card.js');
// one glossy piece of the logo: deep colour, a light on its upper side and a thin bright rim
const blade = (id, [light, dark, deep], x, y, size, turn, blur = 0, opacity = 1) => `<svg viewBox="202.8 79.8 320.9 320.9" style="position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;transform:rotate(${turn}deg);overflow:visible;opacity:${opacity};filter:${blur ? `blur(${blur}px) ` : ''}drop-shadow(0 34px 46px rgba(0,0,0,.75)) drop-shadow(0 0 60px ${dark}55)">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light}"/><stop offset=".52" stop-color="${dark}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
<radialGradient id="s${id}" cx=".34" cy=".24" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="r${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="${D}" fill="url(#g${id})"/><path d="${D}" fill="url(#s${id})"/><path d="${D}" fill="none" stroke="url(#r${id})" stroke-width="2"/></svg>`;
const RED = ['#ff8a7a', '#f0384a', '#6d0715'], BLUE = ['#7fb4ff', '#2f6bff', '#071b63'], YELLOW = ['#ffe680', '#ffb612', '#6e3f00'];
const ring = (size, a) => `<div style="position:absolute;left:${600 - size / 2}px;top:${296 - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;border:1px solid rgba(255,255,255,${a})"></div>`;
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500;700;800;900&display=swap"><style>html,body{margin:0;background:#000;color:#fff}</style>
<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(560px 380px at 50% 47%,#14142099,transparent 72%),radial-gradient(520px 420px at 0 0,#f0384a2e,transparent 70%),radial-gradient(560px 460px at 100% 30%,#2f6bff30,transparent 70%),radial-gradient(520px 300px at 18% 108%,#ffb6121f,transparent 70%),#000">
${ring(640, .075)}${ring(880, .05)}${ring(1140, .032)}
${blade(1, RED, -104, -112, 370, -18)}
${blade(2, BLUE, 902, 208, 440, 112)}
${blade(3, YELLOW, 88, 452, 190, 214, 3, .95)}
${blade(4, YELLOW, 1010, 36, 96, 38, 5, .85)}
<div style="position:absolute;left:0;right:0;top:108px;text-align:center"><div style="display:inline-block;zoom:3.5;text-shadow:0 4px 18px rgba(0,0,0,.6)">${BLOG_LOGO}</div></div>
<div style="position:absolute;left:560px;top:391px;width:80px;height:3px;border-radius:3px;background:linear-gradient(90deg,#f0384a,#ffb612,#2f6bff)"></div>
<div style="position:absolute;left:0;right:0;top:424px;text-align:center;font:500 40px/1.3 Geist;letter-spacing:-.02em;color:rgba(255,255,255,.92)">Clear stories. Real sources.</div>
<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font:500 18px/1 Geist;letter-spacing:.34em;text-transform:uppercase;color:rgba(255,255,255,.5)">rapidplusbrowser.online/blog</div></div>`;
(async () => {
  let puppeteer, launch = { headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('puppeteer');
  const browser = await puppeteer.launch(launch), page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load', timeout: 20000 });
  await page.evaluate(async () => { await Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 40px Geist'))); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); });
  await page.screenshot({ path: path.join(__dirname, '..', '..', 'assets', 'blog', 'og-default.jpg'), type: 'jpeg', quality: 90 });
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
