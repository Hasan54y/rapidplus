// Rebuilds everything generated from the articles. Run after adding or editing an article:
//   node tools/build-blog.js
// It writes: blog/index.html (home = all posts), blog/category/*.html, blog/search.html, blog/feed.xml,
// blog/search.json, the shared header/footer on every blog page, and the blog URLs in sitemap.xml.
// Adding a new article = drop its HTML in blog/ (copy an existing one), then run this.
const fs = require('fs'), path = require('path');
const PUSH_ON = fs.existsSync(path.join(__dirname, 'push-enabled')); // create tools/push-enabled once the Firestore rules for push_subscribers are deployed
const root = path.join(__dirname, '..'), dir = path.join(root, 'blog'), SITE = 'https://rapidplusbrowser.online';

const CATS = [
  ["Tech News", 'tech-news', "The biggest tech stories of the week, outages, shutdowns and big moves, explained in plain words."],
  ["AI", 'ai', "AI tools, AI browsers and AI threats: what they do, what can go wrong and how to use them safely."],
  ["Hacks & Breaches", 'hacks-breaches', "Hacks, data breaches and zero-days: what happened, who is affected and what to do now."],
  ["Scams & Safety", 'scams-safety', "Scams, fake shops and phishing tricks, and the simple habits that keep your money and accounts safe."],
  ["Privacy & VPN", 'privacy-vpn', "VPNs, tracking, fingerprinting and surveillance: how to stay private online, with sources."],
  ["Phones & Gadgets", 'phones-gadgets', "Android and iPhone tips, phone deals, updates and gadget news, explained in plain words."],
  ["How-To", 'how-to', "Step by step guides to get more out of your browser, phone and apps."]
];
const CAT_COLOR = { 'tech-news': '#ff7a45', ai: '#d36bd6', 'hacks-breaches': '#f0384a', 'scams-safety': '#ffb612', 'privacy-vpn': '#46c28e', 'phones-gadgets': '#f4829a', 'how-to': '#4aa3df' };
const CAT_ICON = { 'tech-news': '<path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5"/>', ai: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/>', 'hacks-breaches': '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M12 8v5M12 16v.5"/>', 'scams-safety': '<path d="M12 3L2.5 20h19L12 3z"/><path d="M12 10v5M12 17.5v.5"/>', 'privacy-vpn': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 'phones-gadgets': '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>', 'how-to': '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>' };
// old category addresses keep working: each one redirects to its new home
const LEGACY = { cybersecurity: 'hacks-breaches', 'privacy-data': 'privacy-vpn', 'browsers-ai': 'ai', 'web-technology': 'tech-news', 'online-safety': 'scams-safety', 'speed-productivity': 'how-to', 'phones-apps': 'phones-gadgets', security: 'hacks-breaches', privacy: 'privacy-vpn', productivity: 'how-to', performance: 'how-to', 'how-the-web-works': 'tech-news' };
const catSlug = name => (CATS.find(c => c[0] === name) || [name, name.toLowerCase().replace(/[^a-z0-9]+/g, '-')])[1];

// ---------- helpers
const VERSIONED = ['style.css', 'blog.css', 'blog.js', 'push.js', 'analytics.js', 'ads.js', 'firebase-config.js'];
const ASSET_RE = new RegExp(`(href|src)="/(${VERSIONED.map(a => a.replace('.', '\\.')).join('|')})"`, 'g');
const unversion = s => s.replace(new RegExp(`((?:href|src)="/(?:${VERSIONED.map(a => a.replace('.', '\\.')).join('|')}))\\?v=[0-9a-f]{8}"`, 'g'), '$1"');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dec = s => s.replace(/&nbsp;/g, ' ').replace(/&mdash;|&ndash;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const strip = h => dec(h.replace(/<(script|style|svg|nav)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').replace(/([.!?])\1+/g, '$1').trim();
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const I_BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
const I_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>';
const I_BURGER = '<svg class="ib-open" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="ib-close" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

// ---------- read the articles
const SKIP = new Set(['index.html', 'about.html', 'contact.html', 'search.html', 'rss.html', 'advertise.html', 'editorial-standards.html']);
const posts = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html') && !SKIP.has(f))) {
  const h = read(path.join(dir, f)), slug = f.replace(/\.html$/, '');
  const m = re => { const x = h.match(re); return x ? strip(x[1]) : ''; };
  const title = m(/<h1[^>]*>([\s\S]*?)<\/h1>/), desc = m(/<p class="dek">([\s\S]*?)<\/p>/);
  const cat = m(/<header class="post-head">[\s\S]*?<(?:span|a) class="chip"[^>]*>([^<]+)</);
  const body = h.match(/<div class="post-layout">([\s\S]*?)<\/article>/);
  const meta = m(/<div class="byline">[\s\S]*?<span>([\s\S]*?)<\/span>/);
  const alt = (h.match(/<figure class="post-hero">[\s\S]*?alt="([^"]*)"/) || [, ''])[1];
  if (!title || !body || !cat) { console.warn('skipped', f); continue; }
  const date = (meta.match(/\d{1,2} \w{3} \d{4}/) || [''])[0], mins = +((meta.match(/(\d+) min read/) || [, 0])[1]);
  posts.push({ slug, title, desc, cat, cs: catSlug(cat), date, mins, ms: Date.parse(date + ' 08:00 UTC') || 0, alt, text: strip(body[1].replace(/<!--adx-->[\s\S]*?<!--\/adx-->/g, '')) });
}
posts.sort((a, b) => b.ms - a.ms || a.title.localeCompare(b.title));
const usedCats = CATS.filter(c => posts.some(p => p.cs === c[1]));
const count = c => posts.filter(p => p.cs === c).length;

// ---------- shared chrome
// the blog's logo: the site logo is the "o" in "Blog"
const BRAND = '<a class="bbrand" href="/blog/" aria-label="Rapid+ Blog"><span class="blg" aria-hidden="true"><span class="blg-k"><i>R</i><i>A</i><i>P</i><i>I</i><i>D</i><b>+</b></span><span class="blg-w">Bl<img src="/assets/logo.png" alt="">g</span></span></a>';
const header = current => `<header class="bnav" id="bnav"><div class="wrap">
  ${BRAND}
  <nav class="bnav-cats" aria-label="Categories"><a href="/blog/"${current === 'all' ? ' aria-current="page"' : ''}>All</a>${usedCats.map(([l, s]) => `<a href="/blog/category/${s}"${current === s ? ' aria-current="page"' : ''} style="--cc:${CAT_COLOR[s] || '#ff7a45'}">${l}</a>`).join('')}</nav>
  <div class="bnav-r">
${PUSH_ON ? `<button type="button" class="bicon bnotify" id="bnotify" aria-label="Get an alert for new articles" title="Get an alert for new articles" hidden>${I_BELL}</button>` : ''}
    <a class="bicon" id="bsearch" href="/blog/search" aria-label="Search articles" title="Search (press /)">${I_SEARCH}</a>
    <a class="btn primary sm bnav-dl" href="/download">Download</a>
    <button type="button" class="bicon bburger" id="bburger" aria-label="Menu" aria-expanded="false" aria-controls="bmenu">${I_BURGER}</button>
  </div>
</div>
<nav class="bmenu" id="bmenu" aria-label="Menu">
  <div class="bmenu-in">
    <form class="bm-search" action="/blog/search" method="get" role="search">${I_SEARCH}<input type="search" name="q" placeholder="Search articles" aria-label="Search articles" autocomplete="off"></form>
    <p class="bmenu-h">Topics</p>
    <ul class="bm-list">
      <li><a href="/blog/" style="--cc:#fff"><span class="bm-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg></span>All articles<i>${posts.length}</i></a></li>
      ${usedCats.map(([l, s]) => `<li><a href="/blog/category/${s}"${current === s ? ' aria-current="page"' : ''} style="--cc:${CAT_COLOR[s] || '#ff7a45'}"><span class="bm-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${CAT_ICON[s] || ''}</svg></span>${l}<i>${count(s)}</i></a></li>`).join('')}
    </ul>
    <p class="bmenu-h">Rapid+ Blog</p>
    <div class="bm-links"><a href="/blog/about">About</a><a href="/blog/editorial-standards">Editorial standards</a><a href="/blog/contact">Contact</a><a href="/blog/advertise">Advertise</a></div>
    <div class="bm-gets"><a class="m-get and" href="/download-android"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2 18.5C2.3 13.2 6.7 9 12 9s9.7 4.2 10 9.5zM7.5 13.3a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 1 0 0-2.4zm9 0a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 1 0 0-2.4z"/><path d="M6.4 6l2.4 4.2M17.6 6l-2.4 4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg><span><small>Get it for</small>Android</span></a><a class="m-get win" href="/download-windows"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z"/></svg><span><small>Get it for</small>Windows</span></a></div>
    <div class="bm-foot"><a href="https://www.facebook.com/rapidplusbrowser" target="_blank" rel="noopener">Facebook</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div>
  </div>
</nav></header>`;

const footer = `<footer class="bfoot">
<div class="bf-art" aria-hidden="true"><i class="bf-ring"></i><i class="bf-ring two"></i><i class="bf-p r"></i><i class="bf-p b"></i><i class="bf-p y"></i><i class="bf-p y two"></i></div>
<div class="wrap">
  ${BRAND}
  <i class="bf-hair" aria-hidden="true"></i>
  <p class="bf-line">Clear stories. Real sources.</p>
  <nav class="bf-topics" aria-label="Topics">${usedCats.map(([l, s]) => `<a href="/blog/category/${s}">${l}</a>`).join('')}<a href="/blog/">All articles</a></nav>
  <nav class="bf-more" aria-label="More"><a href="/blog/about">About</a><a href="/blog/editorial-standards">Editorial standards</a><a href="/blog/contact">Contact</a><a href="/blog/advertise">Advertise</a><a href="/">Rapid+ Browser</a><a href="/download-android">Download for Android</a><a href="/download-windows">Download for Windows</a></nav>
  <nav class="bf-more" aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Use</a><a href="/privacy#analytics" data-privacy-choice>Privacy choices</a><a href="mailto:admin@rapidplusbrowser.online">Email us</a></nav>
  <div class="bf-end"><div class="bf-soc"><a href="https://www.facebook.com/profile.php?id=1542076678983498" target="_blank" rel="noopener">Blog on Facebook</a><a href="https://www.facebook.com/rapidplusbrowser" target="_blank" rel="noopener">Browser on Facebook</a><a href="https://www.facebook.com/share/g/1FB6wQ3y61/" target="_blank" rel="noopener">Community</a><a href="/blog/rss">RSS feed</a></div><p>© 2027 HM Dev Studio</p></div>
</div></footer>`;
const DLBAR = '<div class="dlbar"><img src="/assets/logo.png" alt=""><div><b>Rapid+ Browser</b>Free, always</div><a class="btn primary" href="/download">Get app</a></div>';
const SCRIPTS = `<script>
if(/\\.html$/.test(location.pathname)){var cp=location.pathname.replace(/index\\.html$/,'').replace(/\\.html$/,'')||'/';history.replaceState(null,'',cp+location.search+location.hash)}
</script>
<script src="/firebase-config.js"></script>
<script type="module" src="/analytics.js"></script>
<script type="module" src="/blog.js"></script>
<script src="/newyear.js" defer></script>${PUSH_ON ? `
<script type="module" src="/push.js"></script>` : ''}`;
const OG_DEFAULT = '/assets/blog/og-default.jpg', OG_DEFAULT_ALT = 'Rapid+ Blog: clear stories, real sources';
const RSS_LINK = '<link rel="alternate" type="application/rss+xml" title="Rapid+ Blog" href="/blog/feed.xml">';

// every list page has its own preview picture, drawn by tools/og.js
const ogFor = (name, title) => fs.existsSync(path.join(root, 'assets', 'og', name + '.jpg'))
  ? { ogImage: `/assets/og/${name}.jpg?v=3`, ogAlt: esc(title + ' | Rapid+') }
  : { ogImage: OG_DEFAULT, ogAlt: OG_DEFAULT_ALT };

const shell = ({ title, desc, canonical, robots, ogImage, ogAlt, ld, current, body, bodyClass }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${SITE}${canonical}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png"><link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="website"><meta property="og:site_name" content="Rapid+ Blog">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${canonical}"><meta property="og:image" content="${SITE}${ogImage}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">${ogAlt ? `<meta property="og:image:alt" content="${ogAlt}">` : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}${ogImage}">
<meta name="robots" content="${robots || 'index, follow, max-image-preview:large'}">
${(ld || []).map(j => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&display=swap">
${RSS_LINK}
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/blog.css">
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${header(current)}
<main>
${body}
</main>
${footer}
${DLBAR}
${SCRIPTS}
</body></html>
`;

// ---------- listing pieces
const meta = p => `<div class="postmeta"><span>${esc(p.date)}</span><span class="dot">·</span><span>${p.mins} min read</span></div>`;
const featured = p => `<a class="feature-post" data-slug="${p.slug}" href="/blog/${p.slug}"><div class="thumb"><img src="/assets/blog/${p.slug}.jpg" width="1200" height="630" alt="${p.alt}" fetchpriority="high"></div><div class="txt"><span class="chip">${esc(p.cat)}</span><h2>${esc(p.title)}</h2><p>${esc(p.desc)}</p>${meta(p)}</div></a>`;
const item = p => `<div class="pitem" data-slug="${p.slug}"><a class="pthumb" href="/blog/${p.slug}" tabindex="-1" aria-hidden="true"><img src="/assets/blog/${p.slug}.jpg" width="1200" height="630" alt="" loading="lazy"></a><div class="ptxt"><a class="chip" href="/blog/category/${p.cs}">${esc(p.cat)}</a><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3><p>${esc(p.desc)}</p>${meta(p)}</div></div>`;
const list = items => `<div class="plist" id="list">${items.map(item).join('')}</div>`;
const side = current => `<aside class="side" aria-label="Sidebar">
  <div class="side-ad">${adUnit('sidebar', current ? usedCats.findIndex(c => c[1] === current) + 1 : 0, 'side')}</div>
  <form class="side-search" action="/blog/search" method="get" role="search"><input type="search" name="q" placeholder="Search articles…" aria-label="Search articles" autocomplete="off"><button type="submit" aria-label="Search">${I_SEARCH}</button></form>
  <section class="side-card"><h3>Categories</h3><ul class="side-cats">${usedCats.map(([l, s]) => `<li><a href="/blog/category/${s}"${current === s ? ' class="on"' : ''} style="--cc:${CAT_COLOR[s] || '#ff7a45'}">${l}<i>${count(s)}</i></a></li>`).join('')}</ul></section>
  <section class="side-card" id="popular"><h3>Popular articles</h3><ol class="side-pop">${posts.slice(0, 5).map(p => `<li data-slug="${p.slug}"><a href="/blog/${p.slug}">${esc(p.title)}</a><span class="sv"></span></li>`).join('')}</ol></section>
  <div data-subscribe="sidebar"></div>
</aside>`;
const chipsNav = current => `<nav class="cats cats-m" aria-label="Categories"><a href="/blog/"${current ? '' : ' class="on"'}>All<i>${posts.length}</i></a>${usedCats.map(([l, s]) => `<a href="/blog/category/${s}"${current === s ? ' class="on"' : ''} style="--cc:${CAT_COLOR[s] || '#ff7a45'}">${l}<i>${count(s)}</i></a>`).join('')}</nav>`;
const crumbLd = (...items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
const publisher = { '@type': 'Organization', name: 'HM Dev Studio', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/assets/logo.png' } };

// ---------- ad slot (tools/ads.json); with no live ad the "Advertise here" banner is shown
const adsCfg = (() => { try { return JSON.parse(read(path.join(__dirname, 'ads.json'))); } catch (e) { return { ads: [] }; } })();
const adToday = new Date().toISOString().slice(0, 10);
const liveAds = slot => (adsCfg.ads || []).filter(a => a && a.active !== false && (a.slot || 'home-top') === slot && a.url && a.title && (!a.from || a.from <= adToday) && (!a.to || a.to >= adToday));
const AD_ICONS = {
  brand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3z"/></svg>',
  business: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6"/></svg>',
  service: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6z"/></svg>'
};
const adHouse = `<a class="adbanner" href="/blog/advertise" aria-label="Advertise your brand, business or service on Rapid+ Blog. See how it works.">
  <span class="adtag">Ad space</span>
  <div class="adb-txt">
    <h2><span class="sr">Advertise your brand, business or service here</span><span aria-hidden="true">Advertise your<br class="mbr"> <span class="adwords"><b>Brand</b><b>Business</b><b>Service</b></span> here</span></h2>
    <p>Put your name in front of readers who care about browsers, privacy and security. Tap to see the requirements and get in touch.</p>
    <span class="adcta">See how it works<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span>
  </div>
  <div class="adart" aria-hidden="true">
    <i class="adring r1"></i><i class="adring r2"></i>
    <div class="admain"><span>YOUR AD</span><em></em></div>
    <div class="adc c1">${AD_ICONS.brand}<span>Brand</span></div>
    <div class="adc c2">${AD_ICONS.business}<span>Business</span></div>
    <div class="adc c3">${AD_ICONS.service}<span>Service</span></div>
  </div>
</a>`;
const adPaid = a => `<a class="adpaid" href="${esc(a.url)}" target="_blank" rel="sponsored nofollow noopener">${a.image ? `<span class="adp-img"><img src="${esc(a.image)}" width="1200" height="630" alt="" loading="lazy"></span>` : ''}<span class="adp-txt"><span class="adtag">Sponsored${a.sponsor ? ' · ' + esc(a.sponsor) : ''}</span><strong>${esc(a.title)}</strong>${a.text ? `<span class="adp-p">${esc(a.text)}</span>` : ''}<span class="adcta">${esc(a.cta || 'Learn more')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></span></span></a>`;
// house ads (our own apps) rotate through the slots listed in ads.json; a live paid ad for a slot replaces them
const HOUSE = adsCfg.house || {}, SLOT_CFG = adsCfg.slots || {};
const I_PLAY = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 3.5v17l14-8.5L5 3.5z"/></svg>';
const houseFor = (slot, n) => { const list = SLOT_CFG[slot] || []; const id = list.length ? list[Math.abs(n) % list.length] : null; return id && HOUSE[id] ? [id, HOUSE[id]] : null; };
const TOAST_ICON = Object.fromEntries(Object.entries({
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>'
}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`]));
const houseCard = (slot, id, h, fmt) => {
  const t = h.theme || {}, shots = h.shots || [];
  // phones, front first: a screen video (loaded by blog.js once visible) takes the front one when the ad has it
  const screens = (h.video ? [`<video muted loop playsinline preload="none" poster="${h.poster}" data-src="${h.video}" width="432" height="936"></video>`] : []).concat(shots.map(src => `<img src="${src}" width="360" height="780" alt="" loading="lazy">`)).slice(0, fmt === 'banner' ? 2 : 1);
  return `<a class="hx hx-${fmt}${h.video ? ' hx-hasvid' : ''}" href="${esc((h.url || '').replace('{slot}', slot))}" target="_blank" rel="noopener" data-ad="${id}-${slot}" style="--b1:${t.bg1};--b2:${t.bg2};--ac:${t.accent};--ink:${t.ink}">
  <span class="hx-fx" aria-hidden="true"><i class="hx-b1"></i><i class="hx-b2"></i><i class="hx-beam"></i>${'<i class="hx-spark"></i>'.repeat(8)}</span>
  <span class="hx-txt">
    <span class="hx-brand"><img src="${h.logo}" width="40" height="40" alt=""><b>${esc(h.name)}</b></span>
    <strong>${esc(h.tagline)}</strong>
    <span class="hx-p">${esc(h.text)}</span>
    <span class="hx-chips">${(h.chips || []).map(c => `<i>${esc(c)}</i>`).join('')}</span>
    <span class="hx-cta">${I_PLAY}${esc(h.cta || 'Learn more')}</span>
  </span>
  <span class="hx-art" aria-hidden="true"><span class="hx-glow"></span>${screens.map((m, i) => `<span class="hx-ph hx-ph${i + 1}">${m}</span>`).join('')}${(h.toasts || []).slice(0, 3).map(([ic, a, b], i) => `<span class="hx-toast hx-t${i + 1}"><span class="hx-ti">${TOAST_ICON[ic] || TOAST_ICON.check}</span><span><b>${esc(a)}</b><small>${esc(b)}</small></span></span>`).join('')}<span class="hx-ring"></span></span>
</a>`;
};
const adUnit = (slot, n = 0, fmt = 'banner') => {
  const live = liveAds(slot).slice(0, 1), hf = houseFor(slot, n);
  const inner = live.length ? live.map(adPaid).join('') : hf ? houseCard(slot, hf[0], hf[1], fmt) : adHouse;
  return `<aside class="adx adx-${fmt}" aria-label="Advertisement"><div class="adx-top"><span>Ad</span><a href="/blog/advertise">Advertise here</a></div>${inner}</aside>`;
};
const adSlot = (slot, n = 0, fmt = 'banner') => `<section class="adslot"><div class="wrap">${adUnit(slot, n, fmt)}</div></section>`;

// ---------- home (all posts)
const top = posts[0];
// Magazine home: a hero, then one section per category, each in its own layout.
const HOME_ORDER = ['hacks-breaches', 'phones-gadgets', 'tech-news', 'scams-safety', 'privacy-vpn', 'ai', 'how-to'];
const img = (p, eager) => `<img src="/assets/blog/${p.slug}.jpg" width="1200" height="630" alt="${eager ? p.alt : ''}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const catChip = p => `<a class="chip" href="/blog/category/${p.cs}" style="--cc:${CAT_COLOR[p.cs] || '#ff7a45'}">${esc(p.cat)}</a>`;
const card = (p, cls = '') => `<article class="hcard ${cls}" data-slug="${p.slug}"><a class="hthumb" href="/blog/${p.slug}" tabindex="-1" aria-hidden="true">${img(p)}</a><div class="htxt">${catChip(p)}<h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3>${cls.includes('big') ? `<p>${esc(p.desc)}</p>` : ''}${meta(p)}</div></article>`;
const row = (p, n) => `<article class="hrow" data-slug="${p.slug}">${n ? `<span class="hnum">${n}</span>` : ''}<a class="hthumb" href="/blog/${p.slug}" tabindex="-1" aria-hidden="true">${img(p)}</a><div class="htxt"><h3><a href="/blog/${p.slug}">${esc(p.title)}</a></h3>${meta(p)}</div></article>`;
const over = p => `<article class="hovc" data-slug="${p.slug}"><a href="/blog/${p.slug}">${img(p)}<span class="hovc-txt"><span class="chip" style="--cc:${CAT_COLOR[p.cs] || '#ff7a45'}">${esc(p.cat)}</span><span class="hovc-h">${esc(p.title)}</span></span></a></article>`;
const LAYOUTS = {
  grid: ps => `<div class="lay-grid">${ps.slice(0, 3).map(p => card(p)).join('')}</div>`,
  lead: ps => `<div class="lay-lead">${card(ps[0], 'big')}<div class="lay-side">${ps.slice(1, 5).map(p => row(p)).join('')}</div></div>`,
  overlay: ps => `<div class="lay-over">${ps.slice(0, 2).map(over).join('')}</div>${ps.length > 2 ? `<div class="lay-under">${ps.slice(2, 5).map(p => row(p)).join('')}</div>` : ''}`,
  duo: ps => `<div class="lay-duo">${ps.slice(0, 6).map((p, i) => card(p, i < 2 ? 'big' : '')).join('')}</div>`,
  numbered: ps => `<div class="lay-num">${ps.slice(0, 6).map((p, i) => row(p, i + 1)).join('')}</div>`
};
const LAYOUT_FOR = ['lead', 'grid', 'overlay', 'duo', 'numbered', 'grid', 'lead'];
function homeHero() {
  const [a, ...rest] = posts;
  return `<section class="hhero"><div class="wrap"><div class="hhero-in">
  <a class="hhero-main" href="/blog/${a.slug}" data-slug="${a.slug}">${img(a, true)}<span class="hhero-txt"><span class="chip" style="--cc:${CAT_COLOR[a.cs] || '#ff7a45'}">${esc(a.cat)}</span><span class="hhero-h">${esc(a.title)}</span><span class="hhero-p">${esc(a.desc)}</span></span></a>
  <div class="hhero-side"><h2 class="hlabel">Top stories</h2>${rest.slice(0, 4).map(p => row(p)).join('')}</div>
</div></div></section>`;
}
function homeSections() {
  const shown = new Set(posts.slice(0, 5).map(p => p.slug));
  return HOME_ORDER.map(s => CATS.find(c => c[1] === s)).filter(Boolean).map(([name, s, blurb], i) => {
    const all = posts.filter(p => p.cs === s); if (!all.length) return '';
    const fresh = all.filter(p => !shown.has(p.slug)); const ps = fresh.length >= 3 ? fresh : all;
    let lay = LAYOUT_FOR[i % LAYOUT_FOR.length];
    if (lay === 'duo' && ps.length < 6) lay = 'grid';
    if (lay === 'numbered' && ps.length < 4) lay = 'grid';
    return `<section class="hsec" style="--cc:${CAT_COLOR[s] || '#ff7a45'}" aria-labelledby="h-${s}"><div class="wrap">
  <div class="hsec-h"><span class="hsec-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${CAT_ICON[s] || ''}</svg></span><div><h2 id="h-${s}"><a href="/blog/category/${s}">${esc(name)}</a></h2><p>${esc(blurb)}</p></div><a class="hsec-all" href="/blog/category/${s}">See all ${all.length}${CHEV}</a></div>
  ${LAYOUTS[lay](ps)}
</div></section>`;
  }).map((h, i) => i === 2 ? h + '\n' + adSlot('home-mid', 0, 'banner') : h).join('\n');
}
write(path.join(dir, 'index.html'), shell({
  title: 'Rapid+ Blog (Rapid Plus Blog): Browser Privacy and Security',
  desc: 'Rapid Plus Blog from the team behind Rapid+ Browser: researched guides on browser privacy, security news, VPNs, fingerprinting, passkeys and how the web works.',
  canonical: '/blog/', ...ogFor('blog-home', 'Rapid+ Blog'), bodyClass: 'hub', current: 'all',
  ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'Rapid+ Blog', alternateName: ['Rapid Plus Blog', 'RapidPlus Blog'], description: 'Researched guides on browser privacy, security and how the web works, from the team behind Rapid+ Browser.', inLanguage: 'en', url: SITE + '/blog/', publisher, blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}/blog/${p.slug}` })) }, crumbLd(['Home', '/'], ['Blog', '/blog/'])],
  body: `<section class="blogtop slim"><div class="wrap">
  <h1 class="sr-only">Rapid+ Blog: latest articles</h1>
  ${chipsNav(null)}
</div></section>
${homeHero()}
${adSlot('home-top')}
${homeSections()}
<section class="bloglist"><div class="wrap homegrid">
  <div class="homemain">
    <h2 class="listh" id="all">Latest articles</h2>
    ${list(posts.slice(0, 8))}
    <a class="searchall" href="/blog/search">Search all ${posts.length} articles${CHEV}</a>
  </div>
  ${side(null)}
</div></section>`
}));

// ---------- category pages
fs.mkdirSync(path.join(dir, 'category'), { recursive: true });
for (const [name, s, blurb] of usedCats) {
  const ps = posts.filter(p => p.cs === s), lead = ps[0];
  write(path.join(dir, 'category', s + '.html'), shell({
    title: `${name} Articles | Rapid+ Blog`, desc: `${blurb} ${ps.length} ${ps.length === 1 ? 'article' : 'articles'} from the Rapid+ Blog.`,
    canonical: `/blog/category/${s}`, ...ogFor('blog-cat-' + s, name), current: s,
    ld: [crumbLd(['Home', '/'], ['Blog', '/blog/'], [name, `/blog/category/${s}`])],
    body: `<section class="blogtop cat" style="--cc:${CAT_COLOR[s] || '#ff7a45'}"><div class="wrap">
  <div class="crumbs"><a href="/blog/">Rapid+ Blog</a> / ${esc(name)}</div>
  <h1>${esc(name)}</h1>
  <p>${esc(blurb)} <span class="muted-count">${ps.length} ${ps.length === 1 ? 'article' : 'articles'}.</span></p>
  ${chipsNav(s)}
</div></section>
${adSlot('category-top', usedCats.findIndex(c => c[1] === s), 'banner')}
<section class="bloglist"><div class="wrap homegrid">
  <div class="homemain">
    ${list(ps)}
  </div>
  ${side(s)}
</div></section>`
  }));
}
// old category pages become redirects to their new category
for (const [old, now] of Object.entries(LEGACY)) if (!CATS.some(c => c[1] === old)) write(path.join(dir, 'category', old + '.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved | Rapid+ Blog</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}/blog/category/${now}"><meta http-equiv="refresh" content="0;url=/blog/category/${now}"></head><body><p>This category moved to <a href="/blog/category/${now}">/blog/category/${now}</a>.</p></body></html>
`);

// ---------- search page
write(path.join(dir, 'search.html'), shell({
  title: 'Search | Rapid+ Blog', desc: 'Search every Rapid+ Blog article by title and full text.', canonical: '/blog/search', robots: 'noindex, follow',
  ...ogFor('blog-search', 'Search the blog'),
  body: `<section class="sx"><div class="wrap">
  <p class="sx-eyebrow">Search the blog</p>
  <h1 class="sx-h">Find anything we have written</h1>
  <form class="sx-bar open" id="sform" action="/blog/search" method="get" role="search">
    <span class="sx-lens">${I_SEARCH}</span>
    <input id="sq" type="search" name="q" placeholder="Search articles" aria-label="Search articles" autocomplete="off" spellcheck="false" enterkeyhint="search">
    <button type="button" class="sx-clear" id="sclear" hidden>Clear</button>
    <button class="sx-go" type="submit">Search</button>
  </form>
  <p class="sx-count">${posts.length} articles in ${usedCats.length} topics</p>
</div></section>
<section class="sx-body"><div class="wrap">
  <div class="bs-cats" id="sfilters" aria-label="Filter by topic" hidden></div>
  <p class="bs-note" id="sstatus" role="status" hidden></p>
  <div id="sres"></div>
  <noscript><p class="bs-note">Search needs JavaScript. You can still <a href="/blog/">browse all topics</a>.</p></noscript>
</div></section>`
}));

// ---------- RSS feed
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Rapid+ Blog</title><link>${SITE}/blog/</link><description>Guides on browser privacy, security, speed and how the web works, from the team behind Rapid+ Browser.</description><language>en</language>
<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
<lastBuildDate>${new Date(top.ms).toUTCString()}</lastBuildDate>
${posts.map(p => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}</link><guid isPermaLink="true">${SITE}/blog/${p.slug}</guid><pubDate>${new Date(p.ms).toUTCString()}</pubDate><category>${esc(p.cat)}</category><description>${esc(p.desc)}</description></item>`).join('\n')}
</channel></rss>
`;
write(path.join(dir, 'feed.xml'), rss);

// A normal page that explains the feed (linked from the footer, menu and sidebar). Feed readers use feed.xml directly.
write(path.join(dir, 'rss.html'), shell({
  title: 'RSS Feed | Rapid+ Blog', desc: 'Follow Rapid+ Blog in your news reader with the RSS feed.', canonical: '/blog/rss',
  ...ogFor('blog-rss', 'RSS feed'),
  body: `<section class="pagebody"><div class="wrap">
  <div class="crumbs"><a href="/blog/">Rapid+ Blog</a> / RSS feed</div>
  <h1>RSS feed</h1>
  <p class="lead">Get every new article in your news reader, with no account needed.</p>
  <div class="contact-card">
    <div><span class="k">Feed address</span><span class="email feedurl">${SITE}/blog/feed.xml</span></div>
    <button type="button" class="btn sm" data-copy="${SITE}/blog/feed.xml">Copy address</button>
  </div>
  <h2>How to use it</h2>
  <ol>
    <li>Open a feed reader such as Feedly, Inoreader or NetNewsWire.</li>
    <li>Choose "Add feed" and paste the address above.</li>
    <li>New Rapid+ Blog articles will show up there as soon as they are published.</li>
  </ol>
  <p>Prefer email? You can <a href="#subscribe">get new articles by email</a> instead.</p>
  <div id="subscribe" data-subscribe="rss" class="nlsec-inline"></div>
</div></section>`
}));

// ---------- advertise page
write(path.join(dir, 'advertise.html'), shell({
  title: 'Advertise | Rapid+ Blog', desc: 'Advertise your brand, business or service on the Rapid+ Blog. Ad formats, requirements, and a form to get in touch.', canonical: '/blog/advertise',
  ...ogFor('blog-advertise', 'Advertise with us'), ld: [crumbLd(['Home', '/'], ['Blog', '/blog/'], ['Advertise', '/blog/advertise'])],
  body: `<section class="pagebody adpage"><div class="wrap">
  <div class="crumbs"><a href="/blog/">Rapid+ Blog</a> / Advertise</div>
  <h1>Advertise on Rapid+ Blog</h1>
  <p class="lead">Show your brand, business or service to people who read about browsers, privacy and security. Ads are clearly labelled, and they never change what we write.</p>

  <h2>What you get</h2>
  <div class="adgrid">
    <div class="adbox"><b>Top banner</b><span>A sponsored card right under "Latest articles" on the blog home page, with your image, a short headline, a line of text and a button to your site.</span></div>
    <div class="adbox"><b>Clear label</b><span>Every ad is marked "Sponsored" and links out with rel="sponsored", so readers and search engines can tell it is paid.</span></div>
    <div class="adbox"><b>Your dates</b><span>You choose the start and end date. The ad goes live and comes down on those days.</span></div>
  </div>
  <p>Prices depend on the format and how long the ad runs. Send us your details with the form below and we will reply with a quote by email.</p>

  <h2>What we need from you</h2>
  <ul class="adreq">
    <li><b>Headline:</b> up to 60 characters.</li>
    <li><b>Text:</b> up to 120 characters, plain and honest.</li>
    <li><b>Button text:</b> one to three words, such as "Visit site" or "Try it free".</li>
    <li><b>Link:</b> an https address that opens a working page about what the ad says.</li>
    <li><b>Image:</b> 1200 x 630 pixels as JPG, PNG, WebP or GIF, under 300 KB. A short animated GIF or WebP is welcome. No flashing, and no text that is too small to read.</li>
    <li><b>Who you are:</b> your name or company, a website and an email we can reach you at.</li>
    <li><b>Dates:</b> when the ad should start and for how long.</li>
  </ul>

  <h2>What we do not accept</h2>
  <ul class="adreq">
    <li>Adult content, gambling, weapons, drugs, or anything illegal where our readers live.</li>
    <li>Scams, fake discounts, fake reviews, or claims that cannot be backed up, such as "100% anonymous" or "unhackable".</li>
    <li>Malware, adware, cracked software, or tools made to harm or spy on people.</li>
    <li>Misleading ads that look like articles, system warnings or buttons.</li>
    <li>Privacy or security products that hide who runs them or where to find their policy.</li>
  </ul>
  <p>We may refuse or remove an ad at any time if it breaks these rules or the page it points to changes. We read every ad and the page behind it before it goes live.</p>

  <h2>How it works</h2>
  <ol class="adsteps">
    <li><b>Tell us what you want.</b> Fill in the form below. It opens an email to us with your details.</li>
    <li><b>We reply</b> with a quote, the exact sizes and a date that is free.</li>
    <li><b>You send the image and text.</b> We check them, show you how the ad will look, and agree on dates.</li>
    <li><b>It goes live</b> on the day you chose.</li>
  </ol>

  <h2 id="contact">Get in touch</h2>
  <form class="adform" id="adform" novalidate>
    <div class="adrow"><label>Your name<input name="name" autocomplete="name" required></label><label>Company or brand<input name="company" autocomplete="organization"></label></div>
    <div class="adrow"><label>Email<input name="email" type="email" autocomplete="email" required></label><label>Website<input name="website" type="url" inputmode="url" placeholder="https://"></label></div>
    <div class="adrow"><label>What are you advertising?<select name="type"><option>Brand</option><option>Business</option><option>Service</option><option>Product or app</option><option>Event or other</option></select></label><label>Start date (if you know it)<input name="start" type="date"></label></div>
    <label>Tell us about the ad<textarea name="message" rows="5" placeholder="What you offer, who it is for, and the page the ad should link to." required></textarea></label>
    <p class="adnote">Pressing the button opens your email app with the message filled in, addressed to us. Nothing is sent from this page.</p>
    <button type="submit" class="btn primary">Prepare my email</button>
    <div class="adfail" id="adfail" hidden><p>If your email app did not open, copy the text below and send it to <a href="mailto:admin@rapidplusbrowser.online">admin@rapidplusbrowser.online</a>.</p><textarea id="adtext" rows="8" readonly></textarea><button type="button" class="btn sm" id="adcopy">Copy text</button></div>
  </form>
  <div class="contact-card" style="margin-top:22px">
    <div><span class="k">Email</span><a class="email" href="mailto:admin@rapidplusbrowser.online?subject=Advertising%20on%20Rapid%2B%20Blog">admin@rapidplusbrowser.online</a></div>
    <button type="button" class="btn sm" data-copy="admin@rapidplusbrowser.online">Copy address</button>
  </div>
  <p class="adnote">Prefer chat? Message us on <a href="https://t.me/hasanmahmud_dev" target="_blank" rel="noopener">Telegram</a>.</p>
</div></section>
<script src="/ads.js" defer></script>`
}));

// ---------- search index
write(path.join(dir, 'search.json'), JSON.stringify(posts.map(p => ({ slug: p.slug, title: p.title, desc: p.desc, cat: p.cat, cs: p.cs, date: p.date, mins: p.mins, text: p.text }))));

// ---------- keep every other blog page in step (articles, about, contact)
const files = [...fs.readdirSync(dir).filter(f => f.endsWith('.html') && !['index.html', 'search.html'].includes(f)).map(f => path.join(dir, f))];
for (const f of files) {
  let s = read(f); const crlf = s.includes('\r\n'); s = s.split('\r\n').join('\n'); const before = s;
  s = unversion(s);
  // the author is shown by the logo's three parts, side by side like a team, with the date on its own line
  const CREW = '<i class="crew" aria-hidden="true"><i></i><i></i><i></i></i>';
  s = s.replace('<div class="byline"><img src="/assets/logo.png" alt="">', () => '<div class="byline">' + CREW).replace(/(<div class="byline">[\s\S]{0,160}?<b>Rapid\+ Team<\/b>) · /, '$1<br>').replace('<div class="post-end"><img src="/assets/logo.png" alt="">', () => '<div class="post-end">' + CREW);
  s = s.replace('family=Geist:wght@300;400;500;600;700;800&display=swap', 'family=Geist:wght@300;400;500;600;700;800;900&display=swap'); // the logo is set in 900
  s = s.replace(/<header class="bnav"[\s\S]*?<\/header>/, () => header(null));
  s = s.replace(/<footer class="bfoot">[\s\S]*?<\/footer>/, () => footer);
  if (!s.includes('application/rss+xml')) s = s.replace('<link rel="stylesheet" href="/style.css">', () => RSS_LINK + '\n<link rel="stylesheet" href="/style.css">');
  // article alerts run on every blog page, not only the home and category pages
  if (PUSH_ON && !s.includes('src="/push.js"')) s = s.replace('<script type="module" src="/blog.js"></script>', () => '<script type="module" src="/blog.js"></script>\n<script type="module" src="/push.js"></script>');
  if (!PUSH_ON) s = s.replace('\n<script type="module" src="/push.js"></script>', '');
  // temporary New Year page effect (newyear.js switches itself off on 8 Jan 2027)
  if (!s.includes('/newyear.js')) s = s.replace('<script type="module" src="/blog.js"></script>', () => '<script type="module" src="/blog.js"></script>\n<script src="/newyear.js" defer></script>');
  const p = posts.find(x => f.endsWith(path.sep + x.slug + '.html'));
  if (!p) {
    // about, contact, rss and advertise: point each one at its own preview picture
    const name = path.basename(f, '.html'), title = (s.match(/<title>([^<|]+)/) || [, 'Rapid+ Blog'])[1].trim();
    const og = ogFor('blog-' + name, dec(title));
    s = s.replace(/<meta property="og:image:(?:width|height|alt)" content="[^"]*">/g, '').replace(/<meta name="twitter:image" content="[^"]*">/g, '');
    s = s.replace(/<meta property="og:image" content="[^"]*">/, () => `<meta property="og:image" content="${SITE}${og.ogImage}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${og.ogAlt}">`);
    s = s.replace('<meta name="twitter:card" content="summary_large_image">', () => `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}${og.ogImage}">`);
  }
  if (p) {
    s = s.replace(/(<header class="post-head">[\s\S]*?)<(?:span|a) class="chip"[^>]*>([^<]+)<\/(?:span|a)>/, (m, a, c) => `${a}<a class="chip" href="/blog/category/${p.cs}">${c}</a>`);
    s = s.replace(/<div class="crumbs"><a href="\/blog\/">Rapid\+ Blog<\/a> \/ (?:<a[^>]*>)?([^<]+)(?:<\/a>)?<\/div>/, (m, c) => `<div class="crumbs"><a href="/blog/">Rapid+ Blog</a> / <a href="/blog/category/${p.cs}">${c}</a></div>`);
  }
  if (p) {
    // only whole ad blocks come out. A stray marker once made this cut four sections out of an article.
    s = s.replace(/<!--adx--><aside\b(?:(?!<!--\/?adx-->)[\s\S])*?<\/aside><!--\/adx-->\n?/g, '').replace(/<!--\/?adx-->\n?/g, '');
    // "Keep reading" cards written by older versions of new-post.js showed "&amp;" to readers
    s = s.replace(/<section class="alt">[\s\S]*?<\/section>/, x => x.replace(/&amp;(amp|lt|gt|quot|#39);/g, '&$1;'));
    const n = posts.indexOf(p), prose = s.indexOf('<div class="prose">');
    if (prose > 0) {
      const h2s = [...s.slice(prose).matchAll(/<h2 id="/g)].map(m => prose + m.index);
      const endAt = s.indexOf('<h2 id="faq"', prose) > 0 ? s.indexOf('<h2 id="faq"', prose) : s.indexOf('<h2 id="sources"', prose);
      if (endAt > 0) s = s.slice(0, endAt) + '<!--adx-->' + adUnit('article-end', n, 'banner') + '<!--/adx-->\n' + s.slice(endAt);
      if (h2s.length >= 4 && h2s[2] < (endAt > 0 ? endAt : Infinity)) s = s.slice(0, h2s[2]) + '<!--adx-->' + adUnit('article-mid', n, 'inline') + '<!--/adx-->\n' + s.slice(h2s[2]);
    }
  }
  if (s !== before) fs.writeFileSync(f, crlf ? s.split('\n').join('\r\n') : s);
}

// ---------- home page: the three newest articles, so every new post is linked from the front page
{
  const hp = path.join(root, 'index.html'); let h = read(hp); const crlfH = h.includes('\r\n'); h = h.split('\r\n').join('\n');
  if (h.includes('<!--latest-posts-->')) {
    const cards = posts.slice(0, 3).map(p => '<div class="card"><h3><a href="/blog/' + p.slug + '">' + esc(p.title) + '</a></h3><p>' + esc(p.desc) + '</p></div>').join('');
    const block = '<!--latest-posts--><section><div class="wrap"><div class="center"><div class="eyebrow">Blog</div><h2 class="title">Latest from the Rapid+ Blog</h2><p class="sub">Researched guides on privacy, security and how the web works.</p></div><div class="grid">' + cards + '</div><div class="center"><a class="more" href="blog/">All articles</a></div></div></section><!--/latest-posts-->';
    h = h.replace(/<!--latest-posts-->[\s\S]*?<!--\/latest-posts-->/, () => block);
  }
  h = homeFresh(h);
  fs.writeFileSync(hp, crlfH ? h.split('\n').join('\r\n') : h);
}

// ---------- the "always updating" parts of the home page, filled from version.json and the newest articles:
// the release timeline and richer latest-article cards
function homeFresh(h) {
  let v = {}; try { v = JSON.parse(read(path.join(root, 'version.json'))); } catch (e) {}
  const and = v.versionName || '', win = (v.desktop || {}).version || '';
  const newest = posts[0];
  const weekAgo = (newest ? newest.ms : Date.now()) - 7 * 864e5;
  const thisWeek = posts.filter(p => p.ms > weekAgo).length;
  const fresh = p => newest && newest.ms - p.ms < 2 * 864e5;
  const DOT = '<span class="live-dot" aria-hidden="true"></span>';
  // release notes: split the version.json notes into sentences, one item each
  const items = notes => String(notes || '').split(/(?<=\.)\s+(?=[A-Z])/).filter(Boolean).slice(0, 3);
  const AND_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M2 18.5C2.3 13.2 6.7 9 12 9s9.7 4.2 10 9.5zM7.5 13.3a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 1 0 0-2.4zm9 0a1.2 1.2 0 1 0 0 2.4a1.2 1.2 0 1 0 0-2.4z"/><path d="M6.4 6l2.4 4.2M17.6 6l-2.4 4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>';
  const WIN_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z"/></svg>';
  const rel = (kind, icon, name, ver, notes, href) => `<div class="rel ${kind}"><b class="rel-name">${name}</b><span class="rel-meta">Version ${esc(ver)} · Free</span><i class="rel-line"></i><ul>${items(notes).map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="getbtn ${kind}" href="${href}">${icon}<b>Download for ${name}</b></a></div>`;
  const whats = `<!--whatsnew--><section id="whats-new"><div class="wrap">
  <div class="center"><div class="eyebrow">Get Rapid+</div><h2 class="title">One browser, two apps</h2><p class="sub">The latest versions and what changed in them.</p></div>
  <div class="rels">${rel('and', AND_I, 'Android', and, v.notes, '/download-android')}${rel('win', WIN_I, 'Windows', win, (v.desktop || {}).notes, (v.desktop || {}).url || '/download-windows')}</div>
  <div class="center"><a class="more" href="windows-releases">Windows release history <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a></div>
</div></section><!--/whatsnew-->`;
  const card = p => `<a class="hpost" href="/blog/${p.slug}"><span class="hpost-img"><img src="/assets/blog/${p.slug}.jpg" width="1200" height="630" alt="" loading="lazy">${fresh(p) ? '<span class="hpost-new">NEW</span>' : ''}</span><span class="hpost-txt"><span class="hpost-meta"><b>${esc(p.cat)}</b>${esc(p.date)}</span><span class="hpost-t">${esc(p.title)}</span></span></a>`;
  const latest = `<!--latest-posts--><section id="latest"><div class="wrap"><div class="center"><div class="eyebrow">${DOT}Fresh on the blog</div><h2 class="title">Latest from the Rapid+ Blog</h2><p class="sub">${thisWeek} new ${thisWeek === 1 ? 'article' : 'articles'} this week on security, scams, privacy and phones.</p></div><div class="hposts">${posts.slice(0, 6).map(card).join('')}</div><div class="center"><a class="more" href="blog/">All ${posts.length} articles</a></div></div></section><!--/latest-posts-->`;
  return h.replace(/<!--whatsnew-->[\s\S]*?<!--\/whatsnew-->/, () => whats)
    .replace(/<!--latest-posts-->[\s\S]*?<!--\/latest-posts-->/, () => latest)
    .replace(/href="\/?style\.css(\?v=[0-9a-f]{8})?"/, () => `href="/style.css?v=${require('crypto').createHash('sha1').update(fs.readFileSync(path.join(root, 'style.css'))).digest('hex').slice(0, 8)}"`);
}

// ---------- cache busting: every blog page links its CSS/JS with ?v=<content hash>, so a changed file is fetched
// at once instead of a stale cached copy breaking the new markup
{
  const ver = {};
  for (const a of VERSIONED) { try { ver[a] = require('crypto').createHash('sha1').update(fs.readFileSync(path.join(root, a))).digest('hex').slice(0, 8); } catch (e) {} }
  const pages = [...fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => path.join(dir, f)), ...fs.readdirSync(path.join(dir, 'category')).filter(f => f.endsWith('.html')).map(f => path.join(dir, 'category', f))];
  for (const f of pages) {
    const raw = read(f), crlf = raw.includes('\r\n');
    const s = unversion(raw.split('\r\n').join('\n')).replace(ASSET_RE, (m, attr, a) => ver[a] ? `${attr}="/${a}?v=${ver[a]}"` : m);
    const out = crlf ? s.split('\n').join('\r\n') : s;
    if (out !== raw) fs.writeFileSync(f, out);
  }
}

// ---------- sitemap: blog URLs
const smPath = path.join(root, 'sitemap.xml'); let sm = read(smPath); const crlf = sm.includes('\r\n'); sm = sm.split('\r\n').join('\n');
const today = '2026-11-01';
// redirected (old) category pages do not belong in the sitemap
for (const old of Object.keys(LEGACY)) sm = sm.replace(new RegExp(`  <url><loc>${SITE.replace(/[.+]/g, '\\$&')}/blog/category/${old}</loc>[^\\n]*\\n`, 'g'), '');
for (const [, s] of usedCats) {
  const loc = `${SITE}/blog/category/${s}`;
  if (!sm.includes(loc)) sm = sm.replace(`  <url><loc>${SITE}/blog/about</loc>`, () => `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>0.6</priority></url>\n  <url><loc>${SITE}/blog/about</loc>`);
}
if (!sm.includes(`${SITE}/blog/editorial-standards`)) sm = sm.replace(`  <url><loc>${SITE}/blog/about</loc>`, () => `  <url><loc>${SITE}/blog/editorial-standards</loc><lastmod>2026-12-25</lastmod><priority>0.4</priority></url>\n  <url><loc>${SITE}/blog/about</loc>`);
if (!sm.includes(`${SITE}/blog/advertise`)) sm = sm.replace(`  <url><loc>${SITE}/blog/about</loc>`, () => `  <url><loc>${SITE}/blog/advertise</loc><lastmod>${today}</lastmod><priority>0.4</priority></url>\n  <url><loc>${SITE}/blog/about</loc>`);
// the blog home and the category pages change whenever a new article is published: say so in the sitemap
{
  const newest = new Date(Math.max(0, ...posts.map(p => p.ms))).toISOString().slice(0, 10);
  const esc = SITE.replace(/[.+]/g, '\\$&');
  sm = sm.replace(new RegExp(`(<loc>${esc}/blog/(?:category/[a-z0-9-]+)?</loc><lastmod>)[0-9-]+`, 'g'), `$1${newest}`);
  sm = sm.replace(new RegExp(`(<loc>${esc}/blog/category/[a-z0-9-]+</loc><lastmod>)[0-9-]+`, 'g'), `$1${newest}`);
}
fs.writeFileSync(smPath, crlf ? sm.split('\n').join('\r\n') : sm);

console.log(`${posts.length} articles, ${usedCats.length} categories; home, category pages, search page, feed and search index written (${Math.round(fs.statSync(path.join(dir, 'search.json')).size / 1024)} KB index)`);
