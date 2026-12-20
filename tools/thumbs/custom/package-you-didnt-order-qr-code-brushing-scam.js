// Hand-built thumbnail for blog/package-you-didnt-order-qr-code-brushing-scam (not made from data.js).
//   node tools/thumbs/custom/package-you-didnt-order-qr-code-brushing-scam.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'package-you-didnt-order-qr-code-brushing-scam.jpg'));

// decorative QR-style pattern (not a scannable code)
const N = 21, cell = 10;
let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const finder = (x, y) => `<rect x="${x}" y="${y}" width="70" height="70" fill="#111"/><rect x="${x + 10}" y="${y + 10}" width="50" height="50" fill="#fff"/><rect x="${x + 20}" y="${y + 20}" width="30" height="30" fill="#111"/>`;
let cells = '';
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
  const inF = (r < 8 && c < 8) || (r < 8 && c > N - 9) || (r > N - 9 && c < 8);
  if (!inF && rnd() > 0.52) cells += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="#111"/>`;
}
const qr = `<svg viewBox="0 0 210 210" width="210" height="210" shape-rendering="crispEdges">${cells}${finder(0, 0)}${finder(140, 0)}${finder(0, 140)}</svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#16295a;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<!-- box -->
<div class="a" style="left:70px;top:300px;width:440px;height:260px;background:#c8935a;border-radius:14px"></div>
<div class="a" style="left:70px;top:300px;width:440px;height:44px;background:#b07d48;border-radius:14px 14px 0 0"></div>
<div class="a" style="left:262px;top:300px;width:56px;height:260px;background:#e6c79c"></div>
<!-- card with QR coming out of the box -->
<div class="a" style="left:150px;top:70px;width:280px;height:300px;background:#fff;border-radius:20px;transform:rotate(-6deg);display:flex;flex-direction:column;align-items:center;padding-top:26px;box-shadow:0 18px 40px rgba(0,0,0,.35)">
  ${qr}
  <div style="color:#16295a;font-weight:800;font-size:24px;margin-top:12px">Scan to see sender</div>
</div>
<!-- warning label -->
<div class="a" style="left:120px;top:420px;width:340px;height:86px;background:#e11d2e;border:6px solid #fff;border-radius:14px;transform:rotate(4deg);display:grid;place-items:center">
  <div style="font-weight:900;font-size:46px;letter-spacing:1px;white-space:nowrap">DON'T SCAN</div>
</div>
<!-- text right -->
<div class="a" style="left:610px;top:150px;width:540px">
  <div style="font-weight:700;font-size:32px;color:#9fb7ff">Package you didn't order?</div>
  <h1 style="font-size:116px;margin-top:22px">Skip the<br><span style="color:#ffb020">QR code</span></h1>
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
