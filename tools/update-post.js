// Records an update on a published article: new "Updated" date, a short note at the top, search engine date, sitemap date.
//   node tools/update-post.js <slug> --date 2026-12-27 --note "USPS has now said that ..." [--patch patch.json]
// patch.json: [{ "find": "exact old sentence", "replace": "new sentence" }, ...]  (each "find" must occur exactly once in the text of the article)
// It changes only the article's own file and its sitemap line, then rebuilds the blog lists. It never changes the first published date or the URL.
// This is an editor's tool. It is not part of the daily publishing steps; updates to breach and security stories need a person to approve the new wording.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..'), blogDir = path.join(root, 'blog'), SITE = 'https://rapidplusbrowser.online';
const args = process.argv.slice(2);
const slug = args.find(a => !a.startsWith('--'));
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const fail = m => { console.error('ERROR: ' + m); process.exit(1); };
if (!slug) fail('usage: node tools/update-post.js <slug> --date YYYY-MM-DD --note "what changed" [--patch patch.json]');
const date = opt('date'), note = opt('note'), patchFile = opt('patch');
if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) fail('--date YYYY-MM-DD is required');
if (!note || note.length < 20 || note.length > 600) fail('--note must say what changed (20 to 600 characters)');
if (/[\u2013\u2014]/.test(note)) fail('no dashes in the note');
const file = path.join(blogDir, slug + '.html');
if (!fs.existsSync(file)) fail('no such article: ' + slug);
let raw = fs.readFileSync(file, 'utf8'); const crlf = raw.includes('\r\n'); let h = raw.replace(/\r\n/g, '\n');
const pub = (h.match(/property="article:published_time" content="([^"]+)"/) || [])[1];
if (!pub) fail('this page has no published date');
if (date < pub) fail('the update date is before the published date ' + pub);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const human = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const long = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// 1. optional text patches, inside the article text only
if (patchFile) {
  const patches = JSON.parse(fs.readFileSync(patchFile, 'utf8'));
  const a = h.indexOf('<div class="prose">'), b = h.indexOf('<div class="post-end">');
  if (a < 0 || b < 0) fail('could not find the article text');
  let prose = h.slice(a, b);
  for (const p of patches) {
    const n = prose.split(p.find).length - 1;
    if (n !== 1) fail(`"${String(p.find).slice(0, 50)}" occurs ${n} times; each "find" must occur exactly once`);
    if (/[\u2013\u2014]/.test(p.replace)) fail('no dashes in new text');
    prose = prose.replace(p.find, () => p.replace);
  }
  h = h.slice(0, a) + prose + h.slice(b);
}
// 2. update box, right after the "Written on" note, one paragraph per update
const line = `<p><b>Updated ${long(date)}.</b> ${esc(note)}</p>`;
if (h.includes('id="updates"')) h = h.replace(/(<div class="note" id="updates">[\s\S]*?)(<\/div>)/, (m, a, b) => a + line + b);
else {
  const m = h.match(/<div class="note"><b>Written on[\s\S]*?<\/div>/);
  if (!m) fail('could not find the "Written on" note to place the update under');
  h = h.replace(m[0], () => m[0] + `\n<div class="note" id="updates">${line}</div>`);
}
// 3. dates: search engine meta, structured data, the line under the headline
if (/property="article:modified_time"/.test(h)) h = h.replace(/(property="article:modified_time" content=")[^"]*/, `$1${date}`);
else h = h.replace(/(<meta property="article:published_time" content="[^"]*">)/, `$1<meta property="article:modified_time" content="${date}">`);
h = h.replace(/("dateModified":")[^"]*/, `$1${date}`);
h = h.replace(/(<div class="byline">[\s\S]*?<span><b>Rapid\+ Team<\/b>(?: · |<br>)[^·<]*?)(?: · Updated [^·<]*?)?( · \d+ min read<\/span>)/, (m, a, c) => `${a} · Updated ${human(date)}${c}`);
fs.writeFileSync(file, crlf ? h.replace(/\n/g, '\r\n') : h);
// 4. sitemap line
const smPath = path.join(root, 'sitemap.xml'); let sm = fs.readFileSync(smPath, 'utf8'); const c2 = sm.includes('\r\n'); sm = sm.replace(/\r\n/g, '\n');
const re = new RegExp(`(<loc>${SITE.replace(/[.+]/g, '\\$&')}/blog/${slug}</loc><lastmod>)[^<]*`);
if (re.test(sm)) { sm = sm.replace(re, `$1${date}`); fs.writeFileSync(smPath, c2 ? sm.replace(/\n/g, '\r\n') : sm); }
console.log(cp.execFileSync(process.execPath, [path.join(__dirname, 'build-blog.js')], { cwd: root, encoding: 'utf8' }).trim());
console.log(`OK: ${slug} updated on ${date}`);
