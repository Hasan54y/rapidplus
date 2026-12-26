// Tests for tools/gate.js and the checks in tools/new-post.js.   node --test tools/test/
// No network: pages are served by a fake fetch. The "existing articles" tests use the real blog folder.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const gate = require('../gate.js');

const root = path.join(__dirname, '..', '..');
const TODAY = '2026-12-25';
const PAD = ' The report describes how the issue was found, who looked at it, what the company changed afterwards and what ordinary users can do about it today. '.repeat(14);
const SRC_A = 'https://news.example.com/story-one', SRC_B = 'https://security.example.org/advisory-2026-12', SRC_C = 'https://agency.example.gov/notice/55';
const page = text => ({ status: 200, text: '<html><body><p>' + text + PAD + '</p></body></html>' });
const goodPages = {
  [SRC_A]: page('The company said 4.2 million customers were notified on December 20 and that the fix shipped in version 9.1. "We found no sign that payment cards were touched," a spokesperson told reporters.'),
  [SRC_B]: page('The advisory says 83% of affected devices already received the patch and that the update is free for every account.'),
  [SRC_C]: page('Regulators published guidance for consumers who receive unexpected account notices.')
};
const fetchFrom = pages => async url => pages[url] || { status: 404, text: '' };

function body({ sources = [SRC_A, SRC_B], extra = '', note = 'Written on 25 December 2026.', lede = 'A service told 4.2 million customers on December 20 that a fix is available.' } = {}) {
  return `<div class="note"><b>${note}</b> Sources opened and compared.</div>
<p class="lede">${lede}</p>
<h2 id="short-version">The short version</h2><ul><li>Check your account settings.</li></ul>
<h2 id="what-happened">What happened</h2><p>The company said 4.2 million customers were notified. About 83% of devices already have the update. ${extra}</p>
<h2 id="what-to-do">What to do</h2><p>Open settings and install the update. See <a href="/blog/arc-browser-shutdown">our earlier guide</a>.</p>
<h2 id="more">More</h2><p>${PAD}</p><h2 id="again">Again</h2><p>${PAD}</p>
<h2 id="faq">Frequently asked questions</h2><details><summary>Q1</summary><p>A1</p></details><details><summary>Q2</summary><p>A2</p></details><details><summary>Q3</summary><p>A3</p></details>
<h2 id="sources">Sources</h2><ol class="sources">${sources.map((u, i) => `<li><a href="${u}" target="_blank" rel="noopener">Publisher ${i}: headline (20 Dec 2026)</a></li>`).join('')}</ol>`;
}
const spec = over => ({ slug: 'service-update-customers-notified', title: 'Service tells customers to install a free update', dek: 'A short plain summary of the notice.', description: 'A service told millions of customers about a free update. Here is what changed, who is affected and what to do.', category: 'Tech News', date: TODAY, ...over });
const run = (s, b, o = {}) => gate.runGate(s, b, { today: TODAY, existing: [], fetchPage: fetchFrom(goodPages), v2: false, ...o });   // step 1 tests: the step 2 checks have their own file (gate-v2.test.js)
const level = (r, id) => (r.checks.find(c => c.id === id) || {}).level;

test('a clean, well sourced article passes', async () => {
  const r = await run(spec(), body());
  assert.equal(r.decision, 'PASS', JSON.stringify(r.checks.filter(c => c.level !== 'ok')));
});

test('unsupported figures are rejected (figure not in any cited page)', async () => {
  const r = await run(spec(), body({ extra: 'Attackers took 9.7 million records and demanded $48 million, and 61% of firms paid 312 days late.' }));
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'numbers'), 'fail');
});

test('a contradicting figure is rejected (article says 8 million, the source says 4.2 million)', async () => {
  const r = await run(spec(), body({ lede: 'A service told 8 million customers about a fix.', extra: 'The 8 million customers were told on the same day, and 97% had the patch within 11 days.' }));
  assert.notEqual(r.decision, 'PASS'); assert.ok(['fail', 'review'].includes(level(r, 'numbers')));
});

test('an invented quotation is rejected', async () => {
  const r = await run(spec(), body({ extra: 'A spokesperson said, "Every single customer file was copied and sold on the dark web yesterday."' }));
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'quotes'), 'fail');
});

test('a real quotation from a source is accepted', async () => {
  const r = await run(spec(), body({ extra: 'The spokesperson said "We found no sign that payment cards were touched" in the statement.' }));
  assert.equal(level(r, 'quotes'), 'ok');
});

test('a source link that does not exist is rejected', async () => {
  const r = await run(spec(), body({ sources: [SRC_A, 'https://news.example.com/never-existed'] }));
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'sources-dead'), 'fail');
});

test('a site that refuses robots (403) goes to a person, it is not called fake', async () => {
  const pages = { ...goodPages, [SRC_B]: { status: 403, text: '' } };
  const r = await run(spec(), body(), { fetchPage: fetchFrom(pages) });
  assert.equal(r.decision, 'REVIEW'); assert.equal(level(r, 'sources-dead'), undefined);
});

test('API / network failure on every source never publishes automatically', async () => {
  const r = await run(spec(), body(), { fetchPage: async () => ({ status: 0, text: '', error: 'AbortError' }) });
  assert.notEqual(r.decision, 'PASS');
});

