// Debug helper: why did the gate flag a published article?   node tools/test/why.js <slug> "<words to look for>"
const fs = require('fs'), path = require('path');
const gate = require('../gate.js');
const root = path.join(__dirname, '..', '..');
(async () => {
  const slug = process.argv[2], find = (process.argv[3] || '').toLowerCase();
  const html = fs.readFileSync(path.join(root, 'blog', slug + '.html'), 'utf8');
  const prose = html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/)[1];
  const parts = gate.articleParts(prose);
  for (const s of parts.sources) {
    const c = new AbortController(); setTimeout(() => c.abort(), 12000);
    let st = 0, text = '';
    try { const r = await fetch(s.url, { signal: c.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (compatible; RapidPlusBlogGate/1.0)' } }); st = r.status; text = await r.text(); } catch (e) { st = String(e.name); }
    const plain = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
    console.log(st, text.length, 'textlen', plain.length, find ? (plain.includes(find) ? 'HAS "' + find + '"' : 'no match') : '', s.url.slice(0, 90));
  }
  console.log('quotes in article:', gate.quotes(parts.text).map(q => q.slice(0, 80)));
})();
