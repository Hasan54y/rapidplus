// Hand-built thumbnail for blog/fake-fbi-agent-scam-ai-credentials-warning (not made from data.js).
//   node tools/thumbs/custom/fake-fbi-agent-scam-ai-credentials-warning.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'fake-fbi-agent-scam-ai-credentials-warning.jpg'));

const base = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,system-ui,sans-serif}
h1{font-weight:900;letter-spacing:-3px;line-height:1}
.a{position:absolute}`;

const person = `<svg viewBox="0 0 100 100" width="150" height="150"><circle cx="50" cy="36" r="20" fill="#9aa7bd"/><path d="M12 100c0-24 17-38 38-38s38 14 38 38z" fill="#9aa7bd"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>${base}
body{background:#0d2a4a;color:#fff}
</style>
<h1 class="a" style="left:70px;top:120px;font-size:128px"><span style="color:#ffc533">Fake</span><br>FBI<br>agents</h1>
<div class="a" style="left:74px;top:520px;font-size:32px;font-weight:700;color:#b9c8dc">FBI never asks for money</div>
<div class="a" style="left:560px;top:120px;width:570px;height:370px;border-radius:28px;background:#f4f1e8;color:#13233a;padding:34px 38px;transform:rotate(-3deg)">
  <div style="font-size:30px;font-weight:900;letter-spacing:6px;color:#0d2a4a">FEDERAL AGENT</div>
  <div style="height:6px;background:#0d2a4a;margin:16px 0 26px;border-radius:3px"></div>
  <div style="display:flex;gap:30px;align-items:center">
    <div style="width:170px;height:190px;border-radius:14px;background:#dfe5ee;display:grid;place-items:end center;overflow:hidden">${person}</div>
    <div style="flex:1">
      <div style="height:22px;width:220px;background:#c5cdd8;border-radius:11px"></div>
      <div style="height:22px;width:180px;background:#c5cdd8;border-radius:11px;margin-top:18px"></div>
      <div style="height:22px;width:200px;background:#c5cdd8;border-radius:11px;margin-top:18px"></div>
      <div style="height:22px;width:150px;background:#c5cdd8;border-radius:11px;margin-top:10px"></div>
    </div>
  </div>
</div>
<div class="a" style="left:690px;top:235px;padding:6px 34px;border:12px solid #e11d2e;border-radius:22px;color:#e11d2e;font-size:120px;font-weight:900;letter-spacing:8px;transform:rotate(-14deg);background:rgba(244,241,232,.55)">FAKE</div>`;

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
