// Hand-built thumbnail for blog/character-ai-chat-data-sale-hearing (not made from data.js).
//   node tools/thumbs/custom/character-ai-chat-data-sale-hearing.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'character-ai-chat-data-sale-hearing.jpg'));

const html = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;background:#4a1230;color:#fff}
.a{position:absolute}
.b{border-radius:28px;padding:24px 30px;font-size:30px;font-weight:700;line-height:1.25}
h1{font-weight:900;letter-spacing:-3px;line-height:1.0;font-size:112px}
</style>
<div class="a b" style="left:70px;top:60px;width:380px;background:#fff;color:#2a0a1b;border-bottom-left-radius:6px">I feel anxious<br>all the time...</div>
<div class="a b" style="left:150px;top:210px;width:380px;background:#ffcf4a;color:#2a0a1b;border-bottom-right-radius:6px">You can tell me<br>anything.</div>
<div class="a b" style="left:70px;top:360px;width:300px;background:#fff;color:#2a0a1b;border-bottom-left-radius:6px">Please keep<br>this private</div>
<div class="a" style="left:120px;top:500px;transform:rotate(-8deg);border:10px solid #ff4d4d;border-radius:18px;padding:6px 22px;background:#4a1230;color:#ff4d4d;font-weight:900;font-size:52px;letter-spacing:1px">$24.7M BID</div>
<h1 class="a" style="left:630px;top:120px">Your<br>chats<br>for <span style="color:#ffcf4a">sale</span></h1>
<div class="a" style="left:636px;top:500px;font-size:34px;font-weight:700;color:#f3c6d8">Character.AI court hearing</div>`;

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
