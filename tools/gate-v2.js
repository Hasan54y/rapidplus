// Editorial gate, second set of checks (step 2). Plain code, no AI calls. Called from tools/gate.js.
// What it adds to the first gate: source tiers and independence, source dates, careful wording for breach stories, a copy check
// against the cited pages, an evidence ledger that is checked against the pages, link and structure checks, and a 100 point score.
// It never proves a sentence is true. It proves that the support the writer points to really is on the page it points to.
const fs = require('fs'), path = require('path');
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, 'sources.json'), 'utf8'));

// ---------- helpers (kept local so this file can be tested alone)
const strip = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/\s+/g, ' ').trim();
const loose = s => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9]+/g, ' ').trim();
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const regDomain = h => h.split('.').slice(-2).join('.');
const hostMatch = (h, list) => list.some(d => h === d || h.endsWith('.' + d));
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// ---------- article types
const NEWS = new Set(['breaking-news', 'cyber-alert', 'data-breach', 'scam-report', 'software-update', 'ai-analysis']);
const BREACH = new Set(['cyber-alert', 'data-breach']);
const GUIDE = new Set(['tutorial', 'privacy-guide', 'browser-security', 'evergreen-guide', 'product-comparison']);
const TYPES = [...NEWS, ...GUIDE];
const MIN_WORDS = { 'breaking-news': 500, 'cyber-alert': 600, 'data-breach': 600, 'scam-report': 600, 'software-update': 500, 'ai-analysis': 700, tutorial: 600, 'privacy-guide': 800, 'browser-security': 700, 'evergreen-guide': 900, 'product-comparison': 800 };

// ---------- source tiers
const COMMON = new Set('the and for you new how app web one top all get now buy fix why who can his her our out yes not any'.split(' '));
function tierOf(url, subject) {
  const h = hostOf(url);
  if (subject) {   // the site of the thing the article is about (arc.net for an Arc article) is its primary source
    const label = regDomain(h).split('.')[0].replace(/-/g, '');
    if (label.length >= 3 && !COMMON.has(label) && new RegExp('(^|[^a-z0-9])' + label + '([^a-z0-9]|$)', 'i').test(subject)) return 1;
  }
  if (hostMatch(h, SRC.tier1)) return 1;
  if (hostMatch(h, SRC.tier2)) return 2;
  if (SRC.vendorHostPrefixes.includes(h.split('.')[0]) && h.split('.').length >= 3) return 1;   // support.example.com, docs.example.com
  return 3;
}
function networkOf(url) {
  const h = hostOf(url);
  for (const [name, list] of Object.entries(SRC.networks)) if (hostMatch(h, list)) return name;
  return regDomain(h);
}

