// Hand-built thumbnail for blog/passport-data-exposed-border-systems-six-countries (not made from data.js).
//   node tools/thumbs/custom/passport-data-exposed-border-systems-six-countries.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'passport-data-exposed-border-systems-six-countries.jpg'));

const bar = (w, c = '#c9ccd6') => `<div style="height:16px;width:${w}px;border-radius:8px;background:${c};margin-bottom:16px"></div>`;
const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#5a0f1c;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
</style>
<h1 class="a" style="left:0;width:1200px;text-align:center;top:58px;font-size:92px">Border systems <span style="color:#ffc94d">hacked</span></h1>
<div class="a" style="left:110px;top:218px;width:620px;height:350px;border-radius:26px;background:#f4f1ea;color:#1b1b22;padding:34px 38px;transform:rotate(-3deg)">
  <div style="font-size:26px;font-weight:800;letter-spacing:4px;color:#5a0f1c">PASSPORT</div>
  <div style="display:flex;gap:34px;margin-top:24px">
    <div style="width:170px;height:210px;border-radius:14px;background:#cfd3dc;position:relative;overflow:hidden">
      <div style="position:absolute;left:50px;top:36px;width:70px;height:70px;border-radius:50%;background:#9aa1b0"></div>
      <div style="position:absolute;left:22px;top:118px;width:126px;height:110px;border-radius:60px 60px 0 0;background:#9aa1b0"></div>
    </div>
    <div style="padding-top:12px">${bar(300)}${bar(240)}${bar(320, '#1b1b22')}${bar(200)}${bar(270, '#1b1b22')}${bar(180)}</div>
  </div>
</div>
<div class="a" style="left:300px;top:340px;padding:12px 34px;border:12px solid #e11d2e;border-radius:18px;color:#e11d2e;font-size:72px;font-weight:900;letter-spacing:4px;transform:rotate(-14deg);background:rgba(244,241,234,.85)">EXPOSED</div>
<div class="a" style="left:790px;top:200px;width:360px;text-align:center">
  <div style="font-size:230px;font-weight:900;line-height:.95;color:#ffc94d;letter-spacing:-8px">6</div>
  <div style="font-size:50px;font-weight:800;line-height:1.05">countries,<br>millions of<br>records</div>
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
