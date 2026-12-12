// Hand-built thumbnail for blog/quick-share-airdrop-android-iphone-70-devices (not made from data.js).
//   node tools/thumbs/custom/quick-share-airdrop-android-iphone-70-devices.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'quick-share-airdrop-android-iphone-70-devices.jpg'));
const logos = require('../logos.js');
const android = logos.s('android', 150);

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#16161d;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:104px}
</style>
<div class="a" style="left:80px;top:70px">${android}</div>
<h1 class="a" style="left:76px;top:250px">AirDrop<br>now on<br><span style="color:#3DDC84">Android</span></h1>
<div class="a" style="left:720px;top:95px;width:400px;height:440px;border-radius:40px;background:#3DDC84;color:#0d2a18;display:flex;flex-direction:column;align-items:center;justify-content:center">
  <div style="font-weight:900;font-size:200px;letter-spacing:-8px;line-height:1">70+</div>
  <div style="font-weight:800;font-size:34px;margin-top:14px">phones and tablets</div>
</div>
<div class="a" style="left:722px;top:560px;width:400px;text-align:center;font-weight:700;font-size:26px;color:#a1a1aa">via Quick Share</div>`;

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
