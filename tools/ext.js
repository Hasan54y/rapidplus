// Publishes extensions to the apps without an app update.
//
//   node tools/ext.js
//
// Each extension is a folder in extensions/src/<id>/:
//   ext.json   name, kind ("switch" or "tool"), color, icon, platforms, short, about, points
//   style.css  (switch) style added to every page while it is on
//   on.js      (switch) script run on every page while it is on      off.js  undoes on.js
//   run.js     (tool)   script run once on the open page
//
// The tool writes extensions/remote.json (signed; the apps refuse anything else), the small package file, the card on
// the store page and the extension's own page. Removing a folder and running it again takes the extension back.
// The private key stays outside this repository; set RAPID_EXT_KEY if it is not in ../keystore/.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'extensions', 'src');
const keyFile = process.env.RAPID_EXT_KEY || path.join(root, '..', 'keystore', 'extension-signing-key.pem');

const BUILTIN = ['adBlock', 'netspeed', 'images', 'media', 'translate', 'read', 'speed', 'scroll', 'timer', 'pdf', 'darkPages', 'noImages', 'unlockCopy'];
// The icons both apps can draw, with the shape shown on the website.
const ICONS = {
  dark_mode: 'M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.4 5.4 0 0 1-7.54-7.54A9 9 0 0 0 12 3z',
  image: 'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5z',
  cookie: 'M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5zM8.5 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm2 7a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5-2a1 1 0 1 1 0 2 1 1 0 0 1 0-2z',
  pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  movie: 'M4 4l2 4h3L7 4h2l2 4h3l-2-4h2l2 4h3l-2-4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  language: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15 15 0 0 0-1.3-3.6A8 8 0 0 1 18.9 8zM12 4a14 14 0 0 1 1.9 4h-3.8A14 14 0 0 1 12 4zM4.3 14a8 8 0 0 1 0-4h3.4a17 17 0 0 0 0 4zm.8 2h3a15 15 0 0 0 1.3 3.6A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.3-3.6A15 15 0 0 0 8.1 8zM12 20a14 14 0 0 1-1.9-4h3.8A14 14 0 0 1 12 20zm2.3-6H9.7a15 15 0 0 1 0-4h4.6a15 15 0 0 1 0 4zm.3 5.6a15 15 0 0 0 1.3-3.6h3a8 8 0 0 1-4.3 3.6zm1.7-5.6a17 17 0 0 0 0-4h3.4a8 8 0 0 1 0 4z',
  chevron_right: 'M8.6 16.6L13.2 12 8.6 7.4 10 6l6 6-6 6z',
  description: 'M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm7 7V3.5L18.5 9zM8 13h8v2H8zm0 4h8v2H8z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z',
  shield: 'M12 2L4 5v6c0 5.1 3.4 9.7 8 11 4.6-1.3 8-5.9 8-11V5z'
};
const PLATFORMS = { windows: 'Windows', android: 'Android' };
// The first app versions that can take these.
const SINCE = 'Rapid+ for Windows 1.9.0 or newer, and Android 1.9 or newer';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugOf = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(root, f), s);
const optional = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').trim() : '');
const fail = msg => { console.error(msg); process.exit(1); };

function load() {
  if (!fs.existsSync(srcDir)) return [];
  return fs.readdirSync(srcDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
    const dir = path.join(srcDir, d.name), id = d.name;
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'ext.json'), 'utf8'));
    const x = {
      id, name: String(m.name || '').trim(), kind: m.kind, color: m.color, icon: m.icon, platforms: m.platforms,
      short: String(m.short || '').trim(), about: String(m.about || '').trim(), points: m.points || [],
      css: optional(path.join(dir, 'style.css')), on: optional(path.join(dir, 'on.js')),
      off: optional(path.join(dir, 'off.js')), run: optional(path.join(dir, 'run.js'))
    };
    if (!/^[a-zA-Z][a-zA-Z0-9]{1,30}$/.test(id) || BUILTIN.includes(id)) fail(id + ': this folder name can’t be used as an id.');
    if (!x.name || x.name.length > 40) fail(id + ': the name is missing or longer than 40 characters.');
    if (x.kind !== 'switch' && x.kind !== 'tool') fail(id + ': kind is "switch" or "tool".');
    if (!/^#[0-9a-fA-F]{6}$/.test(x.color || '')) fail(id + ': color looks like #00897b.');
    if (!ICONS[x.icon]) fail(id + ': icon is one of ' + Object.keys(ICONS).join(', '));
    if (!Array.isArray(x.platforms) || !x.platforms.length || x.platforms.some(p => !PLATFORMS[p])) fail(id + ': platforms is ["windows", "android"] or one of them.');
    if (!x.short || !x.about) fail(id + ': short and about are needed for the store page.');
    if (x.kind === 'tool' ? !x.run : !(x.css || x.on)) fail(id + ': a tool needs run.js, a switch needs style.css or on.js.');
    for (const code of [x.on, x.off, x.run]) if (code) { try { new Function(code); } catch (e) { fail(id + ': ' + e.message); } }
    return x;
  }).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------------------------------------------------------------- the signed list and the packages
