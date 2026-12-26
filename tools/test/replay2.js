// Old gate against new gate on articles that are already published (real network). Not a unit test.
//   node tools/test/replay2.js [how-many=12] [extra-slug ...]
// Old articles have no evidence ledger and no type, so the ledger checks stay as warnings here. The point is to see what the
// new source, wording, copy and link checks say about real work, and to compare with the first gate.
const fs = require('fs'), path = require('path');
const gate = require('../gate.js');
const root = path.join(__dirname, '..', '..');
const args = process.argv.slice(2), n = +args.find(a => /^\d+$/.test(a)) || 12, extra = args.filter(a => !/^\d+$/.test(a));
const idx = JSON.parse(fs.readFileSync(path.join(root, 'blog', 'search.json'), 'utf8'));
const pick = [...idx.slice(0, n), ...extra.map(s => idx.find(p => p.slug === s)).filter(Boolean)];
const dec = c => c.level === 'fail' || c.level === 'review' || c.level === 'warn';
(async () => {
  const existing = gate.loadExisting(''), meta = require('../gate.js').loadExisting ? null : null;
  const out = []; const tally = { v1: {}, v2: {} };
  for (const p of pick) {
    const html = fs.readFileSync(path.join(root, 'blog', p.slug + '.html'), 'utf8');
    const prose = (html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/) || [])[1]; if (!prose) continue;
    const g = re => ((html.match(re) || [])[1] || '').replace(/&amp;/g, '&');
    const date = g(/article:published_time" content="([\d-]+)"/);
    const spec = { slug: p.slug, title: p.title.replace(/&amp;/g, '&'), dek: g(/<p class="dek">([\s\S]*?)<\/p>/).replace(/<[^>]+>/g, ''), description: g(/name="description" content="([^"]*)"/), category: (p.cat || '').replace(/&amp;/g, '&'), date };
    const ex = existing.filter(e => e.slug !== p.slug);
    const r1 = await gate.runGate(spec, prose, { today: date, existing: ex, v2: false });
    const r2 = await gate.runGate(spec, prose, { today: date, existing: ex });
    tally.v1[r1.decision] = (tally.v1[r1.decision] || 0) + 1; tally.v2[r2.decision] = (tally.v2[r2.decision] || 0) + 1;
    const only = r2.checks.filter(c => dec(c) && !r1.checks.some(x => x.id === c.id && x.level === c.level && x.msg === c.msg));
    out.push(`${p.slug}\n   old: ${r1.decision} ${r1.score}   new: ${r2.decision} ${r2.score} ${JSON.stringify(r2.scoreParts)}\n` + only.map(c => `      ${c.level.padEnd(6)} ${c.id}: ${c.msg.slice(0, 140)}`).join('\n'));
  }
  console.log(out.join('\n'));
  console.log('\nold gate ' + JSON.stringify(tally.v1) + '\nnew gate ' + JSON.stringify(tally.v2));
})();
