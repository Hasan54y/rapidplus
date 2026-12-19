// Hand-built thumbnail for blog/govee-smart-home-flaw-37-million-devices (not made from data.js).
//   node tools/thumbs/custom/govee-smart-home-flaw-37-million-devices.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'govee-smart-home-flaw-37-million-devices.jpg'));

const key = `<svg viewBox="0 0 520 200" width="520" height="200">
  <circle cx="100" cy="100" r="86" fill="#facc15"/>
  <circle cx="100" cy="100" r="34" fill="#0c2a24"/>
  <rect x="170" y="78" width="330" height="44" rx="10" fill="#facc15"/>
  <rect x="420" y="118" width="34" height="54" rx="6" fill="#facc15"/>
  <rect x="352" y="118" width="34" height="38" rx="6" fill="#facc15"/>
</svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0c2a24;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-4px;line-height:.95}
</style>
<div class="a" style="left:70px;top:70px;font-size:40px;font-weight:800;letter-spacing:-1px;color:#bbf7d0">Govee smart home flaw</div>
<h1 class="a" style="left:66px;top:150px;font-size:210px;color:#facc15">37.6M</h1>
<h1 class="a" style="left:70px;top:370px;font-size:96px;letter-spacing:-3px">devices<br>exposed</h1>
<div class="a" style="left:640px;top:350px">${key}</div>
<div class="a" style="left:760px;top:250px;transform:rotate(-8deg);background:#fff;color:#0c2a24;border-radius:18px;padding:16px 30px;font-size:44px;font-weight:900;box-shadow:0 14px 30px rgba(0,0,0,.35)">"GoveeHome"</div>`;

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
