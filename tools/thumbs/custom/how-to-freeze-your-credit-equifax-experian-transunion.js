// Hand-built thumbnail for blog/how-to-freeze-your-credit-equifax-experian-transunion (not made from data.js).
//   node tools/thumbs/custom/how-to-freeze-your-credit-equifax-experian-transunion.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'how-to-freeze-your-credit-equifax-experian-transunion.jpg'));

const flake = (size, c) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round">
  ${[0, 60, 120].map((r) => `<g transform="rotate(${r} 50 50)"><path d="M50 8v84"/><path d="M50 22l-11-10M50 22l11-10M50 78l-11 10M50 78l11 10"/></g>`).join('')}
</svg>`;

const base = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,system-ui,sans-serif}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
.a{position:absolute}
.bar{height:22px;border-radius:11px;background:#d6e2ea}`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>${base}
body{background:#0c2233;color:#fff}
</style>
<div class="a" style="left:80px;top:110px;width:440px;height:410px;border-radius:30px;background:#fff;color:#0c2233;padding:42px 44px">
  <div style="font-size:30px;font-weight:800;letter-spacing:1px;color:#4b6475">CREDIT REPORT</div>
  <div class="bar" style="width:300px;margin-top:34px"></div>
  <div class="bar" style="width:240px;margin-top:20px"></div>
  <div class="bar" style="width:280px;margin-top:20px"></div>
  <div class="bar" style="width:200px;margin-top:20px"></div>
</div>
<div class="a" style="left:300px;top:300px;width:250px;height:250px;border-radius:50%;background:#38bdf8;display:grid;place-items:center;border:14px solid #0c2233">
  ${flake(150, '#ffffff')}
</div>
<h1 class="a" style="left:620px;top:150px;font-size:116px">Freeze<br>your<br><span style="color:#38bdf8">credit</span></h1>
<div class="a" style="left:626px;top:520px;font-size:34px;font-weight:700;color:#9fd8f5">Free at all 3 bureaus</div>`;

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
