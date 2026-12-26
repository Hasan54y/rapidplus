// Read-only scan of the blog: broken links to our own articles, articles nobody links to, thin linking.
//   node tools/linkscan.js [--json]
// Exit code 1 when a link to an article that does not exist is found. It does not open outside links (use the gate for sources).
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'blog');
const NOT_ARTICLES = new Set(['index', 'about', 'contact', 'search', 'rss', 'advertise', 'editorial-standards']);
const all = new Set(fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, '')));
const articles = [...all].filter(s => !NOT_ARTICLES.has(s));
const inbound = Object.fromEntries(articles.map(s => [s, 0])), out = {}, broken = [];
for (const s of articles) {
  const h = fs.readFileSync(path.join(dir, s + '.html'), 'utf8');
  const art = (h.match(/<div class="prose">([\s\S]*?)<div class="post-end">/) || [, ''])[1];
  const links = [...new Set([...art.matchAll(/href="\/blog\/([a-z0-9-]+)(?:#[^"]*)?"/g)].map(m => m[1]).filter(x => x !== s))];
  out[s] = links.length;
  for (const l of links) { if (!all.has(l) && l !== 'category') broken.push(`${s} -> /blog/${l}`); else if (inbound[l] !== undefined) inbound[l]++; }
}
const orphans = articles.filter(s => !inbound[s]), thin = articles.filter(s => out[s] < 2);
const res = { articles: articles.length, broken, orphans: orphans.length, thinLinking: thin.length, orphanList: orphans, thinList: thin };
if (process.argv.includes('--json')) console.log(JSON.stringify(res, null, 2));
else {
  console.log(`${articles.length} articles; ${broken.length} broken internal links; ${orphans.length} articles with no link from another article; ${thin.length} with fewer than 2 links out`);
  broken.slice(0, 20).forEach(b => console.log('  BROKEN ' + b));
  orphans.slice(0, 15).forEach(o => console.log('  orphan ' + o));
  if (orphans.length > 15) console.log(`  ... and ${orphans.length - 15} more (use --json)`);
}
process.exitCode = broken.length ? 1 : 0;
