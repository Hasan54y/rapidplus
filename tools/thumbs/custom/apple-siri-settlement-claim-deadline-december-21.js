// Hand-built thumbnail for blog/apple-siri-settlement-claim-deadline-december-21 (not made from data.js).
//   node tools/thumbs/custom/apple-siri-settlement-claim-deadline-december-21.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'apple-siri-settlement-claim-deadline-december-21.jpg'));
const apple = require('../logos.js').s('apple', 96).replace(/fill="#[0-9a-fA-F]{6}"/, 'fill="#ffffff"');

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d3b2e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-4px;line-height:1.0;font-size:124px}
</style>
<div class="a" style="left:80px;top:70px">${apple}</div>
<h1 class="a" style="left:76px;top:200px">Siri<br><span style="color:#4ade80">payout</span><br>deadline</h1>
<div class="a" style="left:720px;top:80px;width:400px;height:400px;border-radius:36px;background:#fff;overflow:hidden">
  <div style="height:120px;background:#e11d2e;display:grid;place-items:center;font-weight:900;font-size:68px;letter-spacing:6px">DEC</div>
  <div style="height:280px;display:grid;place-items:center;color:#111;font-weight:900;font-size:230px;letter-spacing:-8px">21</div>
</div>
<div class="a" style="left:720px;top:510px;width:400px;text-align:center;color:#bbf7d0;font-weight:700;font-size:36px">$25 to $95 per iPhone</div>`;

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
