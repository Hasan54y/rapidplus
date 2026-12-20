// Draws one social preview picture (1200x630) for every page and points the page at it.
//   node tools/og.js            draw all pictures and update the pages
//   node tools/og.js home faq   draw only these
// Blog list pages get their tags from build-blog.js, so run that afterwards.
const fs = require('fs'), path = require('path');
const puppeteer = require('./thumbs/node_modules/puppeteer-core');
const { SCENES, CSS: SCENE_CSS, badge, chip } = require('./og-scenes');
const { BLOG_LOGO, CATS: CAT_COLOURS } = require('./thumbs/card.js');
const blade = require('./og-blade.js');

const root = path.join(__dirname, '..'), outDir = path.join(root, 'assets', 'og'), SITE = 'https://rapidplusbrowser.online';
const EDGE = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const data = f => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(path.join(root, f)).toString('base64');
const LOGO_IMG = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets', 'logo.png')).toString('base64');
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

const versions = (() => {
  const s = read('windows-releases.html');
  const now = (s.match(/Current version (\d+\.\d+\.\d+)/) || [])[1];
  return [...new Set([now, ...[...s.matchAll(/>v?(\d+\.\d+\.\d+)</g)].map(m => m[1])].filter(Boolean))].slice(0, 4);
})();

// ---------------------------------------------------------------- drawn devices (no screenshots)
const extIcon = s => `<img src="data:image/svg+xml;base64,${fs.readFileSync(path.join(root, 'assets', 'ext', s + '.svg')).toString('base64')}" alt="">`;
const bar = (w, cls = '') => `<i class="bar2 ${cls}" style="width:${w}%"></i>`;
const dots = n => `<div class="shorts">${Array.from({ length: n }, (_, i) => `<i style="--d:${['#f0384a', '#2f6bff', '#f7a80a', '#8a86a0'][i % 4]}"></i>`).join('')}</div>`;
const laptop = () => `<div class="laptop"><div class="screen"><div class="web"><div class="tabs"><b></b><b></b><b></b><span><img src="${LOGO_IMG}">New tab</span></div><div class="addr">Search or type address</div><img class="hero" src="${LOGO_IMG}"><div class="search">Search the web</div>${dots(6)}</div></div><div class="base"></div></div>`;
const phoneBox = (inner, cls = '') => `<div class="phone ${cls}"><div class="ui"><i class="cam"></i>${inner}</div></div>`;
const homeUi = () => `<div class="addr">Search or type address</div><img class="hero" src="${LOGO_IMG}"><div class="search">Search the web</div>${dots(4)}<div class="navb"><i></i><i></i><i></i><i></i></div>`;
const menuUi = () => `<img class="hero small" src="${LOGO_IMG}"><div class="sheet2"><b class="grab"></b><div class="grid4">${['New tab', 'Private', 'History', 'Downloads', 'Bookmarks', 'Desktop', 'Reader', 'Passwords', 'Dark', 'Extensions', 'Share', 'Settings'].map((t, i) => `<span><i style="--d:${['#f0384a', '#2f6bff', '#f7a80a'][i % 3]}"></i>${t}</span>`).join('')}</div></div>`;
const extUi = () => `<div class="uititle">Extensions</div><div class="grid3x">${['ad-blocker', 'reader-view', 'night-light', 'translate', 'timer', 'video-and-audio', 'read-aloud', 'save-as-pdf', 'images', 'dark-pages', 'internet-speed', 'word-count'].map(s => `<span>${extIcon(s)}</span>`).join('')}</div>`;
const listUi = (title, rows, on) => `<div class="uititle">${title}</div>${rows.map(([t, c], i) => `<div class="urow ${i === on ? 'on' : ''}"><b style="background:${c}">${t[0]}</b><span>${t}</span><em></em></div>`).join('')}`;
const chips = (list, cls = '') => `<div class="chips ${cls}">${list.map((t, i) => chip(t, i === 0)).join('')}</div>`;
const duo = () => `<div class="duo">${laptop()}${phoneBox(homeUi(), 'small')}</div>`;