function publishList(items) {
  if (!fs.existsSync(keyFile)) fail('The signing key is missing: ' + keyFile);
  const data = JSON.stringify({
    serial: Math.floor(Date.now() / 1000),
    items: items.map(({ id, name, kind, color, icon, platforms, css, on, off, run }) => ({ id, name, kind, color, icon, platforms, css, on, off, run }))
  });
  const sig = crypto.sign('sha256', Buffer.from(data, 'utf8'), fs.readFileSync(keyFile)).toString('base64');
  const out = JSON.stringify({ data, sig });
  if (out.length > 500 * 1024) fail('The list is larger than the apps accept.');
  write('extensions/remote.json', out + '\n');
}

// ---------------------------------------------------------------- the store page
const START = '<!-- published:start -->', END = '<!-- published:end -->';
const grab = (s, re, what) => { const m = s.match(re); if (!m) fail('Could not find ' + what + ' to copy.'); return m[0]; };
// Dark writing on the logo's yellow, white on everything else.
const icon = x => `<span class="xico" style="background:${x.color}${x.color.toLowerCase() === '#ffb612' ? ';color:#10121c' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[x.icon]}"/></svg></span>`;
const data = x => `data-ext="${x.id}" data-name="${esc(x.name)}" data-platforms="${x.platforms.join(',')}" data-remote="1"`;

function cards(items) {
  const kept = read('extensions/index.html').replace(new RegExp(START + '[\\s\\S]*?' + END), '');
  const stars = grab(kept, /<span class="stars" role="img"[\s\S]*?<\/span><\/span>/, 'the stars');
  const plat = Object.fromEntries(Object.entries(PLATFORMS).map(([id, label]) => [id, grab(kept, new RegExp('<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="[^"]+"/></svg>' + label + '</span>'), label)]));
  const html = items.map((x, i) =>
    `<article class="xcard" data-group="trending" data-kind="${x.kind}" data-platforms="${x.platforms.join(',')}" data-text="${esc((x.name + ' ' + x.short + ' ' + x.kind).toLowerCase())}" data-id="${x.id}" data-name="${esc(x.name)}" data-order="${-items.length + i}" style="--x:${x.color}">` +
    `<div class="xtop">${icon(x)}<div class="xtitle"><h3><a href="/extensions/${slugOf(x.name)}">${esc(x.name)}</a></h3><span class="xkind">${x.kind === 'tool' ? 'Tool' : 'Switch'}</span></div></div>` +
    `<p class="xshort">${esc(x.short)}</p><div class="xstars" data-rate-summary="${x.id}">${stars}<small>No ratings yet</small></div>` +
    `<div class="xplat">${x.platforms.map(p => plat[p]).join('')}</div><div class="xfoot"><button type="button" class="btn primary xadd" ${data(x)} data-label="Add to Rapid+">Add to Rapid+</button>` +
    `<a class="btn xdet" href="/extensions/${slugOf(x.name)}" aria-label="${esc(x.name)} details">Details</a></div></article>`).join('');
  const grid = '<h2>Handy extensions</h2></div><div class="xgrid">';
  if (!kept.includes(grid)) fail('Could not find the card grid on the store page.');
  write('extensions/index.html', kept.replace(grid, grid + (items.length ? START + html + END : '')));
}

