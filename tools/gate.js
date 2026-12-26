// Editorial gate for a new blog article. Plain code, no AI calls, no paid service.
//   node tools/gate.js spec.json [--offline] [--json]
// It reads the same spec.json that tools/new-post.js reads and decides what happens to the article:
//   PASS    every automatic check passed
//   REVIEW  nothing is wrong yet, but a person has to look first (high-risk subject, sources that could not be opened ...)
//   REJECT  a mandatory check failed (dead source, invented quote, wrong date, near-copy of an older article ...)
// Exit code: 0 PASS, 3 REVIEW, 1 REJECT, 2 usage error. The decision and the evidence are written to tools/.audit/<slug>.json
// (git-ignored: the evidence is for the owner, not for the public site).
// The score is a help for the owner, never a way around a failed check: a REJECT or REVIEW stays one at 100 points.
// What this cannot do: prove that a sentence is true. It proves that the links open, that numbers and quotes in the text
// appear in the pages cited, that the article is not a copy of an older one, and that risky subjects reach a person.
const fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..');
const blogDir = path.join(root, 'blog');
const UA = 'Mozilla/5.0 (compatible; RapidPlusBlogGate/1.0)';

// ---------- small helpers
const strip = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#0?39;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/\s+/g, ' ').trim();
const norm = s => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^a-z0-9$%.' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => norm(s).split(' ').filter(Boolean);
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const regDomain = h => h.split('.').slice(-2).join('.');   // good enough to count "independent" sites; co.uk style is rare here
const todayET = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

function shingles(text, n = 5) {
  const w = words(text), set = new Set();
  for (let i = 0; i + n <= w.length; i++) set.add(w.slice(i, i + n).join(' '));
  return set;
}
function overlap(a, b) {            // share of the NEW article's shingles that already exist in the old one
  if (!a.size) return 0;
  let hit = 0; for (const s of a) if (b.has(s)) hit++;
  return hit / a.size;
}
function titleSim(a, b) {           // Jaccard on word sets, stop words dropped
  const stop = new Set('a an the and or of to in on for with how what why is are your you it its at by from as be this that'.split(' '));
  const A = new Set(words(a).filter(w => !stop.has(w))), B = new Set(words(b).filter(w => !stop.has(w)));
  if (!A.size || !B.size) return 0;
  let i = 0; for (const w of A) if (B.has(w)) i++;
  return i / (A.size + B.size - i);
}

// ---------- fetching the sources
async function defaultFetch(url) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(url, { redirect: 'follow', signal: c.signal, headers: { 'user-agent': UA, accept: 'text/html,*/*' } });
    const type = r.headers.get('content-type') || '';
    let text = '';
    if (r.ok && /text|html|json|xml/i.test(type)) text = (await r.text()).slice(0, 1500000);
    else if (r.body) await r.body.cancel().catch(() => {});
    const title = (text.match(/<title[^>]*>([\s\S]{0,200}?)<\/title>/i) || ['', ''])[1];
    const soft404 = r.ok && /\b(404|page not found|not found|no longer available|does not exist|doesn't exist)\b/i.test(title);
    return { status: soft404 ? 404 : r.status, text };
  } catch (e) { return { status: 0, text: '', error: String(e.name || e) }; } finally { clearTimeout(t); }
}

