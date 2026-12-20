// Draws one social preview picture (1200x630) for every page and points the page at it.
//   node tools/og.js            draw all pictures and update the pages
//   node tools/og.js home faq   draw only these
// Blog list pages get their tags from build-blog.js, so run that afterwards.
// Product pages follow the blog's own share picture: the logo, one big word, one short line and the logo's pieces.
const fs = require('fs'), path = require('path');
const puppeteer = require('./thumbs/node_modules/puppeteer-core');
const { BLOG_LOGO } = require('./thumbs/card.js');
const blade = require('./og-blade.js');

const root = path.join(__dirname, '..'), outDir = path.join(root, 'assets', 'og'), SITE = 'https://rapidplusbrowser.online';
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const data = (f, type) => `data:${type};base64,` + fs.readFileSync(path.join(root, f)).toString('base64');
const LOGO = data('assets/logo.png', 'image/png');
const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const h1 = f => plain(read(f).match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);

// ---------------------------------------------------------------- what each picture shows
// name (also the page's file): big word, short line, whether the address is printed
const WORDS = {
  home: ['Browser', 'Browse on your terms.'],
  download: ['Download', 'Android and Windows.'],
  'download-android': ['Android', 'Get it for your phone.'],
  'download-windows': ['Windows', 'Get it for your PC.'],
  'windows-releases': ['Releases', 'What is new on Windows.'],
  features: ['Features', 'More control, less noise.'],
  pricing: ['Free', 'No subscription. No account.'],
  privacy: ['Privacy', 'Your data stays with you.'],
  terms: ['Terms', 'The rules, in plain words.'],
  faq: ['FAQ', 'Straight answers.'],
  support: ['Support', 'We are here to help.'],
  manual: ['Manual', 'Set up in minutes.'],
  'multiple-profiles': ['Profiles', 'Work and personal, kept apart.'],
  'proxy-browser': ['Proxy', 'SOCKS5 and HTTP, built in.'],
  'user-agent-switcher': ['User agent', 'Choose what sites see.'],
  '404': ['404', 'This page is not here.'],
  account: ['Account', 'You do not need one.'],
  login: ['Sign in', 'Not needed here.'],
  'delete-account': ['Your data', 'No account to delete.'],
  extensions: ['Extensions', 'Off until you turn them on.']
};
const pages = Object.entries(WORDS).map(([name, [word, line]]) => ({
  name, word, line,
  file: name === 'home' ? 'index.html' : name === 'extensions' ? 'extensions/index.html' : name + '.html',
  url: name === 'home' || name === '404' ? '' : name,
  alt: `Rapid+ ${word}: ${line}`
}));
// every extension page, so a new one is picked up by running this again
for (const f of fs.readdirSync(path.join(root, 'extensions')).filter(f => f.endsWith('.html') && f !== 'index.html').sort()) {
  const slug = f.slice(0, -5), word = h1('extensions/' + f);
  pages.push({ name: 'ext-' + slug, word, line: 'Free extension for Rapid+.', file: 'extensions/' + f, url: '', ext: slug, alt: `${word}, a free extension for Rapid+` });
}
// the blog's list pages: the blog's own logo, the page's name and its colour
const CATS = [...read('tools/build-blog.js').match(/const CATS = \[([\s\S]*?)\n\];/)[1].matchAll(/\["([^"]+)", '([^']+)'/g)].map(m => ({ name: m[1], slug: m[2] }));
for (const c of CATS) {
  const colour = (read(`blog/category/${c.slug}.html`).match(new RegExp(`href="/blog/category/${c.slug}"[^>]*style="--cc:(#[0-9a-fA-F]{3,8})`)) || [])[1];
  pages.push({ name: 'blog-cat-' + c.slug, blog: c.name, colour: colour || '#7d5cff', size: 82 });
}
for (const p of ['about', 'contact', 'advertise', 'rss', 'search']) pages.push({ name: 'blog-' + p, blog: h1(`blog/${p}.html`), colour: '#7d5cff', size: 66 });
pages.push({ name: 'blog-home' });

// ---------------------------------------------------------------- drawing
const FONT = '<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500;700;800;900&display=swap"><style>html,body{margin:0;background:#000;color:#fff;font-family:Geist,Arial,sans-serif}</style>';
const RED = ['#ff8a7a', '#f0384a', '#6d0715'], BLUE = ['#7fb4ff', '#2f6bff', '#071b63'], YELLOW = ['#ffe680', '#ffb612', '#6e3f00'];
// where the logo's pieces float: [colour, x, y, size, turn, blur, opacity]
const SPOTS = [
  [[RED, -104, -112, 370, -18], [BLUE, 990, 250, 420, 112], [YELLOW, 88, 452, 190, 214, 3, .95], [YELLOW, 1010, 36, 96, 38, 5, .85]],
  [[BLUE, -130, 250, 420, 40], [YELLOW, 960, -90, 340, 150], [RED, 1030, 470, 180, 250, 3, .95], [RED, 110, 50, 90, 100, 5, .85]],
  [[YELLOW, -96, -80, 340, 70], [RED, 995, 255, 400, -64], [BLUE, 90, 440, 200, 310, 3, .95], [BLUE, 1020, 42, 94, 190, 5, .85]],
  [[RED, -140, 270, 420, 130], [BLUE, 940, -110, 380, -30], [YELLOW, 1000, 450, 200, 60, 3, .95], [YELLOW, 108, 56, 92, 280, 5, .85]]
];
const GLOW = ['#f0384a', '#2f6bff', '#ffb612'];
const ring = (size, a) => `<div style="position:absolute;left:${600 - size / 2}px;top:${300 - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;border:1px solid rgba(255,255,255,${a})"></div>`;

// which arrangement of pieces a page gets: the pages take turns, in the order above
const pageHtml = (p, k) => {
  const icon = p.ext ? data(`assets/ext/${p.ext}.svg`, 'image/svg+xml') : LOGO, c = [0, 1, 2].map(i => GLOW[(i + k) % 3]);
  return `<!doctype html>${FONT}
<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(560px 380px at 50% 47%,#14142099,transparent 72%),radial-gradient(520px 420px at 0 0,${c[0]}2e,transparent 70%),radial-gradient(560px 460px at 100% 30%,${c[1]}30,transparent 70%),radial-gradient(520px 300px at 18% 108%,${c[2]}1f,transparent 70%),#000">
${ring(640, .075)}${ring(880, .05)}${ring(1140, .032)}
${SPOTS[k % SPOTS.length].map((s, i) => blade(i + 1, ...s)).join('')}
<div style="position:absolute;left:0;right:0;top:0;height:${p.url ? 560 : 612}px;display:flex;flex-direction:column;align-items:center;justify-content:center">
<img src="${icon}" alt="" style="width:${p.ext ? 116 : 92}px;height:${p.ext ? 116 : 92}px;${p.ext ? 'border-radius:27px;box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.14);' : ''}">
<div style="margin-top:30px;display:flex;gap:.62em;font:800 30px/1 Geist;text-shadow:0 4px 18px rgba(0,0,0,.6)"><span>R</span><span>A</span><span>P</span><span>I</span><span>D</span><span style="color:#ff5a52">+</span></div>
<div id="w" style="margin-top:14px;font:900 ${p.ext ? 118 : 168}px/1.02 Geist;letter-spacing:-.05em;text-align:center;padding:0 .05em .04em;white-space:nowrap;text-shadow:0 4px 18px rgba(0,0,0,.6)">${esc(p.word)}</div>
<div style="margin-top:22px;width:80px;height:3px;flex:none;border-radius:3px;background:linear-gradient(90deg,#f0384a,#ffb612,#2f6bff)"></div>
<div style="margin-top:28px;font:500 36px/1.3 Geist;letter-spacing:-.02em;color:rgba(255,255,255,.92)">${esc(p.line)}</div></div>
<div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font:500 17px/1 Geist;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.5)">${p.url ? 'rapidplusbrowser.online/' + p.url : ''}</div></div>`;
};
const blogHtml = p => `<!doctype html>${FONT}
<div style="width:1200px;height:630px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(640px 360px at 50% 36%,color-mix(in srgb,${p.colour} 30%,transparent),transparent 72%),#000">
<div style="zoom:2.046">${BLOG_LOGO}</div>
<div style="margin-top:58px;font:700 ${p.size}px/1.1 Geist;letter-spacing:-.04em;color:#f5f4f8;text-align:center;max-width:1040px">${esc(p.blog)}</div></div>`;

function setTags(p) {
  const file = path.join(root, p.file);
  let s = fs.readFileSync(file, 'utf8');
  const url = `${SITE}/assets/og/${p.name}.jpg?v=3`, alt = esc(p.alt);
  if (!/<meta property="og:image" content="[^"]*">/.test(s)) throw new Error('no og:image in ' + p.file);
  s = s.replace(/<meta property="og:image:(?:width|height|alt)" content="[^"]*">/g, '');
  s = s.replace(/<meta property="og:image" content="[^"]*">/, () => `<meta property="og:image" content="${url}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${alt}">`);
  if (/<meta name="twitter:image" content="[^"]*">/.test(s)) s = s.replace(/<meta name="twitter:image" content="[^"]*">/, () => `<meta name="twitter:image" content="${url}">`);
  else s = s.replace(/<meta property="og:image:alt" content="[^"]*">/, m => `${m}${/name="twitter:card"/.test(s) ? '' : '<meta name="twitter:card" content="summary_large_image">'}<meta name="twitter:image" content="${url}">`);
  fs.writeFileSync(file, s);
}

(async () => {
  const only = process.argv.slice(2);
  const todo = pages.filter(p => !only.length || only.includes(p.name));
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  // product pages take turns with the arrangements in alphabetical order
  const order = pages.filter(p => !p.name.startsWith('blog-')).map(p => p.name).sort((a, b) => (a + '.' < b + '.' ? -1 : 1));
  for (const p of todo) {
    const out = path.join(outDir, p.name + '.jpg');
    // the blog home shows the same picture as the blog's default one (tools/thumbs/og-default.js)
    if (p.name === 'blog-home') { fs.copyFileSync(path.join(root, 'assets', 'blog', 'og-default.jpg'), out); continue; }
    await page.setContent(p.blog ? blogHtml(p) : pageHtml(p, order.indexOf(p.name)), { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(async () => {
      await Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 40px Geist')));
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.decode().catch(() => { })));
      // a long name gets smaller, and breaks into two lines rather than getting tiny
      const w = document.getElementById('w');
      if (!w) return;
      const wide = () => w.getBoundingClientRect().width;
      let s = parseFloat(w.style.fontSize);
      while (wide() > 700 && s > 100) w.style.fontSize = (s -= 4) + 'px';
      if (wide() > 700) { w.style.whiteSpace = 'normal'; w.style.maxWidth = '760px'; w.style.textWrap = 'balance'; w.style.fontSize = '92px'; }
    });
    await page.screenshot({ path: out, type: 'jpeg', quality: 90 });
    if (p.name === 'home') await page.screenshot({ path: path.join(root, 'assets', 'og-image.png') });
    if (p.file) setTags(p);
  }
  await browser.close();
  const size = todo.reduce((n, p) => n + fs.statSync(path.join(outDir, p.name + '.jpg')).size, 0);
  console.log(`${todo.length} pictures, ${Math.round(size / 1024)} KB, ${todo.filter(p => p.file).length} pages updated`);
})().catch(e => { console.error(e); process.exit(1); });
