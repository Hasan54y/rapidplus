// Hand-built thumbnail for blog/public-wifi-safety-airports-hotels-holiday-travel (not made from data.js).
//   node tools/thumbs/custom/public-wifi-safety-airports-hotels-holiday-travel.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'public-wifi-safety-airports-hotels-holiday-travel.jpg'));

const wifi = (size, c) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0"/><path d="M5.5 12.4a10 10 0 0 1 13 0"/><path d="M9 15.9a5 5 0 0 1 6 0"/><circle cx="12" cy="19.6" r="1.3" fill="${c}" stroke="none"/></svg>`;

const row = (name, tag, tagBg) => `<div style="display:flex;align-items:center;gap:22px;padding:26px 30px">
  ${wifi(50, '#1c1917')}
  <div style="font-size:36px;font-weight:700;color:#1c1917;flex:1">${name}</div>
  ${tag ? `<div style="background:${tagBg};color:#fff;font-weight:900;font-size:26px;letter-spacing:1px;padding:8px 16px;border-radius:10px">${tag}</div>` : ''}
</div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#1c1917;color:#fff}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
.a{position:absolute}</style>
<div class="a" style="left:70px;top:150px;width:560px;border-radius:28px;background:#fff;overflow:hidden">
  <div style="padding:22px 30px;font-size:24px;font-weight:800;color:#78716c;letter-spacing:2px;background:#f5f5f4">WI-FI NETWORKS</div>
  ${row('Airport_Free_WiFi', 'REAL', '#16a34a')}
  <div style="height:2px;background:#e7e5e4;margin:0 30px"></div>
  ${row('Airport_Free_WIFI', 'FAKE', '#dc2626')}
</div>
<h1 class="a" style="left:700px;top:135px;font-size:120px">Spot<br><span style="color:#fb923c">fake</span><br>Wi-Fi</h1>
<div class="a" style="left:72px;top:470px;font-size:30px;font-weight:700;color:#fdba74">Holiday travel safety: airports and hotels</div>`;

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