// ---------- what the article says
function articleParts(bodyHtml) {
  const srcM = bodyHtml.match(/<ol class="sources">([\s\S]*?)<\/ol>/);
  const sources = srcM ? [...srcM[1].matchAll(/<a href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ url: m[1].replace(/&amp;/g, '&'), label: strip(m[2]) })) : [];
  const withoutSources = bodyHtml.replace(/<h2 id="sources">[\s\S]*$/, '');
  const note = (bodyHtml.match(/<div class="note">[\s\S]*?<\/div>/) || [''])[0];
  const text = strip(withoutSources.replace(note, ''));
  return { sources, text, note: strip(note), html: withoutSources };
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function noteDate(note) {
  const m = note.match(/Written on (\d{1,2}) (\w+) (\d{4})/i); if (!m) return null;
  const mi = MONTHS.indexOf(m[2].toLowerCase()); if (mi < 0) return null;
  return `${m[3]}-${String(mi + 1).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
}

// numbers that make a claim: money, percentages, counts with a unit, big numbers. Years, dates and small counters are skipped.
function claimNumbers(text) {
  const out = new Set();
  const re = /(\$|US\$|£|€)?\s?(\d[\d,]*(?:\.\d+)?)\s?(%|percent|million|billion|trillion|thousand|k\b|m\b|bn\b)?/gi;
  let m;
  while ((m = re.exec(text))) {
    const cur = m[1], num = m[2].replace(/,/g, ''), unit = (m[3] || '').toLowerCase();
    const val = parseFloat(num); if (!isFinite(val)) continue;
    const plain = !cur && !unit;
    if (plain && val >= 1900 && val <= 2100 && !/[.,]/.test(m[2])) continue;   // a year
    if (plain && val < 100) continue;                                           // step 3, version 17 ...
    if (/^(0|\d{1,2})$/.test(num) && !cur && !unit) continue;
    const key = num + (unit === 'percent' ? '%' : unit);
    out.add(key);
  }
  return [...out];
}
function numberInSource(key, srcText) {
  const t = srcText.toLowerCase().replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const m = key.match(/^([\d.]+)(.*)$/); const num = m[1], unit = m[2];
  const has = n => new RegExp('(?<![\\d.])' + n.replace(/\./g, '\\.') + '(?!\\d|\\.\\d)').test(t);   // a whole number
  if (has(num)) return true;
  // "1.2 million" in the article may be 1,200,000 in the source and the other way round
  const v = parseFloat(num);
  const mult = { million: 1e6, m: 1e6, billion: 1e9, bn: 1e9, thousand: 1e3, k: 1e3, trillion: 1e12 }[unit];
  if (mult) return has(String(Math.round(v * mult)));
  if (v >= 1000) { const asM = v / 1e6, asB = v / 1e9; return [asM, asB].some(x => x >= 1 && (t.includes(String(+x.toFixed(2)) + ' million') || t.includes(String(+x.toFixed(2)) + ' billion'))); }
  return false;
}
const loose = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function quoteCoverage(q, looseSource) {        // 0..1: share of the quote's 4-word runs found in the cited pages
  const w = loose(q).split(' ').filter(Boolean);
  if (w.length < 4) return 1;
  if (looseSource.includes(w.join(' '))) return 1;
  let hit = 0, all = 0;
  for (let i = 0; i + 4 <= w.length; i++) { all++; if (looseSource.includes(w.slice(i, i + 4).join(' '))) hit++; }
  return all ? hit / all : 1;
}
function quotes(text) {
  const out = []; const re = /[\u201c"]([^\u201c\u201d"]{20,300})[\u201d"]/g; let m;
  while ((m = re.exec(text))) if (m[1].trim().split(/\s+/).length >= 4) out.push(m[1].trim());
  return out;
}

// ---------- risk: subjects where a person must approve
const RISK_RULES = [
  { id: 'critical-vulnerability', re: /\b(zero-day|actively exploited|remote code execution|CVE-\d{4}-\d{3,7}|critical (?:flaw|vulnerabilit))/i, why: 'critical or exploited vulnerability' },
  { id: 'major-breach', re: /\b(ransomware|stolen data|data breach|data leak|breach(?:ed)? (?:of )?(?:customer|patient|user)|hackers? (?:stole|took|accessed)|exposed (?:the )?(?:personal|records|data))\b/i, why: 'data breach or ransomware' },
  { id: 'legal', re: /\b(lawsuit|sued|sues|indict|indicted|charged with|arrested|pleaded|convicted|class action|settlement|attorney general|subpoena|fined|fine of)\b/i, why: 'legal dispute, fine or criminal allegation' },
  { id: 'allegation', re: /\b(allegedly|alleged|accused of|accuses|reportedly)\b/i, why: 'unproven allegation' },
  { id: 'health', re: /\b(FDA|CDC|medical|medication|dosage|diagnos|treatment for|symptoms of|cancer|vaccine)\b/i, why: 'health or safety claim' },
  { id: 'money', re: /\b(invest(?:ing|ment)|stock price|crypto(?:currency)? (?:price|investment)|loan|tax (?:advice|return)|financial advice)\b/i, why: 'financial or legal advice' },
  { id: 'harmful-howto', re: /\b(exploit code|proof[- ]of[- ]concept|payload|bypass (?:the )?(?:login|authentication|paywall)|crack(?:ing)? (?:a )?password|jailbreak)\b/i, why: 'possible attacker instructions' }
];
function riskCheck(spec, text) {
  const found = [];
  for (const r of RISK_RULES) { const m = text.match(r.re) || (spec.title + ' ' + spec.dek).match(r.re); if (m) found.push({ id: r.id, why: r.why, hit: m[0].slice(0, 60) }); }
  // one passing mention is not a risk; a subject is. Count occurrences for the loose rules.
  const loose = new Set(['allegation', 'money', 'health']);
  return found.filter(f => !loose.has(f.id) || (text.match(new RegExp(RISK_RULES.find(r => r.id === f.id).re.source, 'gi')) || []).length >= 3);
}

// ---------- the gate
async function runGate(spec, bodyHtml, opts = {}) {
  const fetchPage = opts.fetchPage || defaultFetch;
  const today = opts.today || todayET();
  const existing = opts.existing || loadExisting(spec.slug);
  const parts = articleParts(bodyHtml);
  const checks = [];   // {id, level: 'fail'|'review'|'warn'|'ok', msg}
  const add = (id, level, msg, extra) => checks.push({ id, level, msg, ...(extra || {}) });

  // 1. dates
  if (spec.date !== today) add('date', 'fail', `spec date ${spec.date} is not today (${today}, US Eastern)`);
  else add('date', 'ok', 'publication date is today');
  const nd = noteDate(parts.note);
  if (!nd) add('note-date', 'warn', 'no "Written on D Month YYYY" note found');
  else if (nd !== spec.date) add('note-date', 'fail', `note says ${nd} but the spec date is ${spec.date}`);
  for (const m of parts.html.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.? (\d{1,2}),? (20\d\d)\b/g)) {
    const mi = MONTHS.findIndex(x => x.startsWith(m[0].slice(0, 3).toLowerCase()));
    const d = `${m[2]}-${String(mi + 1).padStart(2, '0')}-${String(+m[1]).padStart(2, '0')}`;
    if (d > today && !/\b(will|scheduled|deadline|by|until|before|due|expires?|effective|starts?|begin)\b/i.test(parts.html.slice(Math.max(0, m.index - 120), m.index))) {
      add('future-date', 'review', `the text names ${m[0]} which is after today and no future wording is near it`); break;
    }
  }

  // 2. sources
  if (parts.sources.length < 2) add('sources-count', 'fail', `only ${parts.sources.length} source link(s); two independent ones are needed`);
  const pages = [];
  const seen = new Set();
  for (const s of parts.sources) { if (seen.has(s.url)) continue; seen.add(s.url); pages.push(s); }
  if (opts.offline) { pages.forEach(p => { p.status = -1; p.text = ''; }); add('sources-open', 'review', 'offline run: the links were not opened, so nothing was compared with the cited pages'); }
  else {
    let i = 0;
    const worker = async () => { while (i < pages.length) { const p = pages[i++]; Object.assign(p, await fetchPage(p.url)); } };
    await Promise.all(Array.from({ length: 6 }, worker));
    for (const p of pages) {
      if (p.status >= 200 && p.status < 400) p.state = strip(p.text || '').length < 600 ? 'opaque' : 'open';
      else if ([401, 403, 406, 429, 451, 999].includes(p.status)) p.state = 'blocked';   // the site refuses robots: not proof it is dead
      else if (p.status === 0) p.state = 'error';
      else p.state = 'dead';
    }
    if (pages.length && pages.every(p => p.state === 'error')) add('network', 'review', 'none of the source pages could be reached from this machine (network blocked?)');
    const dead = pages.filter(p => p.state === 'dead');
    if (dead.length) add('sources-dead', 'fail', `${dead.length} source link(s) do not exist (${dead.map(p => p.status + ' ' + host(p.url)).join(', ')})`);
    const opened = pages.filter(p => p.state === 'open' || p.state === 'opaque');
    const domains = new Set(opened.map(p => regDomain(host(p.url))));
    if (domains.size < 2) add('sources-independent', 'review', `only ${domains.size} source site(s) could be opened by the checker (${pages.length - opened.length} blocked or failed); a person should confirm the rest`);
    else add('sources-independent', 'ok', `${domains.size} different source sites opened`);
    const homepage = pages.filter(p => { try { return new URL(p.url).pathname.replace(/\/$/, '') === ''; } catch { return false; } });
    if (homepage.length) add('sources-homepage', 'review', `source link(s) point to a site's front page, not an article: ${homepage.map(p => host(p.url)).join(', ')}`);
  }
  const sourceText = pages.filter(p => p.state === 'open' && p.text).map(p => norm(strip(p.text))).join(' \n ');
  const haveText = sourceText.length > 2000;

  // 3. numbers and quotes against the pages cited
  const nums = claimNumbers(parts.text);
  let numMiss = [];
  if (haveText) {
    const srcRaw = pages.filter(p => p.state === 'open' && p.text).map(p => strip(p.text)).join(' ');
    numMiss = nums.filter(k => !numberInSource(k, srcRaw));
    const share = nums.length ? numMiss.length / nums.length : 0;
    // some sources are blocked, so a miss is a question for a person, not a proof of invention
    const blocked = pages.some(p => p.state !== 'open');   // blocked, failed or unreadable pages: a missing figure is a question, not a proof
    if (numMiss.length && share > 0.5 && !blocked) add('numbers', 'fail', `${numMiss.length} of ${nums.length} figures are in none of the cited pages: ${numMiss.slice(0, 8).join(', ')}`);
    else if (numMiss.length && share > 0.25) add('numbers', 'review', `${numMiss.length} of ${nums.length} figures not found in the pages that opened: ${numMiss.slice(0, 8).join(', ')}`);
    else add('numbers', 'ok', `${nums.length - numMiss.length} of ${nums.length} figures found in the cited pages`);
    const qs = quotes(parts.text); const looseSource = loose(sourceText);
    const graded = qs.map(q => ({ q, c: quoteCoverage(q, looseSource) }));
    const invented = graded.filter(g => g.c < 0.4), altered = graded.filter(g => g.c >= 0.4 && g.c < 0.85);
    const anyBlocked = pages.some(p => p.state !== 'open');
    if (invented.length) add('quotes', anyBlocked ? 'review' : 'fail', `${invented.length} quotation(s) are not in the cited pages: "${invented[0].q.slice(0, 70)}..."`);
    else if (altered.length) add('quotes', 'review', `${altered.length} quotation(s) differ from the cited pages (reworded?): "${altered[0].q.slice(0, 70)}..."`);
    else add('quotes', 'ok', qs.length ? `${qs.length} quotation(s) found in the cited pages` : 'no direct quotations');
  } else if (!opts.offline) add('numbers', 'review', 'the cited pages gave too little text to compare figures and quotes');

  // 4. duplicates against the published articles
  const mine = shingles(parts.text);
  let worst = { slug: '', share: 0 }, worstTitle = { slug: '', sim: 0 };
  for (const e of existing) {
    const t = titleSim(spec.title, e.title); if (t > worstTitle.sim) worstTitle = { slug: e.slug, sim: t };
    if (e.shingles) { const s = overlap(mine, e.shingles); if (s > worst.share) worst = { slug: e.slug, share: s }; }
  }
  if (worst.share >= 0.30) add('duplicate-text', 'fail', `${Math.round(worst.share * 100)}% of the wording already appears in ${worst.slug}`);
  else if (worst.share >= 0.15) add('duplicate-text', 'review', `${Math.round(worst.share * 100)}% overlap with ${worst.slug}`);
  else add('duplicate-text', 'ok', `closest article ${worst.slug || 'none'} (${Math.round(worst.share * 100)}% shared wording)`);
  if (worstTitle.sim >= 0.7) add('duplicate-title', 'fail', `headline is ${Math.round(worstTitle.sim * 100)}% the same as ${worstTitle.slug}`);
  else if (worstTitle.sim >= 0.5) add('duplicate-title', 'review', `headline is close to ${worstTitle.slug} (${Math.round(worstTitle.sim * 100)}%)`);
  else add('duplicate-title', 'ok', 'headline is distinct');
  const intro = words((parts.text.match(/^(.{0,260})/) || ['', ''])[1]).slice(0, 14).join(' ');
  const sameIntro = existing.find(e => e.intro && e.intro === intro);
  if (sameIntro) add('duplicate-intro', 'review', `opening words match ${sameIntro.slug}`);

  // 5. risky subject
  const risks = riskCheck(spec, parts.text);
  if (spec.category === 'Hacks & Breaches' && !risks.length) risks.push({ id: 'category', why: 'category Hacks & Breaches', hit: '' });
  if (risks.length) add('risk', 'review', 'a person must approve: ' + risks.map(r => r.why).join('; '), { risks });
  else add('risk', 'ok', 'no high-risk subject found');

  // 6. SEO facts the page builder does not check
  const desc = spec.description || '';
  if (norm(desc) === norm(spec.dek || '')) add('seo-description', 'warn', 'description and dek are identical');
  const links = (parts.html.match(/<a href="\/blog\/[a-z0-9-]+"/g) || []).length;
  if (links < 1) add('internal-links', 'warn', 'no link to another Rapid+ Blog article');
  const slugBad = (spec.slug.match(/-/g) || []).length > 12;
  if (slugBad) add('slug', 'warn', 'slug is very long');

  // 7. step 2 checks: source tiers and dates, careful wording, copy check, evidence ledger, links, structure (tools/gate-v2.js)
  let info = { valueMarks: [] };
  if (opts.v2 !== false) {
    const v2 = require('./gate-v2');
    const meta = opts.blogMeta || loadMeta();
    info = v2.run({ spec, parts, pages, add, checks, today, existing, blogSlugs: opts.blogSlugs || new Set(fs.readdirSync(blogDir).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, ''))), blogMeta: meta });
  }

  // ---------- decision
  const fails = checks.filter(c => c.level === 'fail'), reviews = checks.filter(c => c.level === 'review');
  const decision = fails.length ? 'REJECT' : reviews.length ? 'REVIEW' : 'PASS';

  // ---------- score (see the end of this function for how it is used)
  const lvl = id => (checks.find(c => c.id === id) || {}).level;
  const pts = (id, full, review = 0.5) => lvl(id) === 'fail' ? 0 : lvl(id) === 'review' ? full * review : full;
  const nSrc = Math.min(parts.sources.length, 5);
  const score = Math.round(
    Math.min(25, 5 * nSrc) * (lvl('sources-dead') === 'fail' ? 0 : 1) * (lvl('sources-independent') === 'review' ? 0.6 : 1) +
    25 * (lvl('numbers') === 'fail' || lvl('quotes') === 'fail' ? 0 : (lvl('numbers') === 'review' || lvl('quotes') === 'review' ? 0.6 : 1)) +
    20 * (lvl('duplicate-text') === 'fail' || lvl('duplicate-title') === 'fail' ? 0 : (lvl('duplicate-text') === 'review' || lvl('duplicate-title') === 'review' ? 0.6 : 1)) +
    15 * Math.min(1, (parts.text.split(/\s+/).length / 1300)) +
    10 * (checks.some(c => c.id === 'seo-description') || links < 1 ? 0.7 : 1) +
    5
  );
  let finalScore = score, scoreParts = null;
  if (opts.v2 !== false) { const sc = require('./gate-v2').score(checks, info, parts, parts.sources.length); finalScore = sc.total; scoreParts = sc.parts; }
  // The score can only make a decision stricter: below 75 holds the article, 75 to 89 asks for a revision. It never lifts a FAIL or REVIEW.
  let finalDecision = decision;
  if (opts.v2 !== false) {
    if (decision === 'REJECT') finalDecision = 'REJECT';
    else if (finalScore < 75 && !(decision === 'REVIEW' && checks.some(c => ['sources-open', 'network', 'sources-independent', 'ledger-unchecked', 'source-limits'].includes(c.id) && c.level !== 'ok'))) {
    // (when pages could not be opened the low score is not the writer's fault: a person decides, so REVIEW stays)
    finalDecision = 'REJECT'; add('score', 'fail', `score ${finalScore}/100 is below 75: hold the article`); }
    else if (decision === 'REVIEW') finalDecision = 'REVIEW';
    else if (finalScore < 90) { finalDecision = 'REVISE'; add('score', 'warn', `score ${finalScore}/100: revise and run the check again (90 or more is needed to publish)`); }
  }
  return { slug: spec.slug, decision: finalDecision, score: finalScore, scoreParts, type: info.kind || null, scoreNote: 'deterministic checks only; the score can hold an article back but never lifts a failed or review check', date: today, checks, sources: pages.map(p => ({ url: p.url, host: host(p.url), tier: p.tier || null, network: p.network || null, status: p.status, state: p.state || 'not checked', published: p.pubDate || null })), risks };
}

