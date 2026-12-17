// Hand-built thumbnail for blog/google-ftc-1-billion-gemini-kids-settlement (not made from data.js).
//   node tools/thumbs/custom/google-ftc-1-billion-gemini-kids-settlement.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'google-ftc-1-billion-gemini-kids-settlement.jpg'));
const logos = require('../logos.js');
const google = logos.s('google', 112).replace(/fill="#[0-9A-Fa-f]+"/, 'fill="#ffffff"');
const gemini = logos.s('googlegemini', 96);

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#3b0d4f;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<div class="a" style="left:72px;top:56px">${google}</div>
<h1 class="a" style="left:72px;top:212px;font-size:112px">Gemini<br><span style="color:#ffc94d">off switch</span></h1>
<div class="a" style="left:76px;top:482px;font-size:36px;font-weight:700;color:#e4cdf0">$1 billion FTC settlement</div>
<div class="a" style="left:740px;top:120px;width:390px;height:390px;border-radius:40px;background:#fff;color:#1b1b22;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">
  ${gemini}
  <div style="width:220px;height:116px;border-radius:58px;background:#d6d6de;position:relative">
    <div style="position:absolute;left:10px;top:10px;width:96px;height:96px;border-radius:50%;background:#fff;box-shadow:0 4px 10px rgba(0,0,0,.25)"></div>
  </div>
  <div style="font-size:44px;font-weight:900;letter-spacing:2px;color:#5b5b66">KIDS: OFF</div>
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
