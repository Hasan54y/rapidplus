// Hand-built thumbnail for blog/ftc-chairman-impersonator-scam-mail-cash-shoebox (not made from data.js).
//   node tools/thumbs/custom/ftc-chairman-impersonator-scam-mail-cash-shoebox.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'ftc-chairman-impersonator-scam-mail-cash-shoebox.jpg'));

const bill = (x, y, r) => `<div class="a" style="left:${x}px;top:${y}px;width:230px;height:104px;border-radius:10px;background:#7fbf72;border:6px solid #4f8f45;transform:rotate(${r}deg);display:grid;place-items:center">
  <div style="width:62px;height:62px;border-radius:50%;background:#4f8f45;color:#dff2d8;font-weight:900;font-size:44px;display:grid;place-items:center">$</div></div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#1d2440;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
${bill(92, 150, -14)}${bill(250, 128, 10)}${bill(170, 170, 3)}
<div class="a" style="left:70px;top:250px;width:440px;height:260px;background:#c8935a;border-radius:10px"></div>
<div class="a" style="left:70px;top:250px;width:440px;height:46px;background:#b07c46;border-radius:10px 10px 0 0"></div>
<div class="a" style="left:270px;top:250px;width:40px;height:260px;background:#d9d2c3;opacity:.9"></div>
<div class="a" style="left:96px;top:330px;width:390px;height:120px;border:12px solid #ef4444;border-radius:16px;transform:rotate(-10deg);display:grid;place-items:center;background:rgba(29,36,64,.92)">
  <div style="font-weight:900;font-size:84px;color:#ef4444;letter-spacing:4px">SCAM</div>
</div>
<h1 class="a" style="left:600px;top:150px;font-size:112px">Never<br>mail<br><span style="color:#facc15">cash</span></h1>
<div class="a" style="left:604px;top:500px;font-size:34px;font-weight:700;color:#c7cdea">Fake FTC chairman calls</div>`;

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