const DRAWN = {
  home: () => `<div class="homeart"><img class="bigicon" src="${LOGO_IMG}">${[['Profiles', '#f0384a', 6, 58], ['Ad blocker', '#f7a80a', 362, 96], ['Your proxy', '#2f6bff', 0, 380], ['Passwords', '#f0384a', 366, 416]].map(([t, c, x, y]) => `<span class="tag" style="left:${x}px;top:${y}px"><i style="background:${c}"></i>${t}</span>`).join('')}</div>`,
  download: () => `<div class="stackv">${duo()}<div class="getbtn">Free download</div></div>`,
  'download-android': () => `<div class="beside">${chips(['Android', 'Profiles', 'Proxy', 'Passwords'], 'v')}${phoneBox(homeUi(), 'one')}</div>`,
  'download-windows': () => `<div class="stackv"><div class="solo">${laptop()}</div>${chips(['Windows 10', 'Windows 11', '64-bit'])}</div>`,
  features: () => `<div class="two">${phoneBox(menuUi())}${phoneBox(extUi())}</div>`,
  'multiple-profiles': () => `<div class="beside">${phoneBox(listUi('Profiles', [['Personal', '#2f6bff'], ['Work', '#f0384a'], ['Shopping', '#d98a00'], ['Travel', '#7c3aed']], 0), 'one')}<div class="people">${[['P', 'Personal', '#2f6bff'], ['W', 'Work', '#f0384a'], ['S', 'Shopping', '#d98a00']].map(([l, n, c]) => `<div class="who"><b style="background:${c}">${l}</b>${n}</div>`).join('')}</div></div>`,
  'proxy-browser': () => `<div class="beside">${phoneBox(`<div class="uititle">Proxy</div><div class="shieldbig"><svg viewBox="0 0 24 24"><path d="${PATHS.shield}"/></svg></div><div class="urow on"><span>Proxy mode</span><u></u></div><div class="urow"><span>SOCKS5</span></div><div class="urow"><span>HTTP</span></div>`, 'one')}<div class="route"><span class="node">You</span><i></i><span class="node on">Proxy</span><i></i><span class="node">Website</span></div></div>`,
  'user-agent-switcher': () => `<div class="beside">${chips(['Chrome PC', 'Firefox PC', 'Safari Mac', 'iPhone', 'Default'], 'v')}${phoneBox(listUi('User agent', [['Chrome PC', '#2f6bff'], ['Firefox PC', '#f0384a'], ['Safari Mac', '#d98a00'], ['iPhone', '#7c3aed'], ['Default', '#4b4860']], 0), 'one')}</div>`
};

function art(p) {
  const v = p.visual;
  if (DRAWN[p.name]) return DRAWN[p.name]();
  if (v.type === 'scene' && SCENES[v.scene]) return `<div class="scene">${SCENES[v.scene]({ versions })}</div>${badge(v.svg, 'left:-6px;top:30px')}`;
  if (v.type === 'scene') return badge(v.svg, 'left:170px;top:150px');
  if (SCENES[p.name]) return `<div class="scene">${SCENES[p.name]({ versions })}</div>`;
  if (v.type === 'mosaic') return `<div class="mosaic">${v.items.map(e => `<div class="tile">${e.svg}</div>`).join('')}</div>`;
  // three article pictures, shown whole
  if (v.type === 'collage') return `<div class="news">${v.images.map(f => `<img src="${data(f)}">`).join('')}</div>`;
  throw new Error('no picture for ' + p.name);
}

// ---------------------------------------------------------------- the picture
// Black, one of the logo's three colours per page, and glossy pieces of the logo at the edges.
// Blog categories use their own colour, extensions the colour of their icon.
const TINTS = [{ c: '#e5283c', acc: '#ff6f66' }, { c: '#2563eb', acc: '#74a9ff' }, { c: '#d97706', acc: '#ffc64d' }];
const tint = (p, i) => {
  if (p.visual.colour && p.name.startsWith('ext-')) return { c: p.visual.colour, acc: `color-mix(in srgb,${p.visual.colour} 55%,#fff)` };
  const cat = p.name.startsWith('blog-cat-') && CAT_COLOURS[p.name.slice(9)];
  if (cat) return { c: cat.glow, acc: cat.acc };
  return TINTS[p.name === 'home' ? 0 : i % 3];
};
const BLADES = [
  [[1, 1066, -96, 232, 28], [2, 540, 556, 118, 190, 4]],
  [[0, 1040, 452, 262, -34], [2, 524, -46, 112, 120, 4]],
  [[2, 1086, -60, 190, 66], [0, 508, 524, 168, 232, 3]],
  [[1, 1064, 432, 226, 152], [0, 1096, 34, 84, 40, 5]]
];
const COLOURS = [['#ff8a7a', '#f0384a', '#6d0715'], ['#7fb4ff', '#2f6bff', '#071b63'], ['#ffe680', '#ffb612', '#6e3f00']];
// the last word of a title takes the page colour
const accent = t => /<b>/.test(t) || !/ /.test(t) ? t : t.replace(/(\S+)$/, '<b>$1</b>');

