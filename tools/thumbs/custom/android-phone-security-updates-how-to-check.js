// Hand-built thumbnail for blog/android-phone-security-updates-how-to-check (not made from data.js).
//   node tools/thumbs/custom/android-phone-security-updates-how-to-check.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'android-phone-security-updates-how-to-check.jpg'));
const logos = require('../logos.js');
const android = logos.s('android', 100);

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#2a1038;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1;font-size:92px}
.row{display:flex;justify-content:space-between;align-items:center;padding:26px 0;border-top:2px solid #ece6f0}
.lab{font-size:30px;font-weight:700;color:#2a1038}
.pill{font-size:24px;font-weight:800;letter-spacing:1px;padding:10px 18px;border-radius:12px}
</style>
<div class="a" style="left:70px;top:56px">${android}</div>
<h1 class="a" style="left:66px;top:190px">Check<br>your<br><span style="color:#3DDC84">patch</span><br>date</h1>
<div class="a" style="left:560px;top:120px;width:580px;background:#fff;border-radius:30px;padding:34px 40px 14px">
  <div style="font-size:26px;font-weight:800;color:#8a7a96;letter-spacing:2px;margin-bottom:22px">ANDROID VERSION</div>
  <div class="row"><span class="lab">Security update</span><span class="pill" style="background:#fde2e2;color:#c81e1e">ENDED</span></div>
  <div class="row"><span class="lab">Play system update</span><span class="pill" style="background:#d9f7e6;color:#13824a">STILL ON</span></div>
</div>
<div class="a" style="left:560px;top:460px;width:580px;font-size:30px;font-weight:700;color:#d9c8e6;line-height:1.35">Samsung dropped the Galaxy A04, A04e and M04</div>`;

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
