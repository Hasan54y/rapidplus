// Hand-built thumbnail for blog/windows-11-december-update-0x800f081f-reinstall-fix (not made from data.js).
//   node tools/thumbs/custom/windows-11-december-update-0x800f081f-reinstall-fix.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'windows-11-december-update-0x800f081f-reinstall-fix.jpg'));
// Windows 11 four-square mark, flat blue
const winMark = (s) => { const g = s * 0.045, q = (s - g) / 2, c = '#0a84e0'; return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><rect width="${q}" height="${q}" fill="${c}"/><rect x="${q + g}" width="${q}" height="${q}" fill="${c}"/><rect y="${q + g}" width="${q}" height="${q}" fill="${c}"/><rect x="${q + g}" y="${q + g}" width="${q}" height="${q}" fill="${c}"/></svg>`; };
const warn = `<svg viewBox="0 0 24 24" width="44" height="44"><circle cx="12" cy="12" r="11" fill="#e11d48"/><path d="M12 6.5v7" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.6" fill="#fff"/></svg>`;

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0b1526;color:#fff}
.a{position:absolute}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0}
</style>
<div class="a" style="left:60px;top:105px;width:560px;height:420px;border-radius:30px;background:#fff;color:#111827;padding:44px 44px">
  <div style="display:flex;align-items:center;gap:20px">${winMark(64)}<span style="font-size:36px;font-weight:800">Windows Update</span></div>
  <div style="font-size:28px;font-weight:600;color:#4b5563;margin-top:34px">December security update</div>
  <div style="display:flex;align-items:center;gap:18px;margin-top:20px">
    <div style="flex:1;height:30px;border-radius:15px;background:#e5e7eb;overflow:hidden"><div style="width:99%;height:100%;background:#e11d48;border-radius:15px"></div></div>
    <span style="font-size:36px;font-weight:900;color:#e11d48">99%</span>
  </div>
  <div style="display:flex;align-items:center;gap:16px;margin-top:40px;background:#fde8ec;border-radius:18px;padding:18px 22px">
    ${warn}<span style="font-size:34px;font-weight:800;color:#9f1239">Error 0x800f081f</span>
  </div>
</div>
<div class="a" style="left:680px;top:80px">${winMark(96)}</div>
<h1 class="a" style="left:680px;top:210px;font-size:104px">Stuck<br>at <span style="color:#38bdf8">99%</span></h1>
<div class="a" style="left:684px;top:450px;width:470px;font-size:30px;font-weight:600;color:#bcd3ee;line-height:1.3">Microsoft's fix: Reinstall now, files kept</div>`;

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
