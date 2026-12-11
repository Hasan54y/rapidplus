// Hand-built thumbnail for blog/state-unemployment-sites-ai-cyberattacks (not made from data.js).
//   node tools/thumbs/custom/state-unemployment-sites-ai-cyberattacks.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'state-unemployment-sites-ai-cyberattacks.jpg'));
const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d2b26;color:#fff}
.a{position:absolute}
</style>
<div class="a" style="left:64px;top:105px;width:520px;height:420px;border-radius:26px;background:#fff;color:#14201d;overflow:hidden">
  <div style="height:58px;background:#e5ebe9;display:flex;align-items:center;gap:12px;padding:0 24px">
    <i style="width:18px;height:18px;border-radius:50%;background:#f87171"></i><i style="width:18px;height:18px;border-radius:50%;background:#fbbf24"></i><i style="width:18px;height:18px;border-radius:50%;background:#34d399"></i>
  </div>
  <div style="padding:34px 40px">
    <div style="font-size:34px;font-weight:800;line-height:1.15">Unemployment<br>benefits portal</div>
    <div style="margin-top:34px;display:flex;align-items:center;gap:18px;background:#fee2e2;border:4px solid #dc2626;border-radius:18px;padding:22px 26px">
      <svg width="64" height="64" viewBox="0 0 24 24"><path fill="#dc2626" d="M12 2 1 21h22L12 2zm0 6 1 .9-.4 6.3h-1.2L11 8.9 12 8zm0 9.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z"/></svg>
      <div style="font-size:58px;font-weight:900;color:#dc2626;letter-spacing:1px">OFFLINE</div>
    </div>
    <div style="margin-top:28px;font-size:24px;font-weight:700;color:#5b6b67">Cybersecurity incident</div>
  </div>
</div>
<div class="a" style="left:660px;top:92px;font-size:200px;font-weight:900;letter-spacing:-8px;line-height:1;color:#fbbf24">17</div>
<div class="a" style="left:664px;top:300px;font-size:76px;font-weight:900;letter-spacing:-2.5px;line-height:1.02">states'<br>jobless sites<br><span style="color:#fbbf24">targeted</span></div>`;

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
