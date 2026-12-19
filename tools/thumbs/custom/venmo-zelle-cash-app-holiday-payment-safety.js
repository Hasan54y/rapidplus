// Hand-built thumbnail for blog/venmo-zelle-cash-app-holiday-payment-safety (not made from data.js).
//   node tools/thumbs/custom/venmo-zelle-cash-app-holiday-payment-safety.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'venmo-zelle-cash-app-holiday-payment-safety.jpg'));
const logos = require('../logos.js');
const tile = (name) => `<div class="tile">${logos.s(name, 62)}</div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#6b1d1d;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:104px}
.tile{width:92px;height:92px;border-radius:22px;background:#fff;display:grid;place-items:center}
.card{background:#fff;color:#2a1212;border-radius:30px;padding:34px 40px;width:440px}
.btn{margin-top:26px;height:86px;border-radius:44px;background:#1f2937;color:#fff;font-size:40px;font-weight:800;display:grid;place-items:center}
.tag{background:#dc2626;color:#fff;font-weight:900;font-size:50px;letter-spacing:2px;padding:14px 30px;border-radius:16px;border:6px solid #fff;transform:rotate(-8deg)}
</style>
<div class="a" style="left:72px;top:70px;display:flex;gap:22px">${tile('venmo')}${tile('zelle')}${tile('cashapp')}</div>
<h1 class="a" style="left:72px;top:210px">Like<br>sending<br><span style="color:#fde047">cash</span></h1>
<div class="a card" style="left:688px;top:150px">
  <div style="font-size:26px;font-weight:700;color:#7a5a5a">To: stranger online</div>
  <div style="font-size:44px;font-weight:800;margin-top:10px">Gift payment</div>
  <div class="btn">Send</div>
</div>
<div class="a tag" style="left:790px;top:420px">NO UNDO</div>`;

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
