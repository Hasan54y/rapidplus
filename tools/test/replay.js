// Runs the gate on articles that are already published (real network). Not a unit test: it shows how the checks behave on real work.
//   node tools/test/replay.js [how-many=12]
const fs = require('fs'), path = require('path');
const gate = require('../gate.js');
const root = path.join(__dirname, '..', '..');
const n = +process.argv[2] || 12;
const idx = JSON.parse(fs.readFileSync(path.join(root, 'blog', 'search.json'), 'utf8')).slice(0, n);
(async () => {
  const existing = gate.loadExisting('');
  const tally = { PASS: 0, REVIEW: 0, REJECT: 0 }; const rows = [];
  for (const p of idx) {
    const html = fs.readFileSync(path.join(root, 'blog', p.slug + '.html'), 'utf8');
    const prose = (html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/) || [])[1]; if (!prose) continue;
    const date = (html.match(/article:published_time" content="([\d-]+)"/) || [])[1];
    const spec = { slug: p.slug, title: p.title, dek: '', description: p.desc || '', category: p.cat, date };
    const r = await gate.runGate(spec, prose, { today: date, existing: existing.filter(e => e.slug !== p.slug) });
    tally[r.decision]++;
    rows.push(`${r.decision.padEnd(6)} ${String(r.score).padStart(3)}  ${p.slug}\n         ` + r.checks.filter(c => c.level === 'fail' || c.level === 'review').map(c => c.id + ': ' + c.msg.slice(0, 110)).join('\n         '));
  }
  console.log(rows.join('\n'));
  console.log('\n' + JSON.stringify(tally));
})();
