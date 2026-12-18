// Hand-built thumbnail for blog/yotpo-breach-barnes-noble-ledger-order-phishing (not made from data.js).
//   node tools/thumbs/custom/yotpo-breach-barnes-noble-ledger-order-phishing.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'yotpo-breach-barnes-noble-ledger-order-phishing.jpg'));

const row = (label, value, tag, ok) => `<div class="row"><span class="lb">${label}</span><span class="val">${value}</span><span class="tag ${ok ? 'ok' : 'bad'}">${tag}</span></div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0d3b36;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1;font-size:104px;text-align:center;width:1200px;left:0;top:40px}
.card{left:170px;top:184px;width:860px;background:#fff;border-radius:26px;color:#15201e;padding:26px 40px 18px}
.hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:30px;color:#5b6b68;letter-spacing:2px;border-bottom:3px dashed #cfd8d6;padding-bottom:14px;margin-bottom:6px}
.row{display:flex;align-items:center;font-size:34px;padding:11px 0}
.lb{width:170px;font-weight:700;color:#6b7a77}
.val{flex:1;font-weight:800;filter:blur(0)}
.tag{font-weight:900;font-size:24px;letter-spacing:1.5px;padding:7px 16px;border-radius:10px}
.bad{background:#fde2e1;color:#d92d20}
.ok{background:#d9f5e3;color:#16833f}
</style>
<h1 class="a">Your order <span style="color:#fbbf24">leaked</span></h1>
<div class="a card">
  <div class="hd"><span>YOUR ORDER</span><span>RECEIPT</span></div>
  ${row('Name', 'Your name', 'EXPOSED')}
  ${row('Email', 'you@email.com', 'EXPOSED')}
  ${row('Item', 'What you bought', 'EXPOSED')}
  ${row('Card', '•••• ••••', 'SAFE', true)}
</div>
<div class="a" style="left:0;width:1200px;top:572px;text-align:center;font-size:30px;font-weight:700;color:#a7e3d8">Yotpo breach: Barnes &amp; Noble, Ledger and more</div>`;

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
