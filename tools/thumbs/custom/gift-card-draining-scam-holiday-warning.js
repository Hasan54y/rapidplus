// Hand-built thumbnail for blog/gift-card-draining-scam-holiday-warning (not made from data.js).
//   node tools/thumbs/custom/gift-card-draining-scam-holiday-warning.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'gift-card-draining-scam-holiday-warning.jpg'));

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d3b2e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<h1 class="a" style="left:72px;top:118px;font-size:112px">Gift card<br><span style="color:#ff6b5b">drained</span></h1>
<div class="a" style="left:76px;top:388px;font-size:34px;font-weight:700;color:#bfe6d6;width:470px;line-height:1.3">Check the PIN cover<br>before you buy</div>
<div class="a" style="left:640px;top:120px;width:480px;height:300px;border-radius:28px;background:#f4f1ea;color:#13241e;padding:36px 40px;transform:rotate(-5deg);box-shadow:0 24px 50px rgba(0,0,0,.4)">
  <div style="font-size:30px;font-weight:800;letter-spacing:4px;color:#0d3b2e">GIFT CARD</div>
  <div style="margin-top:34px;font-size:22px;font-weight:700;color:#6b7a74;letter-spacing:2px">BALANCE</div>
  <div style="font-size:96px;font-weight:900;letter-spacing:-3px;color:#e0392b;line-height:1">$0.00</div>
  <div class="a" style="right:40px;top:38px;width:150px;height:44px;border-radius:8px;background:repeating-linear-gradient(135deg,#a7a9a6 0 10px,#c9cbc7 10px 20px)"></div>
</div>
<div class="a" style="left:690px;top:470px;padding:14px 28px;border-radius:14px;background:#ff6b5b;color:#fff;font-size:34px;font-weight:900;letter-spacing:2px">PIN TAMPERED</div>`;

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
