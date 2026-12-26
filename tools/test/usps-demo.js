// Before and after on the USPS article, with the real network. Not a unit test, publishes nothing.
//   node tools/test/usps-demo.js
// BEFORE: the article as published, checked by the second gate without a ledger.
// AFTER: the same article with the headline word fixed and an evidence ledger built from sentences found on the real cited pages.
const fs = require('fs'), path = require('path');
const gate = require('../gate.js');
const root = path.join(__dirname, '..', '..');
const slug = 'usps-cyberattack-the-cabal-data-claim-what-to-do';
const html = fs.readFileSync(path.join(root, 'blog', slug + '.html'), 'utf8');
const prose = html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/)[1];
const g = re => ((html.match(re) || [])[1] || '').replace(/&amp;/g, '&');
const base = { slug, title: g(/<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, ''), dek: g(/<p class="dek">([\s\S]*?)<\/p>/).replace(/<[^>]+>/g, ''), description: g(/name="description" content="([^"]*)"/), category: 'Hacks & Breaches', date: '2026-12-24' };
const strip = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/\s+/g, ' ').trim();
const src = [...prose.matchAll(/<ol class="sources">([\s\S]*?)<\/ol>/g)][0][1];
const urls = [...src.matchAll(/<a href="(https?:[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
const show = (name, r) => {
  console.log(`\n${name}: ${r.decision}  score ${r.score}  ${JSON.stringify(r.scoreParts)}`);
  for (const c of r.checks) if (c.level !== 'ok') console.log(`   ${c.level.padEnd(6)} ${c.id}: ${c.msg.slice(0, 170)}`);
  console.log('   ok: ' + r.checks.filter(c => c.level === 'ok').map(c => c.id).join(', '));
};
(async () => {
  const existing = gate.loadExisting(slug);
  const before = await gate.runGate({ ...base, type: 'data-breach' }, prose, { today: base.date, existing });
  show('BEFORE (as published, no ledger)', before);
  // build a ledger from real page text: the first sentence on each page that holds the key phrase
  const pages = {};
  for (const u of urls) { try { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; RapidPlusBlogGate/1.0)' } }); if (r.ok) pages[u] = strip(await r.text()); } catch {} }
  const find = (u, re) => { const t = pages[u] || ''; const s = t.split(/(?<=[.!?])\s+/).find(x => re.test(x) && x.split(' ').length >= 8 && x.length < 300); return s || null; };
  const want = [
    ['USPS says the incident is contained', /contained/i, 'confirmed'], ['The group claims about 5,700 plaintext passwords', /5,700/, 'claimed'], ['Sample size of about 7.7 MB', /7\.7 ?MB/i, 'claimed'],
    ['USPS has not said whether customer data was taken', /(neither confirmed|not confirmed|has not (?:said|confirmed)|not clear|unclear)/i, 'unknown'], ['The group listed USPS on December 19', /December 19|Dec\. 19/i, 'claimed'],
    ['USPS will not text without a request', /without a customer first requesting/i, 'confirmed'], ['Report scam texts to spam@uspis.gov', /spam@uspis\.gov/i, 'confirmed'], ['No indication of a widespread attack', /widespread attack/i, 'confirmed']
  ];
  const evidence = []; const missing = [];
  for (const [claim, re, status] of want) {
    let hit = null; for (const u of urls) { const ex = find(u, re); if (ex) { hit = { claim, url: u, excerpt: ex, status }; break; } }
    hit ? evidence.push(hit) : missing.push(claim);
  }
  console.log(`\nledger built from real pages: ${evidence.length} entries; no matching sentence found for: ${missing.join('; ') || 'nothing'}`);
  const after = await gate.runGate({ ...base, title: base.title.replace('Confirms Cyberattack', 'Confirms Cyber Incident'), type: 'data-breach', evidence }, prose, { today: base.date, existing });
  show('AFTER (headline uses USPS own word, evidence ledger from the real pages)', after);
  console.log('\nsources: ' + JSON.stringify(after.sources.map(s => `${s.host} tier${s.tier} ${s.state} ${s.published || ''}`)));
})();
