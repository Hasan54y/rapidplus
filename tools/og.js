// Draws one social preview picture (1200x630) for every page and points the page at it.
//   node tools/og.js            draw all pictures and update the pages
//   node tools/og.js home faq   draw only these
// Blog list pages get their tags from build-blog.js, so run that afterwards.
const fs = require('fs'), path = require('path');
const puppeteer = require('./thumbs/node_modules/puppeteer-core');
const { SCENES, CSS: SCENE_CSS, badge, chip } = require('./og-scenes');
const shareCard = require('./share-card');

const root = path.join(__dirname, '..'), outDir = path.join(root, 'assets', 'og'), SITE = 'https://rapidplusbrowser.online';
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const data = f => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(path.join(root, f)).toString('base64');
const esc = s => String(s).replace(/&(?!amp;|lt;|gt;|quot;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PATHS = {
  shield: 'M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z',
  document: 'M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V9h5.5zM8 12.5v2h8v-2zm0 4v2h8v-2z',
  trash: 'M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z',
  question: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 17h-2v-2h2zm2.1-7.7-.9.9c-.7.7-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3c.4-.3.6-.9.6-1.4a2 2 0 0 0-4 0H8a4 4 0 1 1 8 0c0 .9-.3 1.7-.9 2.3z',
  book: 'M11 5.5C8.5 3.8 5 3.8 2.5 5v14c2.5-1.2 6-1.2 8.500.5zm2 0v14c2.5-1.700 6-1.700 8.500-.5V5c-2.500-1.200-6-1.200-8.500.5z',
  headset: 'M12 2a9 9 0 0 0-9 9v7a3 3 0 0 0 3 3h3v-8H5v-2a7 7 0 0 1 14 0v2h-4v8h3a3 3 0 0 0 3-3v-7a9 9 0 0 0-9-9z',
  spark: 'M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-9 2.2-9 5v3h18v-3c0-2.8-4.6-5-9-5z',
  rss: 'M4 4v3a13 13 0 0 1 13 13h3A16 16 0 0 0 4 4zm0 6v3a7 7 0 0 1 7 7h3a10 10 0 0 0-10-10zm2.5 5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  search: 'M10 3a7 7 0 1 0 4.2 12.6L19.6 21 21 19.6l-5.4-5.4A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  mail: 'M3 5h18a1 1 0 0 1 .6 1.800L12 14 2.400 6.800A1 1 0 0 1 3 5zm-1 4.500 10 7.500 10-7.500V18a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z',
  megaphone: 'M3 10v4a2 2 0 0 0 2 2h1v5h3v-5h1l9 4V4l-9 4H5a2 2 0 0 0-2 2z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z'
};

// ---------------------------------------------------------------- what each picture shows
const pages = [];
const add = (name, file, eyebrow, title, sub, visual) => pages.push({ name, file, eyebrow, title, sub, visual });
const icon = (key, colour) => ({ type: 'icon', path: PATHS[key], colour });
const phone = shot => ({ type: 'phone', shot });

add('home', 'index.html', 'Free for Android and Windows', 'Browse faster. Stay <b>private</b>.', 'Profiles, your own proxy, a user-agent switcher and a password manager.', { type: 'duo' });
add('download', 'download.html', 'Download', 'Get Rapid+', 'Free for Android and Windows. No account needed.', { type: 'duo' });
add('download-android', 'download-android.html', 'Android', 'Rapid+ for <b>Android</b>', 'Profiles, your own proxy and a private password manager.', phone('home'));
add('download-windows', 'download-windows.html', 'Windows', 'Rapid+ for <b>Windows</b>', 'For Windows 10 and 11, 64-bit. Free to use.', { type: 'laptop' });
add('features', 'features.html', 'Features', 'More control over how you browse', 'Profiles, proxy, user agent, extensions and more.', { type: 'phones', shots: ['menu', 'extensions'] });
add('multiple-profiles', 'multiple-profiles.html', 'Profiles', 'Multiple profiles in one browser', 'Separate tabs, logins, history and passwords.', phone('profiles'));
add('proxy-browser', 'proxy-browser.html', 'Proxy', 'A browser with a built-in <b>proxy</b>', 'Your own SOCKS5 or HTTP proxy, on in one tap.', phone('privacy'));
add('user-agent-switcher', 'user-agent-switcher.html', 'User agent', 'Choose what browser sites see', 'A user-agent switcher for Android and Windows.', phone('privacy'));
add('pricing', 'pricing.html', 'Pricing', 'Free. No catches.', 'No subscription, no trial and no account.', { type: 'big', text: '$0' });
add('faq', 'faq.html', 'Help', 'Frequently asked questions', 'Short answers about privacy, proxies, profiles and more.', icon('question', '#2f6bff'));
add('manual', 'manual.html', 'Help', 'User manual', 'How every part of Rapid+ works, step by step.', icon('book', '#1e88e5'));
add('support', 'support.html', 'Help', 'Help centre', 'Guides, answers and ways to reach us.', icon('headset', '#8e24aa'));
add('windows-releases', 'windows-releases.html', 'Windows', 'Release notes', 'What changed in each version of Rapid+ for Windows.', icon('spark', '#ef8a00'));
add('privacy', 'privacy.html', 'Legal', 'Privacy Policy', 'What stays on your device and what does not.', icon('shield', '#2e7d32'));
add('terms', 'terms.html', 'Legal', 'Terms of Use', 'The rules for using Rapid+ Browser.', icon('document', '#546e7a'));
add('delete-account', 'delete-account.html', 'Your data', 'There is no account to delete', 'Your data lives on your own device.', icon('trash', '#c62828'));
add('login', 'login.html', 'Account', 'No sign-in needed', 'Rapid+ works without an account.', icon('user', '#00897b'));
add('account', 'account.html', 'Account', 'No account needed', 'Download Rapid+ and start browsing.', icon('user', '#00897b'));
add('404', '404.html', 'Rapid+ Browser', 'Page not found', 'The address may have changed.', { type: 'big', text: '404' });

// extensions come from the store page itself, so a new one is picked up by running this again
const store = read('extensions/index.html');
const ext = [...store.matchAll(/<article class="xcard"([^>]*)>([\s\S]*?)<\/article>/g)].map(([, attrs, body]) => ({
  slug: body.match(/<h3><a href="\/extensions\/([^"]+)"/)[1],
  name: body.match(/<h3><a [^>]*>([\s\S]*?)<\/a>/)[1],
  short: body.match(/<p class="xshort">([\s\S]*?)<\/p>/)[1],
  platforms: attrs.match(/data-platforms="([^"]+)"/)[1].split(',').map(p => p === 'windows' ? 'Windows' : 'Android'),
  colour: attrs.match(/--x:(#[0-9a-f]{6})/i)[1]
}));
// each extension's own logo from the store (assets/ext)
for (const e of ext) e.svg = `<img src="data:image/svg+xml;base64,${fs.readFileSync(path.join(root, 'assets', 'ext', e.slug + '.svg')).toString('base64')}" alt="">`;
const pick = ['ad-blocker', 'reader-view', 'night-light', 'translate', 'timer', 'video-and-audio', 'read-aloud', 'save-as-pdf', 'images'];
add('extensions', 'extensions/index.html', 'Extensions', 'Make Rapid+ your own', 'Free extensions that stay off until you turn them on.', { type: 'mosaic', items: pick.map(s => ext.find(e => e.slug === s)).filter(Boolean) });
for (const e of ext) add('ext-' + e.slug, `extensions/${e.slug}.html`, 'Free extension', e.name, e.short, { type: 'scene', scene: e.slug, svg: e.svg, colour: e.colour, platforms: e.platforms });

// blog list pages: the newest article pictures of that list
const posts = JSON.parse(read('blog/search.json'));
const CATS = [...read('tools/build-blog.js').match(/const CATS = \[([\s\S]*?)\n\];/)[1].matchAll(/\["([^"]+)", '([^']+)'/g)].map(m => ({ name: m[1], slug: m[2] }));
const newest = list => ({ type: 'collage', images: list.filter(p => fs.existsSync(path.join(root, 'assets', 'blog', p.slug + '.jpg'))).slice(0, 3).map(p => `assets/blog/${p.slug}.jpg`) });
const CAT_SUB = {
  'tech-news': 'The big tech stories, explained in plain words.', ai: 'AI tools and AI threats, and how to use them safely.',
  'hacks-breaches': 'What happened, who is affected and what to do now.', 'scams-safety': 'Spot the tricks and keep your money and accounts safe.',
  'privacy-vpn': 'VPNs, tracking and how to stay private online.', 'phones-gadgets': 'Android and iPhone tips, updates and deals.', 'how-to': 'Step by step guides for your browser, phone and apps.'
};
add('blog-home', null, 'Rapid+ Blog', 'News and guides that keep you safe', 'Security, scams, privacy, AI and phones.', newest(posts));
for (const c of CATS) add('blog-cat-' + c.slug, null, 'Rapid+ Blog', esc(c.name), CAT_SUB[c.slug] || '', newest(posts.filter(p => p.cs === c.slug)));
add('blog-about', null, 'Rapid+ Blog', 'About the blog', 'Who writes it and how facts are checked.', icon('info', '#1e88e5'));
add('blog-contact', null, 'Rapid+ Blog', 'Contact us', 'Questions, corrections and story tips.', icon('mail', '#e4472f'));
add('blog-advertise', null, 'Rapid+ Blog', 'Advertise with us', 'Reach readers who care about privacy and safety.', icon('megaphone', '#8e24aa'));
add('blog-rss', null, 'Rapid+ Blog', 'RSS feed', 'Follow new articles in your news reader.', icon('rss', '#ef8a00'));
add('blog-search', null, 'Rapid+ Blog', 'Search the blog', 'Find any article by title or text.', icon('search', '#00897b'));

const urlOf = p => {
  if (!p.file) return '/blog' + (p.name === 'blog-home' ? '/' : p.name.startsWith('blog-cat-') ? '/category/' + p.name.slice(9) : '/' + p.name.slice(5));
  return '/' + p.file.replace(/index\.html$/, '').replace(/\.html$/, '');
};

// ---------------------------------------------------------------- the picture
// Pages take the logo's three colours in turn. Extensions use the colour of their icon in the store.
const LOGO = ['#e4472f', '#d6336c', '#f08a1c', '#c2410c'];
const colourOf = (p, i) => (p.name === 'home' || p.name === 'blog-home' ? LOGO[0] : LOGO[i % LOGO.length]);
const versions = (() => {
  const s = read('windows-releases.html');
  const now = (s.match(/Current version (\d+\.\d+\.\d+)/) || [])[1];
  return [...new Set([now, ...[...s.matchAll(/>v?(\d+\.\d+\.\d+)</g)].map(m => m[1])].filter(Boolean))].slice(0, 4);
})();

const shot = n => data(`assets/shot-${n}.png`);
const laptop = () => `<div class="laptop"><div class="screen"><img src="${shot('windows')}"></div><div class="base"></div></div>`;
const device = (n, cls = '') => `<div class="phone ${cls}"><img src="${shot(n)}"></div>`;
const chips = (list, cls = '') => `<div class="chips ${cls}">${list.map((t, i) => chip(t, i === 0)).join('')}</div>`;
const who = (letter, name, colour) => `<div class="who"><b style="background:${colour}">${letter}</b>${name}</div>`;

// pages that show real screenshots: nothing is laid over a screenshot
const SHOTS = {
  home: () => `<div class="stackv"><div class="duo">${laptop()}${device('home', 'small')}</div>${chips(['Windows', 'Android'])}</div>`,
  download: () => `<div class="stackv"><div class="duo">${laptop()}${device('home', 'small')}</div><div class="getbtn">Free download</div></div>`,
  'download-android': () => `<div class="beside">${chips(['Android', 'Profiles', 'Proxy', 'Passwords'], 'v')}${device('home', 'one')}</div>`,
  'download-windows': () => `<div class="stackv"><div class="solo">${laptop()}</div>${chips(['Windows 10', 'Windows 11', '64-bit'])}</div>`,
  features: () => `<div class="two">${device('menu')}${device('extensions')}</div>`,
  'multiple-profiles': () => `<div class="beside">${device('profiles', 'one')}<div class="people">${who('P', 'Personal', '#2f6bff')}${who('W', 'Work', '#f0384a')}${who('S', 'Shopping', '#f7a80a')}</div></div>`,
  'proxy-browser': () => `<div class="beside">${device('privacy', 'one')}<div class="route"><span class="node">You</span><i></i><span class="node on">Proxy</span><i></i><span class="node">Website</span>${chips(['SOCKS5', 'HTTP'])}</div></div>`,
  'user-agent-switcher': () => `<div class="beside">${chips(['Chrome PC', 'Firefox PC', 'Safari Mac', 'iPhone', 'Default'], 'v')}${device('privacy', 'one')}</div>`
};

function art(p) {
  const v = p.visual;
  if (SHOTS[p.name]) return SHOTS[p.name]();
  if (v.type === 'scene' && SCENES[v.scene]) return `<div class="scene">${SCENES[v.scene]({ versions })}</div>${badge(v.svg, 'left:-6px;top:30px')}`;
  if (v.type === 'scene') return badge(v.svg, 'left:170px;top:150px');
  if (SCENES[p.name]) return `<div class="scene">${SCENES[p.name]({ versions })}</div>`;
  if (v.type === 'mosaic') return `<div class="mosaic">${v.items.map(e => `<div class="tile" style="--t:${e.colour}${e.colour === LOGO[2] ? ';color:#10121c' : ''}">${e.svg}</div>`).join('')}</div>`;
  // three article pictures, shown whole
  if (v.type === 'collage') return `<div class="news">${v.images.map(f => `<img src="${data(f)}">`).join('')}</div>`;
  throw new Error('no picture for ' + p.name);
}

// three looks and two sides take turns, with five background patterns
const TONES = ['deep', 'light', 'block'];
const FIXED = { home: ['deep', 'right'], extensions: ['deep', 'right'], 'blog-home': ['deep', 'right'] };
const PATTERNS = ['rings', 'dots', 'stripes', 'grid', 'blobs'];
const look = (p, i) => {
  const [tone, side] = FIXED[p.name] || [TONES[i % 3], i % 2 ? 'left' : 'right'];
  return { tone, side, pattern: PATTERNS[i % PATTERNS.length] };
};
// the last word of a title takes the page colour
const accent = t => /<b>/.test(t) || !/ /.test(t) ? t : t.replace(/(\S+)$/, '<b>$1</b>');

const html = (p, logo, i) => {
  const c = colourOf(p, i);
  // White writing is hard to read on yellow, so yellow pages take the light look.
  const { tone, side, pattern } = c === LOGO[2] ? { ...look(p, i), tone: 'light' } : look(p, i);
  const platforms = p.visual.platforms ? `<div class="plat">${p.visual.platforms.map(x => `<span>${x}</span>`).join('')}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=block">
<style>
:root{--c:${c}}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:'Plus Jakarta Sans',Segoe UI,sans-serif}
body.deep{color:#fff;background:linear-gradient(${side === 'right' ? 115 : 245}deg,color-mix(in srgb,var(--c) 30%,#08060c) 0%,color-mix(in srgb,var(--c) 62%,#0c0912) 55%,var(--c) 100%)}
body.light{color:#17131d;background:linear-gradient(135deg,color-mix(in srgb,var(--c) 5%,#fff),color-mix(in srgb,var(--c) 24%,#fff))}
body.block{color:#fff;background:#0e0c13}
.slab{position:absolute;top:0;bottom:0;width:620px;${side}:0;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 82%,#fff),var(--c) 45%,color-mix(in srgb,var(--c) 66%,#14081a));clip-path:polygon(${side === 'right' ? '12% 0,100% 0,100% 100%,0 100%' : '0 0,88% 0,100% 100%,0 100%'})}
.deco{position:absolute;width:760px;height:760px;${side}:-120px;top:-65px;opacity:${tone === 'light' ? .5 : .22};color:${tone === 'light' ? 'var(--c)' : '#fff'}}
.deco.rings{border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 56px,currentColor 56px 58px);-webkit-mask-image:radial-gradient(circle,#000 30%,transparent 68%)}
.deco.dots{background:radial-gradient(currentColor 3px,transparent 4px) 0 0/34px 34px;-webkit-mask-image:radial-gradient(circle,#000 30%,transparent 66%)}
.deco.stripes{background:repeating-linear-gradient(135deg,currentColor 0 3px,transparent 3px 30px);-webkit-mask-image:radial-gradient(circle,#000 24%,transparent 64%)}
.deco.grid{background:linear-gradient(currentColor 2px,transparent 2px) 0 0/52px 52px,linear-gradient(90deg,currentColor 2px,transparent 2px) 0 0/52px 52px;-webkit-mask-image:radial-gradient(circle,#000 24%,transparent 62%)}
.deco.blobs{background:radial-gradient(circle 150px at 30% 30%,currentColor 98%,transparent),radial-gradient(circle 90px at 74% 70%,currentColor 98%,transparent),radial-gradient(circle 46px at 70% 24%,currentColor 96%,transparent);opacity:${tone === 'light' ? .16 : .13}}
.text{position:absolute;${side === 'right' ? 'left:68px' : 'right:48px'};top:56px;bottom:46px;width:500px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:14px;font-size:30px;font-weight:800;letter-spacing:-.5px}
.brand img{width:52px;height:52px;object-fit:contain}
.brand b{color:#ff5a3c}
.deep .brand b{color:#fff}
.copy{margin:auto 0}
.eyebrow{display:inline-block;padding:9px 18px;border-radius:99px;font-size:18px;font-weight:800;letter-spacing:1px;text-transform:uppercase;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.34)}
.light .eyebrow{background:var(--c);border-color:var(--c);color:#fff}
.block .eyebrow{background:color-mix(in srgb,var(--c) 30%,transparent);border-color:color-mix(in srgb,var(--c) 70%,#fff)}
h1{margin-top:22px;font-size:68px;line-height:1.08;letter-spacing:-2.2px;font-weight:800;text-wrap:balance}
h1 b{color:color-mix(in srgb,var(--c) 30%,#fff)}
.light h1 b{color:color-mix(in srgb,var(--c) 86%,#000)}
.block h1 b{color:color-mix(in srgb,var(--c) 58%,#fff)}
p.sub{margin-top:20px;font-size:26px;line-height:1.45;font-weight:500;text-wrap:balance;color:rgba(255,255,255,.82)}
.light p.sub{color:#524c5c}
.nw{white-space:nowrap}
.plat{display:flex;gap:10px;margin-top:22px}
.plat span{padding:9px 18px;border-radius:12px;font-size:19px;font-weight:700;border:2px solid currentColor;opacity:.75}
.url{white-space:nowrap;align-self:flex-start;font-size:20px;font-weight:700;color:color-mix(in srgb,var(--c) 30%,#fff)}
.light .url{color:color-mix(in srgb,var(--c) 82%,#000)}
.block .url{color:color-mix(in srgb,var(--c) 55%,#fff)}
.art{position:absolute;top:0;bottom:0;${side === 'right' ? 'right:48px' : 'left:48px'};width:540px;display:flex;align-items:center;justify-content:center}
.art img{display:block}
.scene{position:relative;width:540px;height:500px;display:flex;align-items:center;justify-content:center}
.phone{flex:none;border:7px solid #0b0a0f;border-radius:34px;overflow:hidden;background:#0b0a0f;box-shadow:0 0 0 1px rgba(255,255,255,.3),0 44px 70px -26px rgba(0,0,0,.8)}
.phone img{width:100%;border-radius:20px}
.phone.one{width:250px}
.two{display:flex;gap:26px;align-items:center}
.two .phone{width:226px}
.two .phone:first-child{transform:translateY(-20px) rotate(-3deg)} .two .phone:last-child{transform:translateY(20px) rotate(3deg)}
.two .phone img{border-radius:18px}
.stackv{display:flex;flex-direction:column;align-items:center;gap:36px}
.laptop{width:100%}
.screen{padding:10px 10px 13px;background:#0b0a0f;border-radius:18px 18px 3px 3px;box-shadow:0 0 0 1px rgba(255,255,255,.3),0 40px 70px -28px rgba(0,0,0,.8)}
.screen img{width:100%;border-radius:6px}
.base{position:relative;height:13px;margin:0 -16px;border-radius:2px 2px 16px 16px;background:linear-gradient(#d8d4e0,#6d6a77)}
.duo{position:relative;width:530px;height:372px}
.duo .laptop{position:absolute;left:16px;top:0;width:442px}
.duo .phone{position:absolute;right:0;bottom:0;width:124px;border-width:5px;border-radius:18px}
.duo .phone img{border-radius:12px}
.solo{width:488px}
.getbtn{padding:16px 40px;border-radius:99px;background:#fff;color:var(--c);font-size:24px;font-weight:800;box-shadow:0 20px 34px -16px rgba(0,0,0,.6)}
.beside{display:flex;align-items:center;gap:40px}
.chips{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
.chips.v{flex-direction:column;align-items:flex-end}
.people{display:flex;flex-direction:column;gap:20px}
.who{display:flex;align-items:center;gap:14px;padding:12px 26px 12px 12px;border-radius:99px;background:#fff;color:#1b1820;font-size:22px;font-weight:800;box-shadow:0 22px 36px -18px rgba(0,0,0,.6)}
.who b{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;color:#fff;font-size:26px}
.route{display:flex;flex-direction:column;align-items:center}
.route i{width:5px;height:42px;background:repeating-linear-gradient(#fff 0 9px,transparent 9px 15px);filter:drop-shadow(0 1px 3px rgba(0,0,0,.45))}
.node{padding:14px 30px;border-radius:18px;background:#fff;color:#1b1820;font-size:22px;font-weight:800;box-shadow:0 20px 32px -18px rgba(0,0,0,.6)}
.node.on{background:var(--c);color:#fff;box-shadow:0 0 0 4px #fff,0 20px 32px -18px rgba(0,0,0,.6)}
.route .chips{margin-top:30px;gap:10px;flex-wrap:nowrap}
.route .chip{font-size:17px;padding:9px 15px}
.mosaic{display:grid;grid-template-columns:repeat(3,128px);gap:28px}
.tile{display:grid;place-items:center;width:128px;height:128px;border-radius:34%;color:#fff;background:linear-gradient(135deg,color-mix(in srgb,var(--t) 76%,#fff),var(--t));box-shadow:0 0 0 3px rgba(255,255,255,.85),0 30px 50px -22px rgba(0,0,0,.8)}
.tile svg{width:50%;height:50%}
.tile{background:none!important;box-shadow:0 0 0 3px rgba(255,255,255,.85),0 30px 50px -22px rgba(0,0,0,.8)}
.tile img,.badge img{display:block;width:100%;height:100%;border-radius:inherit}
.badge{background:none!important}
.mosaic .tile:nth-child(3n+2){transform:translateY(28px)}
.news{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:524px}
.news img{width:100%;aspect-ratio:1200/630;object-fit:contain;border-radius:16px;background:#19171e;box-shadow:0 0 0 3px rgba(255,255,255,.85),0 30px 50px -24px rgba(0,0,0,.8)}
.news img:first-child{grid-column:1/-1}
${SCENE_CSS}
.chip.on{box-shadow:0 0 0 2px rgba(255,255,255,.85),0 14px 26px -14px rgba(0,0,0,.55)}
.light .between,.light .aa,.light .bigq,.light .envelope{color:var(--c);text-shadow:none;filter:none}
.light .wave i{background:var(--c);box-shadow:none}
.light .route i{background:repeating-linear-gradient(var(--c) 0 9px,transparent 9px 15px);filter:none}
</style></head><body class="${tone}">
${tone === 'block' ? '<div class="slab"></div>' : ''}<div class="deco ${pattern}"></div>
<div class="text"><div class="brand"><img src="${logo}"><span>Rapid<b>+</b></span></div>
<div class="copy"><span class="eyebrow">${p.eyebrow}</span><h1>${accent(p.title).replace(/[A-Za-z]+-[A-Za-z]+/g, '<span class="nw">$&</span>')}</h1><p class="sub">${p.sub.replace(/\S+-\S+/g, '<span class="nw">$&</span>')}</p>${platforms}</div>
<div class="url">rapidplusbrowser.online${urlOf(p) === '/' || p.name === '404' ? '' : urlOf(p)}</div></div>
<div class="art">${art(p)}</div>
</body></html>`;
};

// ---------------------------------------------------------------- pointing the pages at the pictures
function setTags(p) {
  const file = path.join(root, p.file);
  let s = fs.readFileSync(file, 'utf8');
  const url = `${SITE}/assets/og/${p.name}.jpg`;
  const alt = esc(p.title.replace(/<[^>]+>/g, '')) + ' | Rapid+ Browser';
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
  const logo = data('assets/logo.png');
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  for (const p of todo) {
    // the home page has its own light picture
    if (p.name === 'home') {
      await page.setContent(shareCard(logo), { waitUntil: 'load', timeout: 60000 });
      await page.evaluate(() => Promise.all(['500', '700', '800'].map(w => document.fonts.load(w + ' 20px "Plus Jakarta Sans"'))));
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(outDir, 'home.jpg'), type: 'jpeg', quality: 92 });
      await page.screenshot({ path: path.join(root, 'assets', 'og-image.png') });
      setTags(p);
      continue;
    }
    await page.setContent(html(p, logo, pages.indexOf(p)), { waitUntil: 'load', timeout: 60000 });
    // the web font has to be there before the text is measured
    await page.evaluate(() => Promise.all(['500', '700', '800'].map(w => document.fonts.load(w + ' 20px "Plus Jakarta Sans"'))));
    const fits = await page.evaluate(async () => {
      await document.fonts.ready;
      const h = document.querySelector('h1'), box = document.querySelector('.text');
      const url = document.querySelector('.url'), copy = document.querySelector('.copy');
      let size = 68, small = 20;
      while (small > 14 && url.scrollWidth > box.clientWidth) url.style.fontSize = (small -= 1) + 'px';
      const tooTall = () => h.offsetHeight > size * 1.08 * 3 + 2 || h.scrollWidth > h.clientWidth + 1 || copy.getBoundingClientRect().bottom > url.getBoundingClientRect().top - 14 || box.scrollHeight > box.clientHeight + 1;
      while (size > 36 && tooTall()) h.style.fontSize = (size -= 2) + 'px';
      return !tooTall();
    });
    if (!fits) console.warn('text is tight on', p.name);
    await page.screenshot({ path: path.join(outDir, p.name + '.jpg'), type: 'jpeg', quality: 86 });
    if (p.file) setTags(p);
  }
  await browser.close();
  const size = todo.reduce((n, p) => n + fs.statSync(path.join(outDir, p.name + '.jpg')).size, 0);
  console.log(`${todo.length} pictures, ${Math.round(size / 1024)} KB, ${todo.filter(p => p.file).length} pages updated`);
})().catch(e => { console.error(e); process.exit(1); });
