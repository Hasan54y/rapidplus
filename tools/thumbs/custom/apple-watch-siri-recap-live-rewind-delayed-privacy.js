// Hand-built thumbnail for blog/apple-watch-siri-recap-live-rewind-delayed-privacy (not made from data.js).
//   node tools/thumbs/custom/apple-watch-siri-recap-live-rewind-delayed-privacy.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'apple-watch-siri-recap-live-rewind-delayed-privacy.jpg'));
const apple = require('../logos.js').s('apple', 92).replace('fill="#000000"', 'fill="#ffffff"');

const mic = `<svg viewBox="0 0 24 24" width="150" height="150" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="#ffffff"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path d="M8.5 21h7"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#b3261e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:112px}
</style>
<!-- watch: strap, case, crown -->
<div class="a" style="left:150px;top:0;width:220px;height:630px;background:#7a1610;border-radius:30px"></div>
<div class="a" style="left:92px;top:125px;width:336px;height:390px;border-radius:84px;background:#1c1c1e;border:10px solid #2c2c2e"></div>
<div class="a" style="left:428px;top:250px;width:26px;height:78px;border-radius:10px;background:#3a3a3c"></div>
<div class="a" style="left:428px;top:350px;width:14px;height:60px;border-radius:7px;background:#3a3a3c"></div>
<div class="a" style="left:122px;top:155px;width:276px;height:330px;border-radius:62px;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
  <div style="position:relative;width:170px;height:170px;border-radius:50%;background:#3a3a3c;display:grid;place-items:center">
    ${mic}
    <div style="position:absolute;left:10px;top:78px;width:150px;height:14px;background:#ff453a;border-radius:7px;transform:rotate(-45deg)"></div>
  </div>
  <div style="font-weight:800;font-size:34px;letter-spacing:3px;color:#ffd60a">PAUSED</div>
</div>
<div class="a" style="left:560px;top:48px">${apple}</div>
<h1 class="a" style="left:556px;top:168px">Listening<br>watch<br><span style="color:#ffd60a">delayed</span></h1>
<div class="a" style="left:562px;top:530px;font-size:32px;font-weight:700;opacity:.92">Siri Recap and Live Rewind</div>`;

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
