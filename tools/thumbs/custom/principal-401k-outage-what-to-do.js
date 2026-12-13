// Hand-built thumbnail for blog/principal-401k-outage-what-to-do (not made from data.js).
//   node tools/thumbs/custom/principal-401k-outage-what-to-do.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'principal-401k-outage-what-to-do.jpg'));

const lock = (size) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><path d="M18 28v-8a14 14 0 0 1 28 0v8" fill="none" stroke="#1e3a8a" stroke-width="7" stroke-linecap="round"/><rect x="10" y="27" width="44" height="32" rx="7" fill="#1e3a8a"/><circle cx="32" cy="41" r="5" fill="#fbbf24"/><rect x="29.5" y="42" width="5" height="9" rx="2" fill="#fbbf24"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#1e40af;color:#fff}
h1{font-weight:900;letter-spacing:-4px;line-height:1;font-size:132px;text-align:center;position:absolute;left:0;right:0;top:64px}
.card{position:absolute;left:230px;top:262px;width:740px;height:220px;border-radius:32px;background:#fff;display:flex;align-items:center;gap:40px;padding:0 56px}
.bar{height:26px;border-radius:13px;background:#e2e8f0}
.sub{position:absolute;left:0;right:0;top:530px;text-align:center;font-size:34px;font-weight:700;color:#bfdbfe}
</style>
<h1>401(k) <span style="color:#fbbf24">locked</span> out</h1>
<div class="card">
  <div style="width:140px;height:140px;border-radius:28px;background:#dbeafe;display:grid;place-items:center">${lock(100)}</div>
  <div style="flex:1">
    <div class="bar" style="width:300px;margin-bottom:22px"></div>
    <div style="font-size:50px;font-weight:900;color:#dc2626;letter-spacing:-1px;line-height:1.05">Account access<br>offline</div>
  </div>
</div>
<div class="sub">Principal Financial outage since Dec. 3</div>`;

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
