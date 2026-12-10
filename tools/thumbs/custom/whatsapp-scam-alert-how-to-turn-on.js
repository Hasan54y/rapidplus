// Hand-built thumbnail for blog/whatsapp-scam-alert-how-to-turn-on (not made from data.js).
//   node tools/thumbs/custom/whatsapp-scam-alert-how-to-turn-on.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'whatsapp-scam-alert-how-to-turn-on.jpg'));
const logos = require('../logos.js');
const wa = logos.s('whatsapp', 96, '#ffffff');
const tri = `<svg viewBox="0 0 24 24" width="92" height="92"><path fill="#e5243b" d="M12 2.2 23 21.3H1z"/><rect x="10.8" y="8.6" width="2.4" height="7" rx="1.2" fill="#fff"/><circle cx="12" cy="18.2" r="1.35" fill="#fff"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#075e54;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<div class="a" style="left:70px;top:95px;width:470px;height:440px;border-radius:34px;background:#fff;color:#111b21;padding:44px 40px;box-shadow:0 24px 50px rgba(0,0,0,.35)">
  ${tri}
  <div style="font-size:50px;font-weight:900;letter-spacing:-1.5px;margin-top:18px">Possible scam</div>
  <div style="font-size:28px;font-weight:600;color:#54656f;margin-top:10px">Message from an unknown sender</div>
  <div style="display:flex;gap:16px;margin-top:44px">
    <div style="flex:1;height:76px;border-radius:38px;background:#e5243b;color:#fff;font-size:30px;font-weight:800;display:grid;place-items:center">Block</div>
    <div style="flex:1;height:76px;border-radius:38px;background:#e9edef;color:#111b21;font-size:30px;font-weight:800;display:grid;place-items:center">Trust</div>
  </div>
</div>
<div class="a" style="left:620px;top:80px">${wa}</div>
<h1 class="a" style="left:620px;top:205px;font-size:112px">Turn on<br><span style="color:#ffd23f">Scam<br>Alert</span></h1>
<div class="a" style="left:624px;top:548px;font-size:30px;font-weight:700;color:#cdeee6">Off by default in WhatsApp</div>`;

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
