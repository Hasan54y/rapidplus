// Hand-built thumbnail for blog/chatgpt-iphone-apps-apple-watch-dot (not made from data.js).
//   node tools/thumbs/custom/chatgpt-iphone-apps-apple-watch-dot.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'chatgpt-iphone-apps-apple-watch-dot.jpg'));
// OpenAI mark (simple-icons 9.0.0 path)
const openai = (size, fill) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fill}"><path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>`;

const tile = (label, glyph) => `<div style="width:236px;height:178px;border-radius:30px;background:#fff;color:#10241d;padding:26px 26px;display:flex;flex-direction:column;justify-content:space-between">
  <div style="display:flex;justify-content:space-between;align-items:center">${glyph}
    <div style="width:78px;height:44px;border-radius:22px;background:#10a37f;position:relative"><div style="position:absolute;right:5px;top:5px;width:34px;height:34px;border-radius:50%;background:#fff"></div></div></div>
  <div style="font-size:34px;font-weight:800;letter-spacing:-0.5px">${label}</div></div>`;
const g = (d) => `<svg viewBox="0 0 24 24" width="50" height="50" fill="none" stroke="#10241d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const icons = {
  contacts: g('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>'),
  reminders: g('<circle cx="5" cy="6" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="18" r="1.6"/><path d="M10 6h10M10 12h10M10 18h10"/>'),
  home: g('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  alarms: g('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M3 5l3-2M21 5l-3-2"/>'),
};

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#0b7a5e;color:#fff}
.a{position:absolute}</style>
<div class="a" style="left:64px;top:105px;display:grid;grid-template-columns:236px 236px;gap:24px">
  ${tile('Contacts', icons.contacts)}${tile('Reminders', icons.reminders)}${tile('Home', icons.home)}${tile('Alarms', icons.alarms)}
</div>
<div class="a" style="left:640px;top:92px;display:flex;align-items:center;gap:18px">${openai(78, '#ffffff')}<div style="font-weight:800;font-size:44px">ChatGPT</div></div>
<h1 class="a" style="left:640px;top:200px;font-weight:900;font-size:96px;line-height:1.0;letter-spacing:-3px">Now in<br>your<br><span style="color:#ffe066">iPhone</span></h1>
<div class="a" style="left:644px;top:510px;font-size:30px;font-weight:700;color:#d6f5ea">Plus and Pro, plus Apple Watch</div>`;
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
