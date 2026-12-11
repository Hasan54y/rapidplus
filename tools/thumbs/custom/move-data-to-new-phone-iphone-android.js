// Hand-built thumbnail for blog/move-data-to-new-phone-iphone-android (not made from data.js).
//   node tools/thumbs/custom/move-data-to-new-phone-iphone-android.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'move-data-to-new-phone-iphone-android.jpg'));
const logos = require('../logos.js');
const apple = logos.s('apple', 96).replace(/fill="#000000"/, 'fill="#1d1d1f"');
const android = logos.s('android', 104);

const phone = (logo, label) => `<div style="width:200px;height:340px;border-radius:36px;background:#fff;border:10px solid #1e1b2e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px">
  ${logo}
  <div style="font-size:24px;font-weight:800;color:#1e1b2e">${label}</div>
</div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#4c1d95;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:124px}
</style>
<h1 class="a" style="left:70px;top:90px">Move<br>your<br><span style="color:#fcd34d">data</span></h1>
<div class="a" style="left:74px;top:498px;font-size:30px;font-weight:700;color:#ddd6fe">iPhone and Android, step by step</div>
<div class="a" style="left:640px;top:110px;display:flex;align-items:center;gap:30px">
  ${phone(apple, 'Old')}
  <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="#fcd34d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 5l7 7-7 7"/></svg>
  ${phone(android, 'New')}
</div>
<div class="a" style="left:640px;top:488px;width:500px;height:28px;border-radius:14px;background:#2e1065;overflow:hidden">
  <div style="width:64%;height:100%;background:#fcd34d;border-radius:14px"></div>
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