function page(x) {
  const slug = slugOf(x.name), url = 'https://rapidplusbrowser.online/extensions/' + slug;
  const file = 'extensions/' + slug + '.html';
  if (fs.existsSync(path.join(root, file)) && !read(file).includes('data-remote="1"')) fail(x.id + ': there is already a page called ' + file + '.');
  const title = esc(`${x.name} for Rapid+ Browser: ${x.short.replace(/\.$/, '')}`);
  const desc = esc(x.about.length > 150 ? x.about.slice(0, 147).trim() + '...' : x.about);
  const og = 'https://rapidplusbrowser.online/assets/og/' + (fs.existsSync(path.join(root, 'assets/og/ext-' + slug + '.jpg')) ? 'ext-' + slug : 'extensions') + '.jpg';
  let s = read('extensions/night-light.html');
  const put = (re, value) => { if (!re.test(s)) fail('The page template changed: ' + re); s = s.replace(re, () => value); };
  put(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
  for (const k of ['name="description"', 'property="og:description"', 'name="twitter:description"']) put(new RegExp(`<meta ${k} content="[^"]*">`), `<meta ${k} content="${desc}">`);
  for (const k of ['property="og:title"', 'name="twitter:title"']) put(new RegExp(`<meta ${k} content="[^"]*">`), `<meta ${k} content="${title}">`);
  put(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
  put(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  for (const k of ['property="og:image"', 'name="twitter:image"']) put(new RegExp(`<meta ${k} content="[^"]*">`), `<meta ${k} content="${og}">`);
  put(/<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${esc(x.name)} | Rapid+ Browser">`);
  put(/"position":3,"name":"[^"]*","item":"[^"]*"/, `"position":3,"name":${JSON.stringify(x.name)},"item":"${url}"`);
  put(/<span>\/<\/span><span>Night light<\/span>/, `<span>/</span><span>${esc(x.name)}</span>`);
  const stars = grab(s, /<span class="stars" role="img"[\s\S]*?<\/span><\/span>/, 'the stars');
  const plats = x.platforms.map(p => grab(s, new RegExp('<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="[^"]+"/></svg>' + PLATFORMS[p] + '</span>'), p)).join('');
  const where = x.platforms.map(p => PLATFORMS[p]).join(' and ');
  put(/<div class="xhero"[\s\S]*?(?=<div class="xdetail">)/,
    `<div class="xhero" style="--x:${x.color}">${icon(x)}<div class="xhero-text"><h1>${esc(x.name)}</h1><p>${esc(x.short)}</p><div class="xstars" data-rate-summary="${x.id}">${stars}<small>No ratings yet</small></div>` +
    `<div class="xplat">${plats}</div></div><div class="xhero-act"><button type="button" class="btn primary xadd" ${data(x)}>Add to Rapid+ Browser</button>` +
    `<small>${x.kind === 'tool' ? 'Free. Opens from the Extensions panel.' : 'Free. Stays off until you turn it on.'}</small></div></div>\n`);
  put(/<div class="xdetail"><div class="xpanel">[\s\S]*?(?=<div class="xside">)/,
    `<div class="xdetail"><div class="xpanel"><h2>What it does</h2><p>${esc(x.about)}</p>` +
    (x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '') +
    `<h2>How to use it</h2><p>${x.kind === 'tool' ? 'Add it, open a page, then tap it in the Extensions panel.' : 'Add it, then switch it on from the Extensions panel.'}</p>` +
    `<h2>Works on</h2><p>${where}. You can remove it at any time and add it again. It needs ${SINCE}.</p></div>`);
  put(/data-ext="nightLight" hidden/, `data-ext="${x.id}" hidden`);
  s = s.split('data-rate-summary="nightLight"').join(`data-rate-summary="${x.id}"`);
  put(/<div><dt>Type<\/dt><dd>[^<]*<\/dd><\/div>/, `<div><dt>Type</dt><dd>${x.kind === 'tool' ? 'Tool' : 'Switch'}</dd></div>`);
  put(/<div><dt>Works on<\/dt><dd>[^<]*<\/dd><\/div>/, `<div><dt>Works on</dt><dd>${where}</dd></div>`);
  write(file, s);
  return file;
}

function sitemap(items) {
  const today = new Date().toISOString().slice(0, 10);
  let s = read('sitemap.xml').replace(/[ \t]*<!-- published:start -->[\s\S]*?<!-- published:end -->\n?/, '');
  const urls = items.map(x => `  <url><loc>https://rapidplusbrowser.online/extensions/${slugOf(x.name)}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>\n`).join('');
  if (urls) s = s.replace('</urlset>', `  ${START}\n${urls}  ${END}\n</urlset>`);
  write('sitemap.xml', s);
}

const items = load();
// Pages of extensions that were taken back.
const wanted = new Set(items.map(x => slugOf(x.name) + '.html'));
for (const f of fs.readdirSync(path.join(root, 'extensions'))) {
  if (f.endsWith('.html') && f !== 'index.html' && !wanted.has(f) && read('extensions/' + f).includes('data-remote="1"')) fs.unlinkSync(path.join(root, 'extensions', f));
}
const listed = new Set(items.map(x => x.id));
for (const f of fs.readdirSync(path.join(root, 'extensions', 'pkg'))) {
  const p = path.join(root, 'extensions', 'pkg', f);
  if (!listed.has(f.replace(/\.rpx$/, '')) && JSON.parse(fs.readFileSync(p, 'utf8')).remote) fs.unlinkSync(p);
}
publishList(items);
for (const x of items) write('extensions/pkg/' + x.id + '.rpx', JSON.stringify({ id: x.id, name: x.name, kind: x.kind, version: 1, platforms: x.platforms, remote: true }) + '\n');
cards(items);
items.forEach(page);
sitemap(items);
console.log(items.length ? 'Published: ' + items.map(x => x.name).join(', ') : 'No extensions of this kind yet; wrote an empty list.');
console.log('Then: node tools/og.js, commit and push.');
