// Hand-built thumbnail for blog/netflix-world-cup-2030-2034-us-rights (not made from data.js).
//   node tools/thumbs/custom/netflix-world-cup-2030-2034-us-rights.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'netflix-world-cup-2030-2034-us-rights.jpg'));
const logos = require('../logos.js');
const nfx = logos.s('netflix', 230);

const ball = `<svg viewBox="0 0 100 100" width="150" height="150"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#111" stroke-width="3"/><polygon points="50,30 68,43 61,64 39,64 32,43" fill="#111"/><g stroke="#111" stroke-width="3"><line x1="50" y1="30" x2="50" y2="4"/><line x1="68" y1="43" x2="93" y2="35"/><line x1="61" y1="64" x2="77" y2="88"/><line x1="39" y1="64" x2="23" y2="88"/><line x1="32" y1="43" x2="7" y2="35"/></g></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d3b2a;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
.yr{width:250px;height:120px;border-radius:22px;background:#fff;color:#0d3b2a;font-weight:900;font-size:76px;display:grid;place-items:center;letter-spacing:-2px}
</style>
<div class="a" style="left:80px;top:70px">${nfx}</div>
<h1 class="a" style="left:80px;top:330px;font-size:94px">World Cup<br>goes to <span style="color:#ffd23f">Netflix</span></h1>
<div class="a" style="left:900px;top:70px">${ball}</div>
<div class="a" style="left:850px;top:250px;display:flex;flex-direction:column;gap:22px">
  <div class="yr">2030</div>
  <div class="yr">2034</div>
</div>
<div class="a" style="left:850px;top:540px;font-size:28px;font-weight:700;color:#bfe3d2">US rights, per reports</div>`;

(async () => {
  let puppeteer, launch = { headless: true, args: ['--no-sandbox'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('../node_modules/puppeteer');
  const browser = await puppeteer.launch(launch);
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent('<!doctype html><meta charset="utf-8">' + html, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
  await browser.close();
  console.log(out, fs.statSync(out).size);
})();
