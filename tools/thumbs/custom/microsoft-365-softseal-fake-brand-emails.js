// Hand-built thumbnail for blog/microsoft-365-softseal-fake-brand-emails (not made from data.js).
//   node tools/thumbs/custom/fake-amazon-reviews.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'microsoft-365-softseal-fake-brand-emails.jpg'));
// Microsoft four-square mark, drawn to the official proportions and colours
const msMark = (s) => { const g = s * 0.04, q = (s - g) / 2; return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><rect width="${q}" height="${q}" fill="#f25022"/><rect x="${q + g}" width="${q}" height="${q}" fill="#7fba00"/><rect y="${q + g}" width="${q}" height="${q}" fill="#00a4ef"/><rect x="${q + g}" y="${q + g}" width="${q}" height="${q}" fill="#ffb900"/></svg>`; };
const tick = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
const pass = (t) => `<div style="display:flex;align-items:center;gap:12px;background:#e7f7ec;border-radius:14px;padding:10px 18px 10px 12px"><span style="width:42px;height:42px;border-radius:50%;background:#16a34a;display:grid;place-items:center">${tick}</span><span style="font-size:30px;font-weight:800;color:#14532d">${t} pass</span></div>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0f1a2e;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<div class="a" style="left:66px;top:96px;width:520px;height:440px;border-radius:30px;background:#fff;color:#111827;padding:40px 40px">
  <div style="display:flex;align-items:center;gap:16px">
    <svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="#334155" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M3 6.5l9 6.5 9-6.5"/></svg>
    <div style="font-size:30px;font-weight:700;color:#334155">From: real brand address</div>
  </div>
  <div style="height:3px;background:#e5e7eb;margin:28px 0 30px"></div>
  <div style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">${pass('SPF')}${pass('DMARC')}</div>
</div>
<div class="a" style="left:170px;top:400px;transform:rotate(-10deg);border:10px solid #ef4444;border-radius:18px;padding:4px 30px;font-size:96px;font-weight:900;color:#ef4444;background:rgba(255,255,255,.92);letter-spacing:4px">FAKE</div>
<div class="a" style="left:670px;top:92px;display:flex;align-items:center;gap:20px">${msMark(64)}<span style="font-size:42px;font-weight:700">Microsoft 365</span></div>
<h1 class="a" style="left:666px;top:210px;font-size:80px;white-space:nowrap">Real sender,<br><span style="color:#ff6b5e">fake</span> email</h1>
<div class="a" style="left:670px;top:430px;font-size:34px;font-weight:700;color:#9fb3d1">101 brands spoofed</div>`;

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
