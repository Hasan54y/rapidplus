// Hand-built thumbnail for blog/chrome-159-update-236-security-fixes (not made from data.js).
//   node tools/thumbs/custom/chrome-159-update-236-security-fixes.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'chrome-159-update-236-security-fixes.jpg'));
const chrome = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(dir, 'logos', 'Google_Chrome_icon_February_2022.svg')).toString('base64');

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0e2a24;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
</style>
<h1 class="a" style="left:72px;top:70px;font-size:96px">Update<br>Chrome <span style="color:#5eead4">now</span></h1>
<div class="a" style="left:72px;top:300px;font-size:230px;font-weight:900;letter-spacing:-10px;line-height:1">236</div>
<div class="a" style="left:82px;top:520px;font-size:38px;font-weight:700;color:#a7d8cc">security fixes</div>
<div class="a" style="left:720px;top:95px;width:400px;height:400px;border-radius:50%;background:#fff;display:grid;place-items:center">
  <img src="${chrome}" style="width:330px;height:330px">
</div>
<div class="a" style="left:700px;top:455px;width:440px;height:92px;border-radius:46px;background:#e11d2e;display:flex;align-items:center;justify-content:center;gap:16px;font-size:44px;font-weight:900;letter-spacing:1px">
  <svg width="46" height="46" viewBox="0 0 24 24"><path fill="#fff" d="M12 2 1 21h22L12 2zm-1 7h2v6h-2V9zm0 8h2v2h-2v-2z"/></svg>22 CRITICAL
</div>`;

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
