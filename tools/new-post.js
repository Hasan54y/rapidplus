// Builds a finished blog article from a text file and a hero picture.
//   node tools/new-post.js spec.json
// spec.json: { "slug", "title", "dek", "description", "category", "date" (YYYY-MM-DD), "heroAlt", "type" (article type, see tools/EDITORIAL.md),
//              "evidence" (the evidence ledger: [{claim, url, excerpt, status}], checked word for word against the cited pages),
//              "modified" (YYYY-MM-DD, optional: shows an Updated date),
//              "body" (path to the article HTML: the <p>, <h2 id=..>, tables, FAQ <details>, Sources <ol class="sources">),
//              "hero" (path to a 1200x630 .jpg, or a .svg that is rendered to one with sharp) }
// It writes blog/<slug>.html and assets/blog/<slug>.jpg, adds the sitemap line, runs tools/build-blog.js (home, category
// pages, feed, search index) and checks the text for filler words and dashes. It exits with an error if the checks fail.
// Before anything is written it runs tools/gate.js (exit 1 = rejected, exit 3 = a person has to approve it first).
// Needs "sharp" only when the hero is an SVG:  npm i --no-save sharp
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), blogDir = path.join(root, 'blog'), SITE = 'https://rapidplusbrowser.online';
const CATEGORIES = { "Tech News": 'tech-news', "AI": 'ai', "Hacks & Breaches": 'hacks-breaches', "Scams & Safety": 'scams-safety', "Privacy & VPN": 'privacy-vpn', "Phones & Gadgets": 'phones-gadgets', "How-To": 'how-to' };
const FILLER = ['delve', 'landscape', 'ever-evolving', 'in today\'s', 'it\'s important to note', 'it is important to note', 'navigate the', 'leverage', 'robust', 'seamless', 'unlock', 'game-changer', 'game changer', 'tapestry', 'realm of', 'crucial', 'comprehensive', 'moreover', 'furthermore', 'testament', 'embark', 'empower', 'harness', 'cutting-edge', 'revolutioniz', 'in conclusion', 'dive into', 'deep dive', 'at the end of the day', 'treasure trove', '—', '–'];

const specPath = process.argv[2];
if (!specPath) { console.error('usage: node tools/new-post.js spec.json'); process.exit(2); }
const specDir = path.dirname(path.resolve(specPath));
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const fail = m => { console.error('ERROR: ' + m); process.exit(1); };
for (const k of ['slug', 'title', 'dek', 'description', 'category', 'date', 'heroAlt', 'body', 'hero']) if (!spec[k]) fail('spec is missing "' + k + '"');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(spec.slug) || spec.slug.length > 80) fail('slug must be lowercase words joined by hyphens');
const V2 = require('./gate-v2');
if (spec.type && !V2.TYPES.includes(spec.type)) fail('type must be one of: ' + V2.TYPES.join(', '));
if (spec.modified && (!/^\d{4}-\d{2}-\d{2}$/.test(spec.modified) || spec.modified < spec.date)) fail('modified must be YYYY-MM-DD and not before date');
if (!CATEGORIES[spec.category]) fail('category must be one of: ' + Object.keys(CATEGORIES).join(', '));
if (!/^\d{4}-\d{2}-\d{2}$/.test(spec.date)) fail('date must be YYYY-MM-DD');
if (fs.existsSync(path.join(blogDir, spec.slug + '.html'))) fail('an article with this slug already exists');
if (spec.description.length < 90 || spec.description.length > 160) fail('description should be 90-160 characters (is ' + spec.description.length + ')');
const tagTitle = (spec.seoTitle || spec.title).trim();   // <title>, og:title and twitter:title; the page heading keeps spec.title
if ((tagTitle + ' | Rapid+ Blog').length > 62) fail('the search title "' + tagTitle + ' | Rapid+ Blog" is ' + (tagTitle + ' | Rapid+ Blog').length + ' characters; add a shorter "seoTitle" so the whole title is 62 or fewer');
const rel = p => (path.isAbsolute(p) ? p : path.resolve(specDir, p));
if (typeof spec.evidence === 'string') { try { spec.evidence = JSON.parse(fs.readFileSync(rel(spec.evidence), 'utf8')); } catch (e) { fail('could not read the evidence file: ' + e.message); } }   // a path to the ledger is allowed
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonSafe = s => JSON.stringify(s).replace(/</g, '\\u003c');
const body = fs.readFileSync(rel(spec.body), 'utf8').replace(/\r\n/g, '\n').trim();