test('only one source link is rejected', async () => {
  const r = await run(spec(), body({ sources: [SRC_A] }));
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'sources-count'), 'fail');
});

test('a wrong publication date is rejected', async () => {
  const r = await run(spec({ date: '2026-12-20' }), body({ note: 'Written on 20 December 2026.' }));
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'date'), 'fail');
  const r2 = await run(spec(), body({ note: 'Written on 19 December 2026.' }));
  assert.equal(level(r2, 'note-date'), 'fail');
});

test('a date after today with no future wording goes to a person', async () => {
  const r = await run(spec(), body({ extra: 'The change was made on February 3, 2027 for everyone.' }));
  assert.equal(level(r, 'future-date'), 'review');
  const ok = await run(spec(), body({ extra: 'The change will start on February 3, 2027 for everyone.' }));
  assert.equal(level(ok, 'future-date'), undefined);
});

test('high-risk subjects need a person (breach, exploited flaw, lawsuit)', async () => {
  for (const extra of ['The ransomware gang stole data from hospitals.', 'The flaw CVE-2026-12345 is a zero-day that was actively exploited.', 'The company was sued and a court will hear the lawsuit.']) {
    const r = await run(spec(), body({ extra }));
    assert.equal(r.decision, 'REVIEW', extra); assert.equal(level(r, 'risk'), 'review');
  }
  const cat = await run(spec({ category: 'Hacks & Breaches' }), body());
  assert.equal(cat.decision, 'REVIEW');
});

test('a high score never hides a failed check', async () => {
  const r = await run(spec(), body({ extra: 'A spokesperson said, "Every single customer file was copied and sold on the dark web yesterday."' }));
  assert.equal(r.decision, 'REJECT');
});

test('an article copied from an existing one is rejected', async () => {
  const existing = gate.loadExisting('none-of-them');
  assert.ok(existing.length > 50, 'the real blog folder should be loaded');
  const old = fs.readdirSync(path.join(root, 'blog')).find(f => /^(arc-browser-shutdown)\.html$/.test(f));
  const html = fs.readFileSync(path.join(root, 'blog', old), 'utf8');
  const prose = html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/)[1];
  const r = await gate.runGate(spec({ title: 'Arc browser is gone, what to do' }), prose, { today: TODAY, existing, offline: true });
  assert.equal(r.decision, 'REJECT'); assert.equal(level(r, 'duplicate-text'), 'fail');
});

test('a near-identical headline is rejected', async () => {
  const existing = [{ slug: 'old', title: 'Service tells customers to install a free update now', shingles: new Set(), intro: '' }];
  const r = await run(spec(), body(), { existing });
  assert.equal(level(r, 'duplicate-title'), 'fail');
});

test('a new, different article is not flagged as a duplicate of the real blog', async () => {
  const existing = gate.loadExisting('none-of-them');
  const r = await run(spec(), body(), { existing });
  assert.equal(level(r, 'duplicate-text'), 'ok'); assert.equal(level(r, 'duplicate-title'), 'ok');
});

test('claimNumbers skips years, step numbers and versions but keeps money, percentages and big counts', () => {
  const n = gate.claimNumbers('In 2026 step 3 of version 17 cost $20.9 billion, 83% and 4,200,000 users or 2.1 million people.');
  assert.ok(n.includes('20.9billion') && n.includes('83%') && n.includes('4200000') && n.includes('2.1million'));
  assert.ok(!n.includes('2026') && !n.includes('3') && !n.includes('17'));
});

// ---- new-post.js: the checks that already existed, and the repeat-publish guard
function newPost(specObj, bodyHtml) {
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'gate-np-'));
  fs.writeFileSync(path.join(dir, 'b.html'), bodyHtml); fs.writeFileSync(path.join(dir, 'h.jpg'), Buffer.alloc(10000, 1));
  fs.writeFileSync(path.join(dir, 's.json'), JSON.stringify({ ...specObj, body: 'b.html', hero: 'h.jpg', heroAlt: 'alt text' }));
  return cp.spawnSync(process.execPath, [path.join(root, 'tools', 'new-post.js'), path.join(dir, 's.json')], { encoding: 'utf8', env: { ...process.env, GATE_OFFLINE: '1' } });
}
test('publishing the same slug twice is refused and writes nothing', () => {
  const r = newPost(spec({ slug: 'arc-browser-shutdown' }), body());
  assert.equal(r.status, 1); assert.match(r.stderr, /already exists/);
});
test('SEO metadata limits are enforced (description length, search title length)', () => {
  const a = newPost(spec({ description: 'too short' }), body());
  assert.equal(a.status, 1); assert.match(a.stderr, /description should be 90-160/);
  const b = newPost(spec({ title: 'x'.repeat(70) }), body());
  assert.equal(b.status, 1); assert.match(b.stderr, /62 or fewer/);
});
test('a new slug with a bad date format is refused', () => {
  const r = newPost(spec({ slug: 'unique-test-slug-abc', date: '25/12/2026' }), body());
  assert.equal(r.status, 1); assert.match(r.stderr, /YYYY-MM-DD/);
});
