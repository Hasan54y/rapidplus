// Hand-built thumbnail for blog/airtag-find-hub-lost-luggage-airline (not made from data.js).
//   node tools/thumbs/custom/airtag-find-hub-lost-luggage-airline.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'airtag-find-hub-lost-luggage-airline.jpg'));
const L = require('../logos.js');

const pin = `<svg viewBox="0 0 24 24" width="118" height="118"><path fill="#ef4444" d="M12 1.5a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8z"/><circle cx="12" cy="9.5" r="3.2" fill="#fff"/></svg>`;
const link = `<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="#2a1240" stroke-width="2.6" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#2a1240;color:#fff}
.a{position:absolute}
h1{font-weight:900;font-size:112px;letter-spacing:-4px;line-height:1}
</style>
<!-- suitcase -->
<div class="a" style="left:150px;top:96px;width:150px;height:70px;border:22px solid #fbbf24;border-bottom:none;border-radius:28px 28px 0 0"></div>
<div class="a" style="left:80px;top:160px;width:290px;height:330px;border-radius:40px;background:#fbbf24"></div>
<div class="a" style="left:140px;top:160px;width:22px;height:330px;background:#f59e0b"></div>
<div class="a" style="left:288px;top:160px;width:22px;height:330px;background:#f59e0b"></div>
<div class="a" style="left:120px;top:490px;width:46px;height:30px;border-radius:0 0 14px 14px;background:#4c2a63"></div>
<div class="a" style="left:284px;top:490px;width:46px;height:30px;border-radius:0 0 14px 14px;background:#4c2a63"></div>
<div class="a" style="left:300px;top:70px">${pin}</div>
<!-- link chip -->
<div class="a" style="left:60px;top:540px;height:62px;padding:0 26px 0 18px;border-radius:31px;background:#fff;color:#2a1240;display:flex;align-items:center;gap:12px;font-weight:800;font-size:30px">${link}<span>Link to airline <span style="color:#7c3aed">· 7 days</span></span></div>
<!-- text -->
<div class="a" style="left:520px;top:92px;display:flex;align-items:center;gap:34px">${L.s('apple', 76, '#ffffff')}${L.s('google', 70, '#ffffff')}</div>
<h1 class="a" style="left:516px;top:214px">Find your<br>lost <span style="color:#fbbf24">bag</span></h1>
<div class="a" style="left:522px;top:470px;font-size:34px;font-weight:600;color:#d8c8ea">AirTag and Find Hub tags</div>`;

(async () => {
  let puppeteer, launch = { headless: true, args: ['--no-sandbox'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('../node_modules/puppeteer');
  const browser = await puppeteer.launch(launch);
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent('<!doctype html><meta charset="utf-8">' + html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
  await browser.close();
  console.log(out, fs.statSync(out).size);
})();
