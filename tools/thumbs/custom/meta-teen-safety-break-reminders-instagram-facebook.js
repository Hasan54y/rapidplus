// Hand-built thumbnail for blog/meta-teen-safety-break-reminders-instagram-facebook (not made from data.js).
//   node tools/thumbs/custom/meta-teen-safety-break-reminders-instagram-facebook.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'meta-teen-safety-break-reminders-instagram-facebook.jpg'));
const logos = require('../logos.js');
const meta = logos.s('meta', 96, '#ffffff');

// progress ring: 15 of 60 minutes
const R = 150, C = 2 * Math.PI * R;
const ring = `<svg width="380" height="380" viewBox="0 0 380 380">
  <circle cx="190" cy="190" r="${R}" fill="none" stroke="#1d5747" stroke-width="34"/>
  <circle cx="190" cy="190" r="${R}" fill="none" stroke="#facc15" stroke-width="34" stroke-linecap="round"
    stroke-dasharray="${C * 0.25} ${C}" transform="rotate(-90 190 190)"/>
</svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0b3b2e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:112px}
</style>
<div class="a" style="left:76px;top:70px;display:flex;align-items:center;gap:20px">${meta}<span style="font-size:52px;font-weight:800;letter-spacing:-1px">Meta</span></div>
<h1 class="a" style="left:72px;top:205px">Teen<br>scroll<br><span style="color:#facc15">breaks</span></h1>
<div class="a" style="left:76px;top:552px;font-size:30px;font-weight:700;color:#bfe3d6">Instagram and Facebook, US teens</div>
<div class="a" style="left:740px;top:120px;width:380px;height:380px">${ring}
  <div class="a" style="inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <div style="font-size:150px;font-weight:900;letter-spacing:-6px;line-height:1">15</div>
    <div style="font-size:44px;font-weight:800;color:#facc15;margin-top:4px">minutes</div>
  </div>
</div>`;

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
