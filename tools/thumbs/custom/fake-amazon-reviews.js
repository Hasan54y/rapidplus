// Hand-built thumbnail for blog/fake-amazon-reviews-how-to-spot-them (not made from data.js).
//   node tools/thumbs/custom/fake-amazon-reviews.js [out.jpg]
// On Windows set CHROME to a Chrome or Edge exe (and PUPPETEER_CORE if puppeteer-core is not resolvable).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(dir, '..', '..', 'assets', 'blog', 'fake-amazon-reviews-how-to-spot-them.jpg'));
const data = (file, type) => `data:${type};base64,` + fs.readFileSync(path.join(dir, file)).toString('base64');
const xr = data('assets/review-x-ray-icon.png', 'image/png');
// white lettering version of the logo for dark grounds, orange smile kept
const amazonWhite = 'data:image/svg+xml;base64,' + Buffer.from(
  fs.readFileSync(path.join(dir, 'logos', 'Amazon_logo.svg'), 'utf8').replace(/#221f1f/gi, '#ffffff')).toString('base64');

const star = (size, fill) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="${fill}" d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.7l-6.4 3.5L7 14.1l-5.3-5 7.2-.9z"/></svg>`;
const stars = (size, n, fill = '#ffa41c', off = '#d9d9de') => `<span class="st">${[0, 1, 2, 3, 4].map((i) => star(size, i < n ? fill : off)).join('')}</span>`;

const base = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:"Segoe UI",system-ui,sans-serif}
h1{font-family:"Segoe UI Black","Segoe UI",sans-serif;font-weight:900;letter-spacing:-3px;line-height:1.02}
.st{display:inline-flex;gap:4px}
.a{position:absolute}`;

const html = `<style>${base}
body{background:#12121a;color:#fff}
</style>
<h1 class="a" style="left:72px;top:150px;font-size:118px">Spot<br>fake<br><span style="color:#a78bfa">reviews</span></h1>
<img class="a" src="${amazonWhite}" style="left:76px;top:62px;width:170px">
<div class="a" style="left:560px;top:150px;width:560px;height:250px;border-radius:30px;background:#fff;color:#15151c;padding:38px 42px">
  ${stars(48, 5)}
  <div style="font-size:42px;font-weight:700;margin-top:18px;line-height:1.25">Amazing product!!<br>Works great</div>
</div>
<div class="a" style="left:850px;top:300px;width:262px;height:262px;border-radius:50%;border:18px solid #8b5cf6;background:#fff;display:grid;place-items:center;box-shadow:0 30px 60px rgba(0,0,0,.55)">
  <div style="font-family:'Segoe UI Black';font-weight:900;font-size:70px;color:#e11d2e;letter-spacing:1px">FAKE</div>
</div>
<div class="a" style="left:1062px;top:522px;width:130px;height:38px;border-radius:20px;background:#8b5cf6;transform:rotate(42deg)"></div>
<div class="a" style="left:560px;top:458px;display:flex;align-items:center;gap:16px">
  <img src="${xr}" style="width:62px;height:62px">
  <div style="font-size:30px;font-weight:700">Review X-Ray</div>
</div>`;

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