function loadExisting(skipSlug) {
  const idx = JSON.parse(fs.readFileSync(path.join(blogDir, 'search.json'), 'utf8'));
  const out = [];
  for (const p of idx) {
    const slug = p.slug || (p.url || '').split('/').pop();
    if (!slug || slug === skipSlug) continue;
    let html = ''; try { html = fs.readFileSync(path.join(blogDir, slug + '.html'), 'utf8'); } catch { continue; }
    const prose = (html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/) || [])[1] || '';
    const parts = articleParts(prose);
    out.push({ slug, title: p.title, shingles: shingles(parts.text), intro: words((parts.text.match(/^(.{0,260})/) || ['', ''])[1]).slice(0, 14).join(' ') });
  }
  return out;
}

function loadMeta() {
  const idx = JSON.parse(fs.readFileSync(path.join(blogDir, 'search.json'), 'utf8'));
  const out = [];
  for (const p of idx) {
    const slug = p.slug || (p.url || '').split('/').pop(); if (!slug) continue;
    let sig = '';
    try { const h = fs.readFileSync(path.join(blogDir, slug + '.html'), 'utf8'); sig = [...h.matchAll(/<h2 id="([^"]+)"/g)].map(m => m[1]).slice(0, 4).join('>'); } catch { continue; }
    out.push({ slug, title: p.title, cat: p.cat, sig });
  }
  return out;
}

function saveAudit(result) {
  const dir = path.join(__dirname, '.audit'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, result.slug + '.json'), JSON.stringify(result, null, 2));
}