const html = (p, logo, i) => {
  const { c, acc } = tint(p, i), blog = p.name.startsWith('blog-');
  const platforms = p.visual.platforms ? `<div class="plat">${p.visual.platforms.map(x => `<span>${x}</span>`).join('')}</div>` : '';
  const blades = BLADES[i % BLADES.length].map(([col, x, y, size, turn, blur], k) => blade(k, COLOURS[col], x, y, size, turn, blur)).join('');
  const ring = (size, a) => `<div style="position:absolute;left:${890 - size / 2}px;top:${315 - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;border:1px solid rgba(255,255,255,${a})"></div>`;
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&display=block">
<style>
:root{--c:${c};--acc:${acc}}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:'Geist',Segoe UI,sans-serif;color:#fff;background:#000}
.glow{position:absolute;inset:0;background:radial-gradient(560px 470px at 74% 50%,color-mix(in srgb,var(--c) 34%,transparent),transparent 72%),radial-gradient(520px 380px at 0 0,color-mix(in srgb,var(--c) 17%,transparent),transparent 70%),radial-gradient(640px 320px at 30% 112%,color-mix(in srgb,var(--c) 12%,transparent),transparent 70%)}
.text{position:absolute;left:68px;top:52px;bottom:46px;width:500px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:13px;font-size:29px;font-weight:800;letter-spacing:-.6px}
.brand img{width:46px;height:46px;object-fit:contain}
.brand b{color:#ff5a52}
.copy{margin:auto 0}
.eyebrow{display:flex;align-items:center;gap:14px;font-size:16px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:var(--acc)}
.eyebrow::before{content:"";width:36px;height:3px;border-radius:3px;background:var(--acc)}
h1{margin-top:24px;font-size:68px;line-height:1.08;letter-spacing:-2.6px;font-weight:800;text-wrap:balance}
h1 b{color:var(--acc)}
p.sub{margin-top:22px;font-size:25px;line-height:1.45;font-weight:500;text-wrap:balance;color:rgba(255,255,255,.7)}
.nw{white-space:nowrap}
.plat{display:flex;gap:10px;margin-top:24px}
.plat span{padding:9px 18px;border-radius:99px;font-size:17px;font-weight:700;border:1px solid rgba(255,255,255,.28);color:rgba(255,255,255,.82)}
.url{white-space:nowrap;align-self:flex-start;font-size:16px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.45)}
.art{position:absolute;top:0;bottom:0;right:40px;width:540px;display:flex;align-items:center;justify-content:center}
.art img{display:block}
.scene{position:relative;width:540px;height:500px;display:flex;align-items:center;justify-content:center}
.phone{flex:none;width:250px;padding:7px;border-radius:40px;background:linear-gradient(150deg,#55525f,#17161d 30%,#0c0b10 70%,#3b3945);box-shadow:0 0 0 1px rgba(255,255,255,.22),0 50px 70px -26px #000,0 0 70px -20px var(--c)}
.ui{position:relative;height:478px;border-radius:33px;overflow:hidden;background:linear-gradient(180deg,#171620,#0d0c12);padding:42px 16px 18px;display:flex;flex-direction:column;align-items:stretch}
.cam{position:absolute;left:50%;top:12px;width:66px;height:19px;margin-left:-33px;border-radius:19px;background:#000}
.addr{height:34px;border-radius:99px;background:#23212d;color:#8f8ba2;font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.ui .hero{width:84px;height:84px;margin:56px auto 22px;object-fit:contain}
.ui .hero.small{margin-top:26px;width:62px;height:62px}
.search{height:42px;border-radius:99px;border:1.5px solid #383546;color:#8f8ba2;font-size:13px;font-weight:600;display:flex;align-items:center;padding:0 16px;white-space:nowrap}
.shorts{display:flex;justify-content:center;gap:14px;margin-top:24px}
.shorts i{width:36px;height:36px;border-radius:50%;background:#23212d;position:relative}
.shorts i::after{content:"";position:absolute;inset:11px;border-radius:5px;background:var(--d)}
.navb{margin-top:auto;display:flex;justify-content:space-around;padding:12px 0 2px;border-top:1px solid #23212d}
.navb i{width:18px;height:18px;border-radius:6px;border:2px solid #5d5970}
.sheet2{margin:auto -16px -18px;padding:10px 12px 18px;border-radius:24px 24px 0 0;background:#211f2b}
.grab{display:block;width:38px;height:4px;margin:0 auto 14px;border-radius:4px;background:#4a465a}
.grid4{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 6px}
.grid4 span{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10px;font-weight:600;color:#cfccdc}
.grid4 i{width:34px;height:34px;border-radius:12px;background:#2d2a39;position:relative}
.grid4 i::after{content:"";position:absolute;inset:11px;border-radius:4px;background:var(--d)}
.uititle{font-size:17px;font-weight:800;margin:4px 4px 16px}
.grid3x{display:grid;grid-template-columns:repeat(3,1fr);gap:18px 10px}
.grid3x span{display:grid;place-items:center}
.grid3x img{width:50px;height:50px;border-radius:15px}
.urow{display:flex;align-items:center;gap:10px;padding:11px 10px;margin-bottom:9px;border-radius:15px;background:#1f1d29;font-size:13px;font-weight:700}
.urow.on{background:color-mix(in srgb,var(--c) 34%,#1f1d29);box-shadow:inset 0 0 0 1.5px var(--acc)}
.urow b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:13px}
.urow em{margin-left:auto;width:12px;height:12px;border-radius:50%;border:2px solid #6a667d}
.urow.on em{border-color:var(--acc);background:var(--acc)}
.urow u{margin-left:auto;width:36px;height:20px;border-radius:20px;background:var(--acc);position:relative}
.urow u::after{content:"";position:absolute;right:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#fff}
.shieldbig{margin:20px auto 30px;width:118px;height:118px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,color-mix(in srgb,var(--c) 55%,transparent),transparent 70%)}
.shieldbig svg{width:66px;height:66px;fill:var(--acc)}
.two{display:flex;gap:26px;align-items:center}
.two .phone{width:232px}
.two .phone:first-child{transform:translateY(-18px) rotate(-4deg)} .two .phone:last-child{transform:translateY(18px) rotate(4deg)}
.stackv{display:flex;flex-direction:column;align-items:center;gap:34px}
.laptop{width:100%}
.screen{padding:9px 9px 12px;background:linear-gradient(150deg,#4b4956,#111016 35%,#0b0a0f);border-radius:18px 18px 3px 3px;box-shadow:0 0 0 1px rgba(255,255,255,.22),0 40px 70px -28px #000,0 0 80px -24px var(--c)}
.web{height:276px;border-radius:8px;overflow:hidden;background:linear-gradient(180deg,#171620,#0d0c12);text-align:center}
.web .tabs{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#211f2b}
.web .tabs b{width:8px;height:8px;border-radius:50%;background:#4a465a}
.web .tabs span{display:flex;align-items:center;gap:6px;margin-left:10px;font-size:10px;font-weight:700;color:#cfccdc}
.web .tabs img{width:12px;height:12px}
.web .addr{margin:8px 14px 0;height:24px}
.web .hero{width:54px;height:54px;margin:28px auto 14px}
.web .search{width:250px;height:34px;margin:0 auto}
.web .shorts{margin-top:18px}
.web .shorts i{width:28px;height:28px}.web .shorts i::after{inset:9px}
.base{position:relative;height:13px;margin:0 -16px;border-radius:2px 2px 16px 16px;background:linear-gradient(#77747f,#25232b)}
.duo{position:relative;width:530px;height:372px}
.duo .laptop{position:absolute;left:16px;top:0;width:442px}
.duo .phone{position:absolute;right:0;bottom:0;width:128px;padding:4px;border-radius:22px}
.duo .ui{height:250px;border-radius:18px;padding:20px 8px 8px}
.duo .cam{top:6px;width:34px;margin-left:-17px;height:9px}
.duo .addr{height:18px;font-size:0}
.duo .ui .hero{width:40px;height:40px;margin:26px auto 12px}
.duo .search{height:22px;font-size:0}
.duo .shorts{gap:7px;margin-top:14px}.duo .shorts i{width:18px;height:18px}.duo .shorts i::after{inset:6px}
.duo .navb{padding-top:8px}.duo .navb i{width:10px;height:10px;border-width:1.5px}
.solo{width:488px}
.getbtn{padding:16px 40px;border-radius:99px;background:#fff;color:#111;font-size:23px;font-weight:800;box-shadow:0 20px 40px -16px var(--c)}
.beside{display:flex;align-items:center;gap:38px}
.chips{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
.chips.v{flex-direction:column;align-items:flex-end}
.people{display:flex;flex-direction:column;gap:20px}
.who{display:flex;align-items:center;gap:14px;padding:12px 26px 12px 12px;border-radius:99px;background:#fff;color:#1b1820;font-size:22px;font-weight:800;box-shadow:0 22px 36px -18px #000}
.who b{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;color:#fff;font-size:26px}
.route{display:flex;flex-direction:column;align-items:center}
.route i{width:5px;height:42px;background:repeating-linear-gradient(#fff 0 9px,transparent 9px 15px)}
.node{padding:14px 30px;border-radius:18px;background:#fff;color:#1b1820;font-size:22px;font-weight:800;box-shadow:0 20px 32px -18px #000}
.node.on{background:var(--c);color:#fff;box-shadow:0 0 0 4px #fff,0 20px 32px -18px #000}
.homeart{position:relative;width:540px;height:500px}
.bigicon{position:absolute;left:135px;top:115px;width:270px;height:270px;object-fit:contain;filter:drop-shadow(0 34px 50px rgba(0,0,0,.7)) drop-shadow(0 0 70px color-mix(in srgb,var(--c) 45%,transparent))}
.tag{position:absolute;display:flex;align-items:center;gap:11px;padding:13px 22px 13px 18px;border-radius:99px;background:rgba(22,21,30,.92);border:1px solid rgba(255,255,255,.16);font-size:19px;font-weight:700;box-shadow:0 20px 34px -18px #000}
.tag i{width:11px;height:11px;border-radius:50%}
.mosaic{display:grid;grid-template-columns:repeat(3,128px);gap:28px}
.tile{display:grid;place-items:center;width:128px;height:128px;border-radius:34%;box-shadow:0 0 0 1px rgba(255,255,255,.28),0 30px 50px -22px #000}
.tile img,.badge img{display:block;width:100%;height:100%;border-radius:inherit}
.badge{background:none!important}
.mosaic .tile:nth-child(3n+2){transform:translateY(28px)}
.news{display:grid;grid-template-columns:1fr 1fr;gap:16px;width:524px}
.news img{width:100%;aspect-ratio:1200/630;object-fit:contain;border-radius:16px;background:#19171e;box-shadow:0 0 0 1px rgba(255,255,255,.26),0 30px 50px -24px #000,0 0 60px -26px var(--c)}
.news img:first-child{grid-column:1/-1}
${SCENE_CSS}
/* the illustrations in dark glass, lit by the page colour */
.win,.card,.sheet,.read,.grid3{background:linear-gradient(165deg,#23212e,#13121a 55%,#0e0d13);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1px rgba(255,255,255,.13),0 50px 80px -30px #000,0 0 90px -34px var(--c)}
.card.hi,.read{box-shadow:0 0 0 2px var(--acc),0 50px 80px -30px #000,0 0 90px -26px var(--c)}
.win .bar{background:rgba(255,255,255,.05);border-bottom:1px solid rgba(255,255,255,.08)}
.win .bar i{background:#4a465a}
.win .bar span{background:#0c0b11;color:#8f8ba2}
.ln{background:#2f2d3c}
.ln.h{background:linear-gradient(90deg,var(--c),var(--acc))}
.card small,.stats small{color:#9a96ad}
.card div[style*="6c6675"]{color:#a9a5bb!important}
.chip,.who,.node,.bubble.a{background:linear-gradient(165deg,#272533,#16151e);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 1px rgba(255,255,255,.14),0 24px 36px -18px #000}
.chip.on,.node.on{background:linear-gradient(165deg,color-mix(in srgb,var(--c) 82%,#fff),var(--c));color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 18px 34px -14px var(--c)}
.route i{background:repeating-linear-gradient(var(--acc) 0 9px,transparent 9px 15px)}
.slot{border-color:#3d3a4d;color:#9a96ad}
.slot.struck{border-color:color-mix(in srgb,var(--c) 70%,#000);background:color-mix(in srgb,var(--c) 18%,#14131b);color:var(--acc)}
.track{background:#2f2d3c}
.url-line s{color:var(--acc);background:color-mix(in srgb,var(--c) 26%,#14131b)}
.banner{background:#3a3748;opacity:.85}
.ph{border-color:#3d3a4d;background:#17161f;color:#9a96ad}
.say{color:#fff}
.say mark{background:color-mix(in srgb,var(--c) 55%,transparent)}
.dial{background:conic-gradient(var(--acc) 0 72%,#2f2d3c 72% 100%)}
.dial>div{background:#14131b}
.clock::before,.clock::after{background:#fff}
.gauge .g0{stroke:#2f2d3c}.gauge .g1{stroke:var(--acc)}
.gauge line{stroke:#fff}.gauge circle{fill:#fff}
.price,.lost{color:var(--acc);text-shadow:0 0 60px color-mix(in srgb,var(--c) 70%,transparent)}
.dot.soft{background:color-mix(in srgb,var(--c) 30%,#14131b);color:var(--acc)}
.float.round{box-shadow:0 24px 40px -16px #000,0 0 0 6px rgba(255,255,255,.14)}
.badge{box-shadow:0 0 0 1px rgba(255,255,255,.34),0 26px 40px -16px #000,0 0 60px -14px var(--c)}
.pip{box-shadow:0 0 0 1px rgba(255,255,255,.3),0 40px 60px -20px #000,0 0 70px -20px var(--c)}
.strike{box-shadow:0 0 0 4px #14131b}
.bigx{filter:drop-shadow(0 6px 10px #000)}
.envelope{color:var(--acc);filter:drop-shadow(0 0 44px var(--c))}
/* before and after pictures keep a light page, that is what they compare */
.halves:not(.stack) .win{background:#fff;color:#1b1820}
.halves:not(.stack) .win .bar{background:#f1eff5;border:0}
.halves:not(.stack) .win .bar span{background:#fff}
.halves:not(.stack) .win .ln{background:#e6e3ec}
.halves:not(.stack) .win .ln.h{background:color-mix(in srgb,var(--c) 72%,#fff)}
.halves:not(.stack) .win.gray .ln.h{background:#8b8b8b}
.halves:not(.stack) .win.dark{background:#17151d;color:#eee}
.halves:not(.stack) .win.dark .bar{background:#24212c}
.halves:not(.stack) .win.dark .bar span{background:#17151d}
.halves:not(.stack) .win.dark .ln{background:#3a3645}
.halves:not(.stack) .win.dark .ln.h{background:color-mix(in srgb,var(--c) 40%,#fff)}
</style></head><body>
<div class="glow"></div>${ring(560, .09)}${ring(760, .055)}${ring(980, .035)}${blades}
<div class="text"><div class="brand">${blog ? `<div style="zoom:.86">${BLOG_LOGO}</div>` : `<img src="${logo}"><span>Rapid<b>+</b></span>`}</div>
<div class="copy"><span class="eyebrow">${blog && p.name.startsWith('blog-cat-') ? 'Articles' : p.eyebrow}</span><h1>${accent(p.title).replace(/[A-Za-z]+-[A-Za-z]+/g, '<span class="nw">$&</span>')}</h1><p class="sub">${p.sub.replace(/\S+-\S+/g, '<span class="nw">$&</span>')}</p>${platforms}</div>
<div class="url">rapidplusbrowser.online${blog ? '/blog' : ''}</div></div>
<div class="art">${art(p)}</div>
</body></html>`;
};

// ---------------------------------------------------------------- pointing the pages at the pictures
function setTags(p) {
  const file = path.join(root, p.file);
  let s = fs.readFileSync(file, 'utf8');
  const url = `${SITE}/assets/og/${p.name}.jpg?v=2`;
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
  const logo = LOGO_IMG;
  const browser = await puppeteer.launch({ executablePath: EDGE, headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  for (const p of todo) {
    // the blog home shows the same picture as the blog's default one (tools/thumbs/og-default.js)
    if (p.name === 'blog-home') { fs.copyFileSync(path.join(root, 'assets', 'blog', 'og-default.jpg'), path.join(outDir, 'blog-home.jpg')); continue; }
    await page.setContent(html(p, logo, pages.indexOf(p)), { waitUntil: 'load', timeout: 60000 });
    // the web font has to be there before the text is measured
    await page.evaluate(() => Promise.all(['500', '700', '800'].map(w => document.fonts.load(w + ' 20px "Geist"'))));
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
    await page.screenshot({ path: path.join(outDir, p.name + '.jpg'), type: 'jpeg', quality: 88 });
    if (p.name === 'home') await page.screenshot({ path: path.join(root, 'assets', 'og-image.png') });
    if (p.file) setTags(p);
  }
  await browser.close();
  const size = todo.reduce((n, p) => n + fs.statSync(path.join(outDir, p.name + '.jpg')).size, 0);
  console.log(`${todo.length} pictures, ${Math.round(size / 1024)} KB, ${todo.filter(p => p.file).length} pages updated`);
})().catch(e => { console.error(e); process.exit(1); });