// ---------- dates in source pages
const ISO = /(20\d\d)-(\d\d)-(\d\d)/;
function pageDate(html) {
  if (!html) return null;
  const pats = [/property=["']article:published_time["'][^>]*content=["']([^"']+)/i, /content=["']([^"']+)["'][^>]*property=["']article:published_time["']/i,
    /"datePublished"\s*:\s*"([^"]+)"/i, /itemprop=["']datePublished["'][^>]*content=["']([^"']+)/i, /<time[^>]*datetime=["']([^"']+)/i,
    /name=["'](?:date|pubdate|publishdate|dc\.date)["'][^>]*content=["']([^"']+)/i];
  for (const p of pats) { const m = html.match(p); if (m && ISO.test(m[1])) { const x = m[1].match(ISO); return `${x[1]}-${x[2]}-${x[3]}`; } }
  return null;
}
function labelDate(label) {
  let m = label.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2}),?\s+(20\d\d)/i);
  if (m) return `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, '0')}-${String(+m[2]).padStart(2, '0')}`;
  m = label.match(/\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(20\d\d)/i);
  if (m) return `${m[3]}-${String(MONTHS.indexOf(m[2].toLowerCase()) + 1).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
  m = label.match(ISO); return m ? m[0] : null;
}
const dayDiff = (a, b) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 864e5);

// ---------- text helpers
const sentences = t => t.split(/(?<=[.!?])\s+(?=[A-Z"'(])/).map(s => s.trim()).filter(s => s.split(' ').length >= 6);
function shingles(text, n = 5) { const w = loose(text).split(' ').filter(Boolean), s = new Set(); for (let i = 0; i + n <= w.length; i++) s.add(w.slice(i, i + n).join(' ')); return s; }
const removeQuotes = t => t.replace(/[\u201c"][^\u201c\u201d"]{12,400}[\u201d"]/g, ' ');
const BOILER = [/\bin this article\b/i, /\bas technology continues\b/i, /\bhas become increasingly\b/i, /\bin the digital age\b/i, /\bin an increasingly\b/i, /\bin the modern world\b/i, /\bwhether you(?:'| a)re a\b/i, /\bwhen it comes to\b/i, /\bit goes without saying\b/i, /\bneedless to say\b/i, /\bstay safe out there\b/i, /\bstay vigilant\b/i, /\bremain vigilant\b/i];
const HYPE = /\b(shocking|you won'?t believe|must[- ]read|urgent|breaking:|act now|right now!|everything you need to know)\b/i;
const ATTRIB = /\b(according to|says?|said|claims?|claimed|reports?|reported|reportedly|alleges?|alleged|allegedly|confirmed|confirms|disclosed|discloses|announced|statement|notification|notice|notified|filing|filed|lists?|listed|shows?|showed|told|warns?|warned|attorney general|department of justice|regulator|office)\b/i;
const CONFIRM_WORDS = /\b(confirm(?:ed|s)?|said|says|statement|announced|disclosed|acknowledg\w+|filing)\b/i;
const UNKNOWN_WORDS = /\b(not (?:been )?(?:confirmed|disclosed|verified|independently)|unconfirmed|unverified|not (?:yet )?known|unknown|unclear|has not (?:said|confirmed|disclosed|commented|answered)|have not (?:said|confirmed|disclosed)|no (?:evidence|indication|word)|nobody can say|claims? (?:have|has) not|cannot say|can't say|still (?:not )?unknown|what we (?:still )?do not know)\b/i;

// ---------- evidence ledger
function checkLedger(spec, pages, add, kind) {
  const ledger = Array.isArray(spec.evidence) ? spec.evidence : null;
  const required = NEWS.has(kind);
  const minEntries = BREACH.has(kind) ? 8 : (kind === 'software-update' || kind === 'breaking-news') ? 5 : 6;
  if (!ledger || !ledger.length) {
    if (required) add('ledger', 'review', 'news article without an evidence ledger (spec.evidence): there is nothing to check the claims against');
    else add('ledger', 'warn', 'no evidence ledger (optional for this type)');
    return { entries: 0 };
  }
  const byUrl = new Map(pages.map(p => [p.url, p]));
  let ok = 0, missing = [], unopened = [], badUrl = [], numberMiss = [];
  for (const e of ledger) {
    const p = byUrl.get(e.url);
    if (!p) { badUrl.push(e.url || '(none)'); continue; }
    const ex = loose(String(e.excerpt || ''));
    if (ex.split(' ').filter(Boolean).length < 5) { missing.push('"' + String(e.claim || '').slice(0, 40) + '" has no real excerpt'); continue; }
    if (p.state !== 'open' || !p.text) { unopened.push(hostOf(e.url)); continue; }
    const src = loose(strip(p.text));
    if (src.includes(ex)) {
      ok++;
      const exDigits = String(e.excerpt).replace(/(\d),(?=\d)/g, '$1');   // 5,700 and 5700 are the same figure
      for (const n of String(e.claim || '').match(/\d[\d,.]*/g) || []) {
        const bare = n.replace(/[,.]+$/, '').replace(/,/g, '');
        if (bare.length >= 3 && !exDigits.includes(bare)) numberMiss.push(n);
      }
    } else missing.push('excerpt for "' + String(e.claim || '').slice(0, 40) + '" is not on ' + hostOf(e.url));
  }
  const total = ledger.length;
  if (badUrl.length) add('ledger-url', 'fail', `${badUrl.length} evidence entr${badUrl.length > 1 ? 'ies point' : 'y points'} to a link that is not in the Sources list: ${badUrl.slice(0, 2).join(', ')}`);
  if (missing.length) add('ledger-excerpt', unopened.length ? 'review' : 'fail', `${missing.length} evidence excerpt(s) are not on the page they cite: ${missing.slice(0, 2).join('; ')}`);
  if (unopened.length) add('ledger-unchecked', 'review', `${unopened.length} evidence entr${unopened.length > 1 ? 'ies' : 'y'} cite pages the checker could not open (${[...new Set(unopened)].join(', ')}); a person should check them`);
  if (numberMiss.length) add('ledger-numbers', 'review', `figures in the claim text are not in its own excerpt: ${[...new Set(numberMiss)].slice(0, 5).join(', ')}`);
  if (ok) add('ledger-found', 'ok', `${ok} of ${total} evidence entries found word for word on the cited pages`);
  if (!badUrl.length && !missing.length && !unopened.length && !numberMiss.length) add('ledger', 'ok', `${ok} of ${total} evidence entries found word for word on the cited pages`);
  if (required && total < minEntries) add('ledger-size', 'review', `only ${total} evidence entries; a ${kind} needs at least ${minEntries}`);
  // statuses and conflicts
  if (BREACH.has(kind)) {
    const st = new Set(ledger.map(e => String(e.status || '').toLowerCase()));
    if (!st.has('confirmed') || !(st.has('claimed') || st.has('unknown') || st.has('disputed'))) add('ledger-status', 'review', 'a breach or cyber alert needs ledger entries marked both "confirmed" and "claimed"/"unknown"/"disputed", so the article shows what is proven and what is not');
  }
  const topics = {};
  for (const e of ledger) if (e.topic && e.value != null) (topics[e.topic] = topics[e.topic] || new Set()).add(String(e.value).toLowerCase());
  const conflicts = Object.entries(topics).filter(([, v]) => v.size > 1).map(([k]) => k);
  return { entries: total, ok, conflicts };
}

// ---------- the checks
function run(ctx) {
  const { spec, parts, pages, add, checks, today, existing, blogSlugs, blogMeta } = ctx;
  const kind = TYPES.includes(spec.type) ? spec.type : 'unspecified';
  if (spec.type && kind === 'unspecified') add('type', 'warn', `unknown article type "${spec.type}"; use one of: ${TYPES.join(', ')}`);
  const riskHit = (checks.find(c => c.id === 'risk') || {}).risks || [];
  const breachish = BREACH.has(kind) || spec.category === 'Hacks & Breaches' || riskHit.some(r => r.id === 'major-breach');
  const newsy = NEWS.has(kind) || (kind === 'unspecified' && ['Tech News', 'Hacks & Breaches', 'Scams & Safety', 'AI', 'Phones & Gadgets'].includes(spec.category));
  const text = parts.text, bodyNoQuotes = removeQuotes(text);
  const opened = pages.filter(p => p.state === 'open' || p.state === 'opaque');

  // 1. source tiers and independence
  if (pages.length) {
    const subject = (spec.title + ' ' + spec.slug.replace(/-/g, ' ')).toLowerCase();
    const info = pages.map(p => ({ url: p.url, host: hostOf(p.url), tier: tierOf(p.url, subject), network: networkOf(p.url) }));
    pages.forEach((p, i) => { p.tier = info[i].tier; p.network = info[i].network; });
    const good = info.filter(i => i.tier <= 2);
    const networks = new Set(good.map(i => i.network));
    const t1 = info.filter(i => i.tier === 1).length;
    if (!good.length) add('source-tier', 'fail', 'every source is Tier 3 (blogs, unknown sites, secondary pages). They can be leads but cannot establish facts: add an official or established source');
    else if (newsy && networks.size < 2 && t1 === 0) add('source-tier', 'review', `only ${networks.size} independent Tier 1/2 publisher (${[...networks].join(', ')}); a news article needs two, or one official source`);
    else if (GUIDE.has(kind) && t1 === 0) add('source-tier', 'review', 'a guide should rest on at least one official page (vendor help or documentation), none was found among the sources');
    else add('source-tier', 'ok', `${t1} primary, ${info.filter(i => i.tier === 2).length} established, ${info.filter(i => i.tier === 3).length} other source(s); ${networks.size} independent publisher(s)`);
    if (breachish && t1 === 0) add('source-primary', 'review', 'a breach or security story with no primary source (company, regulator, advisory): a person must confirm the key facts');
    const t3only = info.filter(i => i.tier === 3);
    if (t3only.length && good.length) add('source-tier3', 'warn', `Tier 3 source(s) used as support: ${t3only.map(i => i.host).join(', ')}; make sure no critical fact rests only on them`);
    const named = new Set(Object.keys(SRC.networks));
    const sameNet = Object.entries(info.reduce((m, i) => { if (named.has(i.network)) (m[i.network] = m[i.network] || new Set()).add(i.host); return m; }, {})).filter(([, h]) => h.size > 1);
    if (sameNet.length) add('source-network', 'warn', `sources from the same owner count as one: ${sameNet.map(([k]) => k).join(', ')}`);
  }

  // 2. source dates (reporting date versus our date), and sources that could not be read
  const dated = [];
  for (const p of opened) {
    const d = pageDate(p.text);
    const lab = (parts.sources.find(s => s.url === p.url) || {}).label || '';
    const ld = labelDate(lab);
    p.pubDate = d; dated.push({ url: p.url, page: d, label: ld });
    if (d && ld && Math.abs(dayDiff(d, ld)) > 2) add('source-date-label', 'warn', `${hostOf(p.url)}: the page says ${d} but the Sources list says ${ld}`);
    if (d && dayDiff(d, spec.date) > 1) add('source-date-future', 'review', `${hostOf(p.url)} is dated ${d}, after the article date ${spec.date}`);
  }
  const ages = dated.filter(x => x.page).map(x => dayDiff(spec.date, x.page));
  const newsAges = dated.filter(x => x.page && (pages.find(p => p.url === x.url) || {}).tier === 2).map(x => dayDiff(spec.date, x.page));
  if (newsy && ages.length) {
    const newest = Math.min(...ages), oldest = newsAges.length ? Math.max(...newsAges) : 0;
    if (newest > 10) add('source-stale', 'review', `the newest dated source is ${newest} days old; this looks like old news`);
    else if (oldest > 90) add('source-old', 'warn', `one source is ${oldest} days old; check it still holds`);
  }
  const unread = pages.filter(p => p.state && p.state !== 'open' && p.state !== 'opaque');
  if (unread.length && !/could not|couldn't|unable|not able|blocked|did not (?:open|load)|no access|were not available/i.test(parts.note)) {
    add('source-limits', 'warn', `${unread.length} source(s) could not be read by the checker (${unread.map(p => hostOf(p.url)).join(', ')}) and the "Written on" note does not say which sources could not be verified`);
  }

  // 3. careful wording for breach and security stories
  if (breachish) {
    const head = `${spec.title}. ${spec.dek}`;
    if (/\b(stole|stolen|leaked|breached|hacked|exposed|compromised)\b/i.test(head) && !ATTRIB.test(head) && !/\?/.test(head) && !/\b(may|could|might)\b/i.test(head)) add('claim-headline', 'review', 'the headline or summary states a breach as fact without saying who says so; unverified claims must be attributed or worded as claims');
    else add('claim-headline', 'ok', 'headline does not state an unverified breach as fact');
    if (!(CONFIRM_WORDS.test(bodyNoQuotes) && UNKNOWN_WORDS.test(bodyNoQuotes))) add('claim-status', 'review', 'a breach or security story must say what is confirmed and what is not or not known; one of the two is missing from the text');
    else add('claim-status', 'ok', 'the text separates what is confirmed from what is unknown');
    const bad = [];
    for (const s of sentences(bodyNoQuotes)) {
      if (/\b\d[\d,.]*\s*(million|billion|thousand|k)?\s+(users|customers|accounts|records|people|patients|employees|passwords|emails)\b/i.test(s) && !ATTRIB.test(s) && !/\?/.test(s)) bad.push(s.slice(0, 80));
    }
    if (bad.length) add('claim-counts', 'review', `${bad.length} sentence(s) give a number of affected people or records without saying who reported it: "${bad[0]}..."`);
    const ds = new Set((parts.html.match(/\b(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}\b/g) || []));
    if (ds.size < 2 && !/\b(date|when) (?:is|was|has) (?:not|unknown)|not (?:said|disclosed|known) when|when (?:it|the (?:intrusion|breach|attack)) (?:began|happened|started)/i.test(text)) add('incident-date', 'warn', 'a breach story should give the incident date and the reporting date, or say the incident date is not known');
  }

  // 4. copy check against the cited pages (quotes removed first)
  if (opened.length && parts.text.length > 1500) {
    const mine = shingles(bodyNoQuotes);
    let worst = { host: '', share: 0 };
    for (const p of opened) {
      const theirs = shingles(strip(p.text));
      let hit = 0; for (const s of mine) if (theirs.has(s)) hit++;
      const share = mine.size ? hit / mine.size : 0;
      if (share > worst.share) worst = { host: hostOf(p.url), share };
    }
    if (worst.share >= 0.25) add('copy-source', 'fail', `${Math.round(worst.share * 100)}% of the wording is copied from ${worst.host}; rewrite it in our own words`);
    else if (worst.share >= 0.12) add('copy-source', 'review', `${Math.round(worst.share * 100)}% of the wording matches ${worst.host}`);
    else add('copy-source', 'ok', `closest cited page shares ${Math.round(worst.share * 100)}% of the wording`);
    ctx.copyShare = worst.share;
  }

  // 5. evidence ledger
  const led = checkLedger(spec, pages, add, kind);
  if (led.conflicts && led.conflicts.length && !/\b(differ|disagree|conflict|another report|reports vary|varies|while \w+ says|but \w+ says)\b/i.test(text)) add('ledger-conflict', 'review', `sources give different values for ${led.conflicts.join(', ')} but the text does not say that the reports differ`);
  else if (led.conflicts && led.conflicts.length) add('ledger-conflict', 'ok', `sources differ on ${led.conflicts.join(', ')} and the text says so`);

  // 6. usefulness and originality markers
  const html = parts.html.replace(/<h2 id="short-version">[\s\S]*?(?=<h2)/, '').replace(/<h2 id="faq">[\s\S]*?(?=<h2|$)/, '');
  const hasSteps = /<ol\b|<ul\b[\s\S]*?<li>\s*<b>|<li>[\s\S]{0,40}\b(change|turn on|open|go to|tap|check|update|report|call|do not)\b/i.test(html);
  const hasTable = /<table\b/i.test(html);
  const valueMarks = [hasSteps && 'action steps', hasTable && 'comparison table', /\b(what (?:to|readers should) do|next steps?|checklist|how to)\b/i.test(html) && 'what to do next', /\b(background|why it matters|what it means|the difference|compared with)\b/i.test(html) && 'context or analysis'].filter(Boolean);
  if (!valueMarks.length) add('value', 'review', 'no step list, table, checklist or analysis section found: the article only restates the sources');
  else add('value', 'ok', 'adds: ' + valueMarks.join(', '));
  const boiler = BOILER.filter(r => r.test(text)).map(r => r.source.replace(/\\b/g, ''));
  if (boiler.length) add('generic', 'warn', 'generic filler phrases found: ' + boiler.slice(0, 3).join(' | '));
  if (HYPE.test(spec.title)) add('headline-hype', 'warn', 'the headline uses hype or false urgency wording');
  const faqText = (parts.html.match(/<h2 id="faq">[\s\S]*$/) || [''])[0];
  if (faqText) {
    const rest = shingles(strip(parts.html.replace(faqText, '').replace(/<h2 id="short-version">[\s\S]*?(?=<h2)/, '')));
    const fs5 = shingles(strip(faqText)); let hit = 0; for (const s of fs5) if (rest.has(s)) hit++;
    const share = fs5.size ? hit / fs5.size : 0;
    if (share > 0.35) add('repeat', 'warn', `${Math.round(share * 100)}% of the FAQ repeats sentences already in the article; keep FAQ answers new or drop the FAQ`);
  }

  // 7. structure and links
  const ids = [...parts.html.matchAll(/<h2 id="([^"]+)"/g)].map(m => m[1]);
  const body = ids.filter(i => !['short-version', 'faq', 'sources'].includes(i));
  if (new Set(ids).size !== ids.length) add('headings', 'warn', 'two <h2> sections share the same id');
  if (/<h1\b/i.test(parts.html)) add('headings', 'warn', 'the article body contains an <h1>; the page already has one');
  if (/<h4\b/i.test(parts.html) && !/<h3\b/i.test(parts.html)) add('headings', 'warn', 'heading levels skip from h2 to h4');
  const sig = ids.slice(0, 4).join('>');
  const same = (blogMeta || []).filter(m => m.slug !== spec.slug && m.sig && m.sig === sig);
  if (ids.length >= 4 && same.length >= 3) add('structure', 'warn', `the first four section headings are identical to ${same.length} other articles; shape the article around this topic`);
  if (body.length < 2) add('structure', 'warn', 'fewer than two sections between the summary and the sources');
  const links = [...parts.html.matchAll(/<a href="\/blog\/([a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ slug: m[1], anchor: strip(m[2]).toLowerCase() })).filter(l => !['advertise', 'about', 'contact', 'editorial-standards'].includes(l.slug));   // site pages and the ad slot are not related reading
  const brokenLinks = links.filter(l => blogSlugs && !blogSlugs.has(l.slug));
  if (brokenLinks.length) add('links-broken', 'fail', `link(s) to articles that do not exist: ${brokenLinks.map(l => '/blog/' + l.slug).join(', ')}`);
  const uniq = [...new Set(links.map(l => l.slug))];
  if (uniq.length < 2) add('links-count', 'warn', `${uniq.length} link(s) to related articles; aim for two to five that really help the reader`);
  else if (uniq.length > 6) add('links-count', 'warn', `${uniq.length} internal links is a lot; keep the ones that help`);
  const dupAnchor = links.filter((l, i) => links.findIndex(x => x.anchor === l.anchor) !== i);
  if (dupAnchor.length) add('links-anchor', 'warn', 'the same link text is used more than once');
  if (blogMeta && uniq.length) {
    const toks = s => new Set(loose(s).split(' ').filter(w => w.length > 3));
    const mineT = toks(spec.title + ' ' + spec.dek + ' ' + spec.category);
    const offTopic = uniq.filter(s => { const m = blogMeta.find(x => x.slug === s); if (!m) return false; const t = toks(m.title + ' ' + (m.cat || '')); let h = 0; for (const w of t) if (mineT.has(w)) h++; return h === 0 && m.cat !== spec.category; });
    if (offTopic.length) add('links-relevance', 'warn', `link(s) to articles with nothing in common with this topic: ${offTopic.map(s => '/blog/' + s).join(', ')}`);
  }
  const promo = (parts.html.match(/Rapid\+ Browser/g) || []).length;
  if (promo > 3 && newsy) add('promo', 'warn', `Rapid+ Browser is named ${promo} times; mention it only where it helps the reader`);

  // 8. minimum length for the type (the build also enforces a hard floor)
  const words = text.split(/\s+/).length;
  if (MIN_WORDS[kind] && words < MIN_WORDS[kind]) add('length', 'review', `${words} words is short for a ${kind}; either the topic is thin or something is missing`);
  return { kind, breachish, newsy, words, valueMarks, ledger: led };
}

// ---------- the score (a help for the owner, and the 90/75 thresholds; it can never lift a FAIL or REVIEW)
function score(checks, info, parts, sources) {
  const lvl = id => (checks.find(c => c.id === id) || {}).level;
  const any = (ids, l) => ids.some(i => checks.some(c => c.id === i && l.includes(c.level)));
  const pen = (ids, f, r) => any(ids, ['fail']) ? f : any(ids, ['review']) ? r : 1;
  // source reliability 25
  const tierOk = lvl('source-tier');
  let s1 = 25 * (tierOk === 'fail' ? 0 : tierOk === 'review' ? 0.55 : 1) * pen(['sources-dead', 'sources-independent', 'source-primary', 'source-stale', 'source-date-future'], 0, 0.7);
  if (sources < 3) s1 *= 0.85;
  // factual accuracy 25
  const s2 = 25 * pen(['numbers', 'quotes', 'ledger-excerpt', 'ledger-url', 'ledger-numbers', 'ledger-unchecked', 'ledger-size', 'ledger-status', 'ledger-conflict', 'claim-headline', 'claim-status', 'claim-counts'], 0, 0.6) * (lvl('ledger') === 'review' ? 0.75 : 1);
  // originality 20
  const s3 = 20 * pen(['duplicate-text', 'duplicate-title', 'copy-source'], 0, 0.6) * (lvl('value') === 'review' ? 0.5 : 1) * (lvl('repeat') === 'warn' ? 0.9 : 1) * (lvl('generic') === 'warn' ? 0.9 : 1);
  // reader usefulness 15
  const marks = info.valueMarks ? info.valueMarks.length : 0;
  const s4 = 15 * Math.min(1, 0.4 + 0.2 * marks) * (lvl('length') === 'review' ? 0.7 : 1) * (lvl('incident-date') === 'warn' ? 0.9 : 1);
  // SEO 10
  const warns = ['seo-description', 'internal-links', 'slug', 'links-count', 'links-anchor', 'links-relevance', 'structure', 'headings', 'headline-hype'].filter(i => lvl(i) === 'warn').length;
  const s5 = 10 * pen(['links-broken'], 0, 1) * Math.max(0.4, 1 - 0.15 * warns);
  // writing quality 5
  const s6 = 5 * (lvl('generic') === 'warn' ? 0.6 : 1) * (lvl('note-date') === 'warn' ? 0.8 : 1);
  const parts6 = { sources: s1, accuracy: s2, originality: s3, usefulness: s4, seo: s5, writing: s6 };
  const total = Math.round(s1 + s2 + s3 + s4 + s5 + s6);
  return { total, parts: Object.fromEntries(Object.entries(parts6).map(([k, v]) => [k, Math.round(v * 10) / 10])) };
}

module.exports = { run, score, tierOf, networkOf, pageDate, labelDate, checkLedger, TYPES, NEWS, BREACH, GUIDE, MIN_WORDS };
