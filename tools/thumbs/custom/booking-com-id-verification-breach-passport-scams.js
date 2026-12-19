// Hand-built thumbnail for blog/booking-com-id-verification-breach-passport-scams (not made from data.js).
//   node tools/thumbs/custom/booking-com-id-verification-breach-passport-scams.js [out.jpg]
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'booking-com-id-verification-breach-passport-scams.jpg'));
const logo = require('../logos.js').s('bookingdotcom', 96);

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#003580;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
</style>
<div class="a" style="left:70px;top:64px;display:flex;align-items:center;gap:22px">
  <div style="width:96px;height:96px;border-radius:20px;background:#fff;display:grid;place-items:center;overflow:hidden">${logo.replace('fill="#003A9A"','fill="#003A9A" style="display:block"')}</div>
  <div style="font-size:44px;font-weight:800;letter-spacing:-1px">Booking.com</div>
</div>
<h1 class="a" style="left:70px;top:230px;font-size:112px">ID scans<br><span style="color:#febb02">at risk</span></h1>
<div class="a" style="left:72px;top:500px;font-size:30px;font-weight:600;color:#bcd0f0">Breach at an outside ID check vendor</div>
<!-- passport -->
<div class="a" style="left:770px;top:90px;width:330px;height:450px;border-radius:26px;background:#0b1f44;border:6px solid #febb02;transform:rotate(-6deg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px">
  <div style="font-size:40px;font-weight:800;letter-spacing:8px;color:#febb02">PASSPORT</div>
  <svg width="130" height="130" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#febb02" stroke-width="5"/><ellipse cx="50" cy="50" rx="20" ry="44" fill="none" stroke="#febb02" stroke-width="4"/><line x1="6" y1="50" x2="94" y2="50" stroke="#febb02" stroke-width="4"/><path d="M14 30h72M14 70h72" stroke="#febb02" stroke-width="3"/></svg>
</div>
<div class="a" style="left:690px;top:300px;padding:14px 30px;border:8px solid #e11d2e;border-radius:16px;color:#e11d2e;background:#fff;font-size:64px;font-weight:900;letter-spacing:3px;transform:rotate(-14deg);box-shadow:0 20px 40px rgba(0,0,0,.35)">EXPOSED</div>`;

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
