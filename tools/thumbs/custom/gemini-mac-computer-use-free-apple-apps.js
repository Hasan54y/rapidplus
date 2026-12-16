// Hand-built thumbnail for blog/gemini-mac-computer-use-free-apple-apps (not made from data.js).
//   node tools/thumbs/custom/fake-amazon-reviews.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'gemini-mac-computer-use-free-apple-apps.jpg'));
const data = (file, type) => `data:${type};base64,` + fs.readFileSync(path.join(dir, file)).toString('base64');
const logos = require('../logos.js');
const gem = logos.s('googlegemini', 300);

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#111018;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<div class="a" style="left:70px;top:120px;width:360px;height:360px;border-radius:80px;background:#1d1b2b;display:grid;place-items:center">${gem}</div>
<div class="a" style="left:70px;top:505px;width:360px;text-align:center;font-size:34px;font-weight:800;color:#c9bdf0">Gemini for Mac</div>
<h1 class="a" style="left:500px;top:96px;font-size:112px">Computer<br>use, now<br><span style="color:#b8a4f2">free</span></h1>
<div class="a" style="left:500px;top:470px;display:flex;align-items:center;gap:22px">
  <div style="font-size:34px;font-weight:700;color:#8b88a0;text-decoration:line-through;text-decoration-thickness:4px">Paid plans only</div>
  <div style="font-size:40px;font-weight:900;color:#111018;background:#b8a4f2;border-radius:16px;padding:10px 26px">$0</div>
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
