// Hand-built thumbnail for blog/google-holiday-scam-advisory-december-2026 (not made from data.js).
//   node tools/thumbs/custom/google-holiday-scam-advisory-december-2026.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'google-holiday-scam-advisory-december-2026.jpg'));
const logos = require('../logos.js');
const g = logos.s('google', 64, '#ffffff');

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#1e1450;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-4px;line-height:1;font-size:112px;text-align:center;width:1200px}
</style>
<div class="a" style="left:0;top:50px;width:1200px;display:flex;justify-content:center;align-items:center;gap:20px">
  ${g}<span style="font-size:34px;font-weight:700;color:#c7c2ee">Scam advisory</span>
</div>
<h1 class="a" style="left:0;top:140px"><span style="color:#5eead4">5</span> holiday scams</h1>
<div class="a" style="left:250px;top:310px;width:700px;height:200px;border-radius:30px;background:#fff;color:#17123a;padding:34px 44px">
  <div style="font-size:30px;font-weight:700;color:#6b6890">Your verification code</div>
  <div style="font-size:92px;font-weight:900;letter-spacing:10px;margin-top:6px">482 913</div>
</div>
<div class="a" style="left:600px;top:478px;padding:10px 26px;border:9px solid #e11d2e;border-radius:16px;color:#e11d2e;background:#fff;font-size:56px;font-weight:900;letter-spacing:2px;transform:rotate(-8deg)">NEVER SHARE</div>`;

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
