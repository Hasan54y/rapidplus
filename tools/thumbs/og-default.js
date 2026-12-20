// The share picture of the blog home and category pages: node tools/thumbs/og-default.js
// Same environment variables as card.js.
const path = require('path');
const { CATS, BLOG_LOGO, D } = require('./card.js');
const part = (color, x, y, size, turn) => `<svg viewBox="202.8 79.8 320.9 320.9" style="position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;transform:rotate(${turn}deg);opacity:.14;overflow:visible"><path d="${D}" fill="${color}"/></svg>`;
const chips = Object.values(CATS).map(c => `<span style="display:inline-block;padding:13px 20px;border-radius:40px;border:1.5px solid ${c.acc}77;background:${c.acc}17;font:700 18px/1 Geist;letter-spacing:.14em;text-transform:uppercase;color:${c.acc};white-space:nowrap">${c.name.replace('&', '&amp;')}</span>`);
const row = a => `<div style="display:flex;justify-content:center;gap:14px;margin-top:14px">${a.join('')}</div>`;
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500;700;800;900&display=swap"><style>html,body{margin:0;background:#000;color:#fff}</style>
<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(640px 460px at 8% 0,#f0384a40,transparent 70%),radial-gradient(640px 460px at 96% 8%,#2f6bff3d,transparent 70%),radial-gradient(760px 420px at 50% 112%,#ffb6122e,transparent 70%),#05050a">
${part('#ff6a5c', -110, -90, 470, -20)}${part('#5a9bff', 850, -70, 440, 110)}${part('#ffd84d', 950, 390, 340, 215)}${part('#5a9bff', 30, 430, 250, 40)}
<div style="position:absolute;left:0;right:0;top:58px;text-align:center"><div style="display:inline-block;zoom:2.7">${BLOG_LOGO}</div></div>
<div style="position:absolute;left:0;right:0;top:278px;text-align:center;font:800 52px/1.15 Geist;letter-spacing:-.035em">Tech news, privacy and online safety</div>
<div style="position:absolute;left:0;right:0;top:350px;text-align:center;font:500 26px/1.4 Geist;color:rgba(255,255,255,.72)">Plain explanations, with sources &nbsp;·&nbsp; rapidplusbrowser.online/blog</div>
<div style="position:absolute;left:0;right:0;top:428px">${row(chips.slice(0, 4))}${row(chips.slice(4))}</div></div>`;
(async () => {
  let puppeteer, launch = { headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('puppeteer');
  const browser = await puppeteer.launch(launch), page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load', timeout: 20000 });
  await page.evaluate(async () => { await Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 40px Geist'))); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => { }))); });
  await page.screenshot({ path: path.join(__dirname, '..', '..', 'assets', 'blog', 'og-default.jpg'), type: 'jpeg', quality: 88 });
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