// ---- checks on the text
const visible = body.replace(/<script[\s\S]*?<\/script>|<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
const lower = visible.toLowerCase();
const words = (visible.match(/\b[\w'’-]+\b/g) || []).length;
const problems = [];
const hits = FILLER.filter(w => lower.includes(w) || (spec.title + ' ' + spec.dek).toLowerCase().includes(w));
if (hits.length) problems.push('filler words or dashes found: ' + hits.map(h => JSON.stringify(h)).join(', '));
const floor = Math.min(600, V2.MIN_WORDS[spec.type] || 600);   // no fixed target length: the gate asks whether the topic is covered
if (words < floor) problems.push('article is only ' + words + ' words, too short to cover a ' + (spec.type || 'article'));
if (!/<h2 id="sources">/.test(body)) problems.push('missing <h2 id="sources"> section');
if (!/<ol class="sources">[\s\S]*<a href="https?:/.test(body)) problems.push('the sources list needs real links');
if (/<!--\/?adx/.test(body)) problems.push('remove the ad markers (<!--adx-->): the build places ads itself');
if (/<h2 id="faq">/.test(body) && (body.match(/<details><summary>/g) || []).length < 2) problems.push('an FAQ section needs at least 2 questions as <details><summary>..</summary><p>..</p></details> (or leave the FAQ out)');
if ((body.match(/<h2 id="/g) || []).length < 3) problems.push('use at least 3 <h2 id=".."> sections');
if (/\b(lorem|TODO|TBD|XXX)\b/i.test(visible)) problems.push('placeholder text found');
if (problems.length) { problems.forEach(p => console.error('PROBLEM: ' + p)); fail('fix the text and run again (nothing was written)'); }

// ---- hero picture
const heroSrc = rel(spec.hero), heroOut = path.join(root, 'assets', 'blog', spec.slug + '.jpg');
fs.mkdirSync(path.dirname(heroOut), { recursive: true });
(async () => {
  // ---- editorial gate (tools/gate.js): dead sources, figures or quotes missing from the cited pages, copies of older articles, wrong dates, risky subjects
  {
    const gate = require("./gate");
    const result = await gate.runGate(spec, body, { offline: process.env.GATE_OFFLINE === "1" });
    gate.saveAudit(result); gate.print(result);
    if (result.decision === "REVISE") { console.error("REVISE: nothing was written. The score is " + result.score + "/100 and 90 is needed. Improve what the warn lines point to, then run the same command again."); process.exitCode = 4; return; }
    if (result.decision === "REJECT") { console.error("ERROR: the editorial gate rejected this article (nothing was written). Fix the sources or the text, or pick another topic."); process.exitCode = 1; return; }
    if (result.decision === "REVIEW" && process.env.GATE_APPROVED !== spec.slug) {
      const keep = path.join(__dirname, ".review", spec.slug); fs.mkdirSync(keep, { recursive: true });
      fs.copyFileSync(rel(spec.body), path.join(keep, "body.html")); fs.copyFileSync(heroSrc, path.join(keep, path.basename(heroSrc)));
      fs.writeFileSync(path.join(keep, "spec.json"), JSON.stringify({ ...spec, body: "body.html", hero: path.basename(heroSrc) }, null, 2));
      console.error("NEEDS REVIEW: not published. A person must read tools/.audit/" + spec.slug + ".json, then publish with GATE_APPROVED=" + spec.slug + " node tools/new-post.js tools/.review/" + spec.slug + "/spec.json");
      process.exitCode = 3; return;
    }
  }
  if (/\.svg$/i.test(heroSrc)) {
    let sharp; try { sharp = require('sharp'); } catch (e) { fail('the hero is an SVG, so install sharp first:  npm i --no-save sharp'); }
    await sharp(fs.readFileSync(heroSrc)).resize(1200, 630).jpeg({ quality: 88 }).toFile(heroOut);
  } else fs.copyFileSync(heroSrc, heroOut);
  const st = fs.statSync(heroOut); if (st.size < 8000) fail('the hero picture looks empty (' + st.size + ' bytes)');

  // ---- page, built from the newest existing article so the header, footer and structured data match
  const tpl = fs.readFileSync(path.join(blogDir, 'binance-hack.html'), 'utf8').replace(/\r\n/g, '\n');
  const mins = Math.max(1, Math.round(words / 210));
  const toc = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map(m => `<a href="#${m[1]}">${m[2].replace(/^Frequently asked questions$/, 'FAQ')}</a>`).join('');
  const faq = [...body.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m => ({ q: m[1].replace(/<[^>]+>/g, ''), a: m[2].replace(/<[^>]+>/g, '') }));
  const catSlug = CATEGORIES[spec.category], IMG = `/assets/blog/${spec.slug}.jpg`, URL = `${SITE}/blog/${spec.slug}`;
  const dateHuman = new Date(spec.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  // related cards from the three newest other articles
  const meta = f => {
    const h = fs.readFileSync(path.join(blogDir, f), 'utf8'), slug = f.replace(/\.html$/, '');
    const m = re => { const x = h.match(re); return x ? plain(x[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()) : ''; };
    const plain = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const by = m(/<div class="byline">[\s\S]*?<span>([\s\S]*?)<\/span>/);
    const d = h.match(/<meta property="article:published_time" content="([^"]+)"/);
    return { slug, title: m(/<h1[^>]*>([\s\S]*?)<\/h1>/), dek: m(/<p class="dek">([\s\S]*?)<\/p>/), cat: m(/<header class="post-head">[\s\S]*?<a class="chip"[^>]*>([^<]+)</), alt: plain((h.match(/<figure class="post-hero">[\s\S]*?alt="([^"]*)"/) || [, ''])[1]), mins: (by.match(/(\d+) min read/) || [, '8'])[1], date: d ? d[1] : '1970-01-01', human: (by.match(/\d{1,2} \w{3} \d{4}/) || [''])[0] };
  };
  const others = fs.readdirSync(blogDir).filter(f => f.endsWith('.html') && !['index.html', 'about.html', 'contact.html', 'search.html', 'rss.html', 'advertise.html', 'editorial-standards.html', spec.slug + '.html'].includes(f)).map(meta).filter(p => p.title).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const cards = others.map(p => `<a class="postcard" href="/blog/${p.slug}"><div class="thumb"><img src="/assets/blog/${p.slug}.jpg" width="1200" height="630" alt="${esc(p.alt)}" loading="lazy"></div><div class="txt"><span class="chip">${esc(p.cat)}</span><h3>${esc(p.title)}</h3><p>${esc(p.dek)}</p><div class="postmeta"><span>${esc(p.human)}</span><span class="dot">·</span><span>${p.mins} min read</span></div></div></a>`).join('');

  const head = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(tagTitle)} | Rapid+ Blog</title>
<meta name="description" content="${esc(spec.description)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${URL}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png"><link rel="icon" type="image/png" sizes="192x192" href="/assets/favicon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="article"><meta property="og:site_name" content="Rapid+ Blog">
<meta property="og:title" content="${esc(tagTitle)} | Rapid+ Blog"><meta property="og:description" content="${esc(spec.description)}">
<meta property="og:url" content="${URL}"><meta property="og:image" content="${SITE}${IMG}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(spec.heroAlt)}"><meta property="og:locale" content="en_US">
<meta property="article:published_time" content="${spec.date}"><meta property="article:modified_time" content="${spec.modified || spec.date}"><meta property="article:section" content="${esc(spec.category)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(tagTitle)} | Rapid+ Blog"><meta name="twitter:description" content="${esc(spec.description)}"><meta name="twitter:image" content="${SITE}${IMG}">
<meta name="robots" content="index, follow, max-image-preview:large">
`;
  const tplObj = JSON.parse(tpl.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"Article"[\s\S]*?)<\/script>/)[1]);
  const article = { ...tplObj, headline: spec.title, description: spec.description, image: SITE + IMG, datePublished: spec.date, dateModified: spec.modified || spec.date };
  if (article.mainEntityOfPage) article.mainEntityOfPage = { ...article.mainEntityOfPage, '@id': URL };
  if (article.articleSection) article.articleSection = spec.category;
  if (article.wordCount) article.wordCount = words;
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + '/blog/' }, { '@type': 'ListItem', position: 3, name: spec.title, item: URL }] };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const ld = [article, crumbs, ...(faq.length ? [faqLd] : [])].map(o => `<script type="application/ld+json">${jsonSafe(o)}</script>`).join('\n') + '\n';
  const afterLd = tpl.slice(tpl.indexOf('<link rel="preconnect"'), tpl.indexOf('<main>'));
  const header = `<main>
<article>
<header class="post-head">
  <div class="crumbs"><a href="/blog/">Rapid+ Blog</a> / <a href="/blog/category/${catSlug}">${esc(spec.category)}</a></div>
  <a class="chip" href="/blog/category/${catSlug}">${esc(spec.category)}</a>
  <h1>${esc(spec.title)}</h1>
  <p class="dek">${esc(spec.dek)}</p>
  <div class="byline"><img src="/assets/logo.png" alt=""><div><span><b>Rapid+ Team</b> · ${dateHuman}${spec.modified && spec.modified !== spec.date ? ' · Updated ' + new Date(spec.modified + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : ''} · ${mins} min read</span></div></div>
</header>
<figure class="post-hero"><img src="${IMG}" width="1200" height="630" alt="${esc(spec.heroAlt)}" fetchpriority="high"></figure>
<div class="post-layout">
  <nav class="post-toc" aria-label="On this page"><h4>On this page</h4>${toc}</nav>
  <div class="prose">
`;
  const end = `<div class="post-end"><img src="/assets/logo.png" alt=""><p><b>Written by the Rapid+ Team</b>. We build Rapid+ Browser for Android and Windows. Spotted a mistake or have a question? Email us at <a href="mailto:admin@rapidplusbrowser.online">admin@rapidplusbrowser.online</a>.</p></div>

  </div>
</div>
</article>
<section class="alt"><div class="wrap">
  <h2 class="title">Keep reading</h2>
  <div class="postgrid">${cards}</div>
</div></section>
`;
  fs.writeFileSync(path.join(blogDir, spec.slug + '.html'), head + ld + afterLd + header + body + '\n' + end + tpl.slice(tpl.indexOf('</main>')));

  // ---- sitemap line, then home / categories / feed / search
  const smPath = path.join(root, 'sitemap.xml'); let sm = fs.readFileSync(smPath, 'utf8'); const crlf = sm.includes('\r\n'); sm = sm.split('\r\n').join('\n');
  const anchor = sm.match(/( *)<url><loc>https:\/\/rapidplusbrowser\.online\/blog\/binance-hack<\/loc>[^\n]*\n/);
  if (anchor && !sm.includes(`/blog/${spec.slug}<`)) {
    sm = sm.replace(anchor[0], anchor[0] + anchor[0].replace('binance-hack', spec.slug).replace(/\d{4}-\d{2}-\d{2}/, spec.date));
    fs.writeFileSync(smPath, crlf ? sm.split('\n').join('\r\n') : sm);
  }
  console.log(cp.execFileSync(process.execPath, [path.join(__dirname, 'build-blog.js')], { cwd: root, encoding: 'utf8' }).trim());
  console.log(`OK: blog/${spec.slug}.html (${words} words, ${mins} min read), assets/blog/${spec.slug}.jpg (${Math.round(st.size / 1024)} KB)`);
})().catch(e => fail(e.message));
