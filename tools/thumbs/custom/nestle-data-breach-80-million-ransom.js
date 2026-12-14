// Hand-built thumbnail for blog/nestle-data-breach-80-million-ransom (not made from data.js).
//   node tools/thumbs/custom/nestle-data-breach-80-million-ransom.js [out.jpg]
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'nestle-data-breach-80-million-ransom.jpg'));

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#4a0d18;color:#fff}
.a{position:absolute}
</style>
<div class="a" style="left:70px;top:95px;width:500px;height:440px;border-radius:30px;background:#fff;color:#1b1b22;padding:44px 46px;transform:rotate(-3deg);box-shadow:0 24px 50px rgba(0,0,0,.4)">
  <div style="display:inline-block;background:#e11d2e;color:#fff;font-weight:800;font-size:28px;letter-spacing:3px;padding:10px 20px;border-radius:10px">RANSOM DEMAND</div>
  <div style="font-weight:900;font-size:150px;letter-spacing:-6px;line-height:1;margin-top:50px;color:#b3121f">$80M</div>
  <div style="font-weight:700;font-size:34px;margin-top:44px;color:#4b4b57">Deadline: Dec. 26</div>
</div>
<h1 class="a" style="left:640px;top:120px;font-weight:900;font-size:120px;letter-spacing:-4px;line-height:1.02">Nestl&eacute;<br><span style="color:#ffb4bd">hacked</span></h1>
<div class="a" style="left:646px;top:410px;font-weight:700;font-size:34px;line-height:1.3;color:#ffd6db">Employee, consumer and<br>partner data accessed</div>
`;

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
