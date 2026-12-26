// Suggests the existing articles worth linking to from a new one, from their titles, descriptions and categories.
//   node tools/related.js "usps data breach passwords" [--cat "Hacks & Breaches"] [--n 5]
// Prints slug, category and title. Link only to the ones that really help the reader of THIS article, two to five at most.
const fs = require('fs'), path = require('path');
const idx = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'blog', 'search.json'), 'utf8'));
const args = process.argv.slice(2), q = args.find(a => !a.startsWith('--')) || '';
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const stop = new Set('the and for with that this from what how why your you are was were has have not but can will its their about into over after more than when who which does did out new now all any one'.split(' '));
const toks = s => (s.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(w => !stop.has(w));
const qt = toks(q), cat = opt('cat', ''), n = +opt('n', 5);
const df = {}; for (const p of idx) for (const w of new Set(toks(p.title + ' ' + (p.desc || '')))) df[w] = (df[w] || 0) + 1;
const scored = idx.map(p => {
  const t = new Set(toks(p.title)), d = new Set(toks(p.desc || ''));
  let s = 0; for (const w of new Set(qt)) { const wt = Math.log(1 + idx.length / (df[w] || 1)); if (t.has(w)) s += 2 * wt; else if (d.has(w)) s += wt; }
  if (cat && p.cat && p.cat.replace(/&amp;/g, '&') === cat) s += 0.6;
  return { slug: p.slug, cat: (p.cat || '').replace(/&amp;/g, '&'), title: p.title, date: p.date, s };
}).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n);
for (const x of scored) console.log(`${x.slug} | ${x.cat} | ${x.date} | ${x.title}`);
if (!scored.length) console.log('no related article found: do not force a link');
