// Hand-built thumbnail for blog/meta-outage-instagram-facebook-whatsapp-december-2026 (not made from data.js).
//   node tools/thumbs/custom/meta-outage-instagram-facebook-whatsapp-december-2026.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'meta-outage-instagram-facebook-whatsapp-december-2026.jpg'));
const L = require('../logos.js');
const white = (n, s) => L.s(n, s).replace(/fill="#[0-9A-Fa-f]{6}"/, 'fill="#ffffff"');

const base = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,system-ui,sans-serif}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
.a{position:absolute}`;

const tile = (name, bg) => `<div style="position:relative;width:170px;height:170px;border-radius:40px;background:${bg};display:grid;place-items:center">
  ${white(name, 100)}
  <div style="position:absolute;right:-18px;top:-18px;width:66px;height:66px;border-radius:50%;background:#ef4444;border:6px solid #18181b;display:grid;place-items:center">
    <svg viewBox="0 0 24 24" width="30" height="30"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg></div>
</div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>${base}
body{background:#18181b;color:#fff}
</style>
<div class="a" style="left:0;right:0;top:56px;display:flex;justify-content:center;align-items:center;gap:22px">
  ${L.s('meta', 84)}<span style="font-size:58px;font-weight:800;letter-spacing:-1px">Meta</span>
</div>
<h1 class="a" style="left:0;right:0;top:160px;text-align:center;font-size:124px">Apps went <span style="color:#f87171">down</span></h1>
<div class="a" style="left:0;right:0;top:350px;display:flex;justify-content:center;gap:70px">
  ${tile('instagram', '#e1306c')}${tile('facebook', '#0866ff')}${tile('whatsapp', '#1faa59')}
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