function print(result) {
  const tag = { fail: 'FAIL  ', review: 'REVIEW', warn: 'warn  ', ok: 'ok    ' };
  console.log(`GATE: ${result.decision}   (score ${result.score}/100, help only)`);
  for (const c of result.checks) console.log(`  ${tag[c.level]} ${c.id}: ${c.msg}`);
}

module.exports = { runGate, loadExisting, claimNumbers, quotes, riskCheck, articleParts, titleSim, shingles, overlap, saveAudit, print };

if (require.main === module) {
  (async () => {
    const argv = process.argv.slice(2), specPath = argv.find(a => !a.startsWith('--'));
    if (!specPath) { console.error('usage: node tools/gate.js spec.json [--offline] [--json]'); process.exit(2); }
    const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
    const rel = p => (path.isAbsolute(p) ? p : path.resolve(path.dirname(path.resolve(specPath)), p));
    const body = fs.readFileSync(rel(spec.body), 'utf8').replace(/\r\n/g, '\n').trim();
    const result = await runGate(spec, body, { offline: argv.includes('--offline') });
    saveAudit(result);
    if (argv.includes('--json')) console.log(JSON.stringify(result, null, 2)); else print(result);
    process.exitCode = result.decision === 'PASS' ? 0 : result.decision === 'REVIEW' ? 3 : result.decision === 'REVISE' ? 4 : 1;
  })().catch(e => { console.error('gate error: ' + e.message); process.exit(1); });
}
