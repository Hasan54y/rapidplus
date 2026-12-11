// Hand-built thumbnail for blog/seasonal-holiday-job-scams-ftc-warning (not made from data.js).
//   node tools/thumbs/custom/seasonal-holiday-job-scams-ftc-warning.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'seasonal-holiday-job-scams-ftc-warning.jpg'));

const field = (label, bad) => `<div style="margin-top:16px">
  <div style="font-size:22px;font-weight:700;color:${bad ? '#dc2626' : '#475569'}">${label}</div>
  <div style="margin-top:6px;height:50px;border-radius:12px;border:3px solid ${bad ? '#dc2626' : '#cbd5e1'};background:${bad ? '#fef2f2' : '#f8fafc'}"></div>
</div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#1d3a8a;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-4px;line-height:.98;font-size:132px}
</style>
<h1 class="a" style="left:70px;top:92px">Fake<br><span style="color:#fdba74">holiday</span><br>jobs</h1>
<div class="a" style="left:74px;top:518px;font-size:32px;font-weight:700;color:#bfdbfe">FTC warning for job seekers</div>
<div class="a" style="left:680px;top:58px;width:450px;height:514px;border-radius:30px;background:#fff;color:#0f172a;padding:36px 40px;transform:rotate(2deg)">
  <div style="display:inline-block;background:#1d3a8a;color:#fff;font-size:20px;font-weight:800;padding:7px 14px;border-radius:9px;letter-spacing:1px">NOW HIRING</div>
  <div style="font-size:40px;font-weight:900;margin-top:16px;line-height:1.1;letter-spacing:-1px">Holiday help wanted</div>
  ${field('Social Security number', true)}
  ${field('Bank account number', true)}
</div>
<div class="a" style="left:735px;top:432px;width:330px;height:120px;border:12px solid #dc2626;border-radius:20px;display:grid;place-items:center;transform:rotate(-8deg);background:rgba(255,255,255,.92)">
  <div style="font-weight:900;font-size:84px;color:#dc2626;letter-spacing:6px">SCAM</div>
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
