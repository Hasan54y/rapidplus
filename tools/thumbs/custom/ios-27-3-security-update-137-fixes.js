// Hand-built thumbnail for blog/ios-27-3-security-update-137-fixes (not made from data.js).
//   node tools/thumbs/custom/ios-27-3-security-update-137-fixes.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'ios-27-3-security-update-137-fixes.jpg'));
const apple = require('../logos.js').s('apple', 96).replace(/fill="#[0-9a-fA-F]+"/, 'fill="#ffffff"');

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d3b2e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
</style>
<div class="a" style="left:80px;top:70px">${apple}</div>
<h1 class="a" style="left:80px;top:205px;font-size:112px">Update<br>your <span style="color:#4ade80">iPhone</span></h1>
<div class="a" style="left:84px;top:470px;font-size:34px;font-weight:700;color:#a7f3d0">iOS 27.3 security fixes</div>
<div class="a" style="left:760px;top:95px;width:360px;height:440px;border-radius:44px;background:#fff;color:#0d3b2e;display:flex;flex-direction:column;align-items:center;justify-content:center">
  <svg viewBox="0 0 24 24" width="92" height="92"><path fill="#16a34a" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5z"/><path d="M8 12.2l2.8 2.8L16.5 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <div style="font-size:170px;font-weight:900;letter-spacing:-8px;line-height:1;margin-top:10px">137</div>
  <div style="font-size:40px;font-weight:800;margin-top:4px">flaws fixed</div>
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
