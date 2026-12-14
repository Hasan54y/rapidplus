// Hand-built thumbnail for blog/abbott-cologuard-data-breach-letters (not made from data.js).
//   node tools/thumbs/custom/abbott-cologuard-data-breach-letters.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'abbott-cologuard-data-breach-letters.jpg'));
const logos = require('../logos.js');
const abbott = logos.s("abbott", 100).replace(/fill="#[0-9A-Fa-f]+"/, 'fill="#ffffff"');

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#2b1a5e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
</style>
<div class="a" style="left:0;right:0;top:38px;display:flex;justify-content:center;align-items:center;gap:20px">
  ${abbott}
</div>
<div class="a" style="left:330px;top:170px;width:540px;height:250px;background:#fff;border-radius:22px;overflow:hidden">
  <svg class="a" style="left:0;top:0" width="540" height="250" viewBox="0 0 540 250"><path d="M0 0 L270 140 L540 0" fill="none" stroke="#d6d0ea" stroke-width="10"/></svg>
  <div class="a" style="left:80px;top:136px;width:380px;height:80px;border-radius:14px;background:#e11d48;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-size:38px;font-weight:900;letter-spacing:2px">BREACH NOTICE</div>
</div>
<h1 class="a" style="left:0;right:0;top:452px;text-align:center;font-size:104px">Cologuard <span style="color:#fbbf24">data stolen</span></h1>
`;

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
