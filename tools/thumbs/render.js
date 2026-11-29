// Renders article thumbnails with headless Chrome.
//   node tools/thumbs/render.js <slug> [--out file.jpg]   render one (default out: assets/blog/<slug>.jpg) and print its alt text
//   node tools/thumbs/render.js --check <slug>            same, but write tools/thumbs/out/<slug>.jpg for review only
// Needs: npm i --prefix tools/thumbs  (installs puppeteer and simple-icons). On Windows with no puppeteer Chrome,
// set CHROME to a Chrome/Edge exe and puppeteer-core is used instead.
const path = require('path'), fs = require('fs'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const oi = args.indexOf('--out');
const slug = args.find((a, i) => !a.startsWith('--') && i !== oi + 1);
if (!slug) { console.error('usage: node tools/thumbs/render.js <slug> [--out file.jpg] [--check]'); process.exit(2); }
const out = oi >= 0 ? path.resolve(args[oi + 1]) : check ? path.join(__dirname, 'out', slug + '.jpg') : path.join(ROOT, 'assets', 'blog', slug + '.jpg');

const POSTS = require('./data.js');
const p = POSTS.find(x => x.slug === slug);
if (!p) { console.error('add an entry for ' + slug + ' to tools/thumbs/data.js first'); process.exit(1); }
cp.execFileSync(process.execPath, [path.join(__dirname, 'make.js'), slug], { stdio: 'inherit' });

// alt text, written the same way for every thumbnail
const LOGO_NAME = { googleplay: 'Google Play', googlephotos: 'Google Photos', icloud: 'iCloud', firefoxc: 'Firefox', ublockorigin: 'uBlock Origin', '1password': '1Password', googlegemini: 'Gemini', protonvpn: 'Proton VPN', nordvpn: 'NordVPN', letsencrypt: "Let's Encrypt", torproject: 'Tor', openjdk: 'OpenJDK', aliexpress: 'AliExpress', whatsapp: 'WhatsApp', mastercard: 'Mastercard', paypal: 'PayPal', vmware: 'VMware', sap: 'SAP', cnn: 'CNN', lg: 'LG', dhl: 'DHL', fedex: 'FedEx', adblock: 'AdBlock', wireguard: 'WireGuard', googlechrome: 'Chrome', github: 'GitHub', ups: 'UPS', paloaltonetworks: 'Palo Alto Networks', openai: 'OpenAI', chatgpt: 'ChatGPT', youtube: 'YouTube', tiktok: 'TikTok', paypal2: 'PayPal' };
const txt = s => String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, 'and').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
const nice = n => LOGO_NAME[n] || n.charAt(0).toUpperCase() + n.slice(1);
const sd = s => s.type === 'alert' ? `a ${txt(s.title)} alert` : s.type === 'notif' ? `a notification saying ${txt(s.items[0].title)}` : s.type === 'stat' ? `${txt(s.label)} ${txt(s.big)}` : `a list titled ${txt(s.title)}`;
const logos = [...new Set(p.logos || [])];
const alt = `${p.h.join(' ')} in large 3D letters beside a phone showing ${sd(p.screen)}${logos.length ? `, with the ${logos.map(nice).join(', ')} logo${logos.length > 1 ? 's' : ''}` : ''}`;

(async () => {
  let puppeteer, launch = { headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--allow-file-access-from-files'] };
  if (process.env.CHROME) { puppeteer = require(process.env.PUPPETEER_CORE || 'puppeteer-core'); launch.executablePath = process.env.CHROME; }
  else puppeteer = require('puppeteer');
  const browser = await puppeteer.launch(launch);
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'out', slug + '.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise(r => setTimeout(r, 500));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await browser.close();
  console.log(JSON.stringify({ slug, out: path.relative(ROOT, out).replace(/\\/g, '/'), alt }));
})().catch(e => { console.error(e.message); process.exit(1); });
