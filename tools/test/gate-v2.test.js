// Tests for the step 2 checks (tools/gate-v2.js through tools/gate.js).   node --test tools/test/
// No network: pages are served by a fake fetch. Hosts are real names so the source tier list is exercised.
const test = require('node:test'), assert = require('node:assert/strict');
const gate = require('../gate.js'), v2 = require('../gate-v2.js');
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const TODAY = '2026-12-25';

// ---- text that cannot overlap by accident: two different vocabularies, seeded
const VA = 'harbor lantern copper meadow signal orchard ribbon granite valley anchor compass thistle ember quarry willow beacon marble prairie falcon cinder meridian saddle glacier tundra mosaic harvest pebble current summit lagoon timber velvet cobalt amber horizon bridge vessel canyon ledger spruce kernel basalt fennel rapids copperfield dunes plateau cedar'.split(' ');
const VB = 'ticket window server router payment account notice policy update device review record invoice session cookie vendor portal filter report threshold archive request profile gateway network package license balance message sample status signal update module history checksum domain mailbox cluster tracker budget holder export import backup rollout patch'.split(' ');
let seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
const sent = (V, k = 12) => { const w = []; for (let i = 0; i < k; i++) w.push(V[rnd(V.length)]); return w.join(' ').replace(/^./, c => c.toUpperCase()) + '.'; };
const para = (V, n = 6) => Array.from({ length: n }, () => sent(V)).join(' ');
const SRC_FILL = () => para(VA, 30);                  // source pages: vocabulary A
const ART_FILL = n => Array.from({ length: n }, () => `<p>${para(VB, 6)}</p>`).join('\n');   // article: vocabulary B

const S = {
  isms: 'https://www.govinfosecurity.com/a-33790', isms2: 'https://www.bankinfosecurity.com/b-1', radar: 'https://www.techradar.com/pro/security/story', bleep: 'https://www.bleepingcomputer.com/news/security/story/',
  gov: 'https://www.uspis.gov/news/scam-article/smishing', vendor: 'https://support.google.com/chrome/answer/95647', blog: 'https://someblog.example.net/post', ftc: 'https://consumer.ftc.gov/articles/x'
};
const mk = (text, date = '2026-12-23') => ({ status: 200, text: `<html><head><meta property="article:published_time" content="${date}T08:00:00Z"><title>Story</title></head><body><p>${text} ${SRC_FILL()}</p></body></html>` });
const EXC = {
  confirm: 'The Postal Service said the incident has been contained and remediation measures have been implemented.',
  claim: 'The group claims it holds 5,700 plaintext passwords and customer records from the agency.',
  unknown: 'The agency has not said whether any customer data was taken or when the intrusion began.',
  adv: 'USPS will not send text messages or e-mails without a customer first requesting the service.',
  steps: 'Open the browser menu, choose Settings, then tap Passwords and turn on the password checkup feature.'
};
const pages = () => ({ [S.isms]: mk(EXC.confirm + ' ' + EXC.claim + ' ' + EXC.unknown), [S.radar]: mk(EXC.confirm + ' ' + EXC.unknown + ' The sample has 10 files.', '2026-12-24'), [S.gov]: mk(EXC.adv, '2026-12-22'), [S.vendor]: mk(EXC.steps, '2026-11-01') });
const fetchFrom = p => async url => p[url] || { status: 404, text: '' };

const ledger = (over = []) => [
  { claim: 'USPS says the incident is contained', url: S.isms, excerpt: EXC.confirm, status: 'confirmed' },
  { claim: 'The group claims 5,700 plaintext passwords', url: S.isms, excerpt: EXC.claim, status: 'claimed' },
  { claim: 'USPS has not said if customer data was taken', url: S.isms, excerpt: EXC.unknown, status: 'unknown' },
  { claim: 'Second outlet confirms the statement', url: S.radar, excerpt: EXC.confirm, status: 'confirmed' },
  { claim: 'USPS does not text without a request', url: S.gov, excerpt: EXC.adv, status: 'confirmed' },
  { claim: 'Intrusion date unknown', url: S.radar, excerpt: EXC.unknown, status: 'unknown' },
  { claim: 'Postal rule on links', url: S.gov, excerpt: EXC.adv, status: 'confirmed' },
  { claim: 'Statement repeated by GovInfoSecurity', url: S.isms, excerpt: EXC.confirm, status: 'confirmed' },
  ...over
];
function body({ sources = [S.isms, S.radar, S.gov], extra = '', note = 'Written on 25 December 2026. Sources were opened and compared.', steps = true, lede = 'The Postal Service says an incident was contained. An extortion group claims it took customer data. Nobody has confirmed that.', fill = 18 } = {}) {
  return `<div class="note"><b>${note}</b></div>
<p class="lede">${lede}</p>
<h2 id="what-happened-here">What happened here</h2><p>The Postal Service said the incident has been contained and that mail is moving. The group claims it holds 5,700 plaintext passwords. The agency has not said whether data was taken, and that is still unknown. It happened around December 19, and reports appeared on December 22. ${extra}</p>
${ART_FILL(fill)}
<h2 id="what-to-do-now">What to do now</h2>${steps ? '<ol><li>Change the password you use for the account and anywhere you reused it.</li><li>Turn on two-step sign-in for your email.</li><li>Do not tap links in texts; report them.</li></ol>' : '<p>Be careful.</p>'}
<h2 id="how-to-read-the-claims">How to read the claims</h2><p>See <a href="/blog/agency-incident-guide">an earlier guide</a> and <a href="/blog/passkeys-state-2026">another</a>.</p>${ART_FILL(6)}
<h2 id="sources">Sources</h2><ol class="sources">${sources.map((u, i) => `<li><a href="${u}" target="_blank" rel="noopener">Publisher ${i}: headline (December ${22 + (i % 2)}, 2026)</a></li>`).join('')}</ol>`;
}
const spec = over => ({ slug: 'agency-incident-claims-what-to-do', title: 'Agency Confirms Incident as Group Claims Customer Data', dek: 'The agency says it contained an incident. A group claims it took data. Here is what is confirmed.', description: 'An agency confirmed an incident and a group claims customer data. What is confirmed, what is not, and what to do now.', category: 'Hacks & Breaches', type: 'data-breach', date: TODAY, evidence: ledger(), ...over });
const run = (s, b, o = {}) => gate.runGate(s, b, { today: TODAY, existing: [], fetchPage: fetchFrom(pages()), blogMeta: [{ slug: 'agency-incident-guide', title: 'What an agency incident and claims mean for you', cat: 'Hacks & Breaches', sig: '' }, { slug: 'passkeys-state-2026', title: 'Passkeys in 2026 and customer accounts', cat: 'Privacy & VPN', sig: '' }, { slug: 'password-guide', title: 'Password checkup settings explained', cat: 'How-To', sig: '' }, { slug: 'chrome-settings-guide', title: 'Chrome settings every user should know', cat: 'How-To', sig: '' }], blogSlugs: new Set(['agency-incident-guide', 'passkeys-state-2026', 'arc-browser-shutdown', 'password-guide', 'chrome-settings-guide']), ...o });
const lv = (r, id) => (r.checks.find(c => c.id === id) || {}).level;
const bad = r => JSON.stringify(r.checks.filter(c => c.level !== 'ok').map(c => c.id + ':' + c.level + ':' + c.msg.slice(0, 80)));

test('1. a careful breach article is sent to a person but has no failed or warned check on wording, ledger or sources', async () => {
  const r = await run(spec(), body());
  assert.equal(r.decision, 'REVIEW', bad(r));                 // breach stories always need a person
  for (const id of ['source-tier', 'claim-headline', 'claim-status', 'ledger', 'copy-source', 'value']) assert.equal(lv(r, id), 'ok', id + ' ' + bad(r));
  assert.ok(r.score >= 90, 'score ' + r.score + ' ' + bad(r));
});

test('2. breaking news with two independent established outlets and a ledger passes', async () => {
  const s = spec({ type: 'breaking-news', category: 'Tech News', evidence: ledger().filter(e => [S.isms, S.radar].includes(e.url)).map(e => ({ ...e, status: 'confirmed' })).concat(ledger().filter(e => e.url === S.isms)) });
  const b = body({ extra: '', lede: 'A service updated its sign-in rules this week, according to two news reports.', sources: [S.isms, S.radar] }).replace(/The group claims[^.]*\./, 'The service said the update is free.').replace(/It happened around December 19, and reports appeared on December 22\./, '');
  const r = await run(s, b.replace(/ The agency has not said whether data was taken, and that is still unknown\./, ''), { fetchPage: fetchFrom(pages()) });
  assert.notEqual(lv(r, 'source-tier'), 'fail', bad(r));
  assert.ok(['PASS', 'REVISE', 'REVIEW'].includes(r.decision), bad(r));
});

test('3. an evergreen tutorial resting on an official help page passes without a ledger', async () => {
  const s = spec({ type: 'tutorial', category: 'How-To', title: 'How to Turn On the Password Checkup in Chrome', dek: 'Where the setting is, what it checks and what it cannot do.', description: 'Step by step: where the password checkup lives in Chrome settings, what it checks, and the limits of the feature.', evidence: undefined, slug: 'turn-on-password-checkup-chrome' });
  const b = `<div class="note"><b>Written on 25 December 2026.</b> Based on Google's help page.</div><p class="lede">The checkup tells you which saved passwords are weak or reused.</p>
<h2 id="short-version">The short version</h2><ul><li>Open Settings.</li></ul>
<h2 id="steps">Steps</h2><ol><li>Open the browser menu and choose Settings, then tap Passwords.</li><li>Turn on the password checkup feature.</li></ol><p>Related: <a href="/blog/password-guide">the password checkup guide</a> and <a href="/blog/chrome-settings-guide">Chrome settings</a>.</p>${ART_FILL(14)}
<h2 id="limits">Limits</h2>${ART_FILL(5)}<h2 id="troubleshooting">Troubleshooting</h2>${ART_FILL(3)}
<h2 id="sources">Sources</h2><ol class="sources"><li><a href="${S.vendor}">Google Chrome Help: Check passwords (November 1, 2026)</a></li><li><a href="${S.ftc}">FTC: password advice (2026)</a></li></ol>`;
  const p = { ...pages(), [S.ftc]: mk('Use a different password for every account and turn on two-factor sign-in. ' + SRC_FILL()) };
  const r = await run(s, b, { fetchPage: fetchFrom(p) });
  assert.equal(r.decision, 'PASS', bad(r));
});

test('4. a hacker claim written as fact in the headline goes to a person', async () => {
  const r = await run(spec({ title: 'Hackers Stole Customer Data From Agency', dek: 'Customer records were leaked and passwords exposed.' }), body());
  assert.equal(lv(r, 'claim-headline'), 'review');
});

test('5. a breach story that never says what is unknown is flagged', async () => {
  const b = body().replace(/The agency has not said[^.]*\./, 'The agency answered.').replace(/ and that is still unknown/, '').replace(/Nobody has confirmed that\./, 'It is serious.');
  const r = await run(spec(), b);
  assert.equal(lv(r, 'claim-status'), 'review');
});

test('6. a number of affected people with no attribution is flagged', async () => {
  const r = await run(spec(), body({ extra: 'More than 2 million customers lost their records last week.' }));
  assert.equal(lv(r, 'claim-counts'), 'review');
});

test('7. conflicting sources: the text must say the reports differ', async () => {
  const conflict = ledger([{ claim: 'Size of the sample', url: S.isms, excerpt: EXC.claim, topic: 'sample size', value: '10 files' }, { claim: 'Size of the sample', url: S.radar, excerpt: EXC.confirm, topic: 'sample size', value: '12 files' }]);
  const a = await run(spec({ evidence: conflict }), body());
  assert.equal(lv(a, 'ledger-conflict'), 'review');
  const b = await run(spec({ evidence: conflict }), body({ extra: 'The reports differ on the size of the sample.' }));
  assert.equal(lv(b, 'ledger-conflict'), 'ok');
});

test('8. a ledger excerpt that is not on the cited page is rejected (unsupported claim)', async () => {
  const r = await run(spec({ evidence: ledger([{ claim: 'The agency admitted 40 million accounts were taken', url: S.isms, excerpt: 'The agency admitted that forty million accounts were taken in the attack', status: 'confirmed' }]) }), body());
  assert.equal(r.decision, 'REJECT'); assert.equal(lv(r, 'ledger-excerpt'), 'fail');
});

test('9. a ledger entry pointing to a link that is not in the Sources list is rejected', async () => {
  const r = await run(spec({ evidence: ledger([{ claim: 'x', url: 'https://www.reuters.com/not-listed', excerpt: EXC.confirm, status: 'confirmed' }]) }), body());
  assert.equal(r.decision, 'REJECT'); assert.equal(lv(r, 'ledger-url'), 'fail');
});

test('10. no evidence ledger on a news article goes to review', async () => {
  const r = await run(spec({ evidence: undefined, type: 'breaking-news', category: 'Tech News' }), body());
  assert.equal(lv(r, 'ledger'), 'review');
});

test('11. inaccessible sources never publish and the missing note is pointed out', async () => {
  const p = pages(); p[S.isms] = { status: 403, text: '' }; p[S.radar] = { status: 403, text: '' };
  const r = await run(spec(), body(), { fetchPage: fetchFrom(p) });
  assert.notEqual(r.decision, 'PASS'); assert.equal(lv(r, 'source-limits'), 'warn');
  const ok = await run(spec(), body({ note: 'Written on 25 December 2026. Two of the outlets could not be opened by our checker, so their details are not verified.' }), { fetchPage: fetchFrom(p) });
  assert.equal(lv(ok, 'source-limits'), undefined);
});

test('12. only Tier 3 sources are rejected', async () => {
  const p = { ...pages(), [S.blog]: mk(EXC.confirm), 'https://another.example.org/x': mk(EXC.claim) };
  const r = await run(spec({ evidence: undefined, type: 'breaking-news' }), body({ sources: [S.blog, 'https://another.example.org/x'] }), { fetchPage: fetchFrom(p) });
  assert.equal(r.decision, 'REJECT'); assert.equal(lv(r, 'source-tier'), 'fail');
});

test('13. two outlets of one owner count as one independent publisher', async () => {
  const p = { ...pages(), [S.isms2]: mk(EXC.confirm + ' ' + EXC.unknown) };
  const r = await run(spec({ evidence: undefined, type: 'breaking-news', category: 'Tech News' }), body({ sources: [S.isms, S.isms2] }), { fetchPage: fetchFrom(p) });
  assert.equal(lv(r, 'source-tier'), 'review');
  assert.equal(v2.networkOf(S.isms), v2.networkOf(S.isms2));
  assert.notEqual(v2.networkOf(S.isms), v2.networkOf(S.radar));
});

test('14. text copied from a cited page is rejected', async () => {
  const P = pages();
  const copied = strip(P[S.isms].text);
  const r = await run(spec(), body({ extra: copied.slice(0, 6000), fill: 3 }), { fetchPage: fetchFrom(P) });
  assert.equal(lv(r, 'copy-source'), 'fail'); assert.equal(r.decision, 'REJECT');
});

test('15. a duplicate of an older article is rejected with the step 2 checks on', async () => {
  const fs = require('fs'), path = require('path');
  const root = path.join(__dirname, '..', '..');
  const html = fs.readFileSync(path.join(root, 'blog', 'arc-browser-shutdown.html'), 'utf8');
  const prose = html.match(/<div class="prose">([\s\S]*?)<div class="post-end">/)[1];
  const existing = gate.loadExisting('none');
  const r = await gate.runGate(spec({ slug: 'arc-copy', title: 'Arc browser is shut down, how to save your tabs now', category: 'Tech News', type: 'software-update', evidence: undefined }), prose.replace(/<h2 id="sources">[\s\S]*$/, '<h2 id="sources">Sources</h2><ol class="sources"><li><a href="' + S.radar + '">TechRadar: Arc (December 24, 2026)</a></li><li><a href="' + S.isms + '">GovInfoSecurity: Arc (December 22, 2026)</a></li></ol>'), { today: TODAY, existing, fetchPage: fetchFrom(pages()) });
  assert.equal(r.decision, 'REJECT'); assert.equal(lv(r, 'duplicate-text'), 'fail');
});

test('16. a story that only restates the sources (no steps, table or analysis) is flagged', async () => {
  const b = body({ steps: false }).replace(/<h2 id="what-to-do-now">[\s\S]*?(?=<h2 id="how-to-read)/, '<h2 id="notes">Notes</h2><p>The agency spoke.</p>').replace(/How to read the claims/, 'Quotes');
  const r = await run(spec(), b);
  assert.equal(lv(r, 'value'), 'review');
});

test('17. a link to an article that does not exist is rejected; too few links is a warning', async () => {
  const b = body().replace('/blog/passkeys-state-2026', '/blog/this-article-does-not-exist');
  const r = await run(spec(), b);
  assert.equal(lv(r, 'links-broken'), 'fail');
  const none = await run(spec(), body().replace(/See <a[\s\S]*?<\/p>/, 'Nothing here.</p>'));
  assert.equal(lv(none, 'links-count'), 'warn');
});

test('18. a stale source on a news story goes to review', async () => {
  const p = pages(); p[S.isms] = mk(EXC.confirm + ' ' + EXC.claim + ' ' + EXC.unknown, '2026-10-01'); p[S.radar] = mk(EXC.confirm + ' ' + EXC.unknown, '2026-10-05'); p[S.gov] = mk(EXC.adv, '2026-10-02');
  const r = await run(spec(), body(), { fetchPage: fetchFrom(p) });
  assert.equal(lv(r, 'source-stale'), 'review');
});

test('19. a Sources list date that disagrees with the page is warned about', async () => {
  const p = pages(); p[S.radar] = mk(EXC.confirm + ' ' + EXC.unknown, '2026-11-02');
  const r = await run(spec(), body(), { fetchPage: fetchFrom(p) });
  assert.equal(lv(r, 'source-date-label'), 'warn');
});

test('20. the score can hold an article back but never lift a failed check', async () => {
  const good = await run(spec({ category: 'Tech News', type: 'breaking-news', evidence: ledger() }), body());
  const rej = await run(spec({ evidence: ledger([{ claim: 'z', url: S.isms, excerpt: 'this sentence appears on no page at all anywhere', status: 'confirmed' }]) }), body());
  assert.equal(rej.decision, 'REJECT');
  assert.ok(rej.score <= good.score);
  const thin = await run(spec({ category: 'Tech News', type: 'evergreen-guide', evidence: undefined }), body({ fill: 1 }));
  assert.equal(lv(thin, 'length'), 'review');                 // 900 words are expected for an evergreen guide
});

test('21. source dates and tiers are read correctly', () => {
  assert.equal(v2.pageDate('<meta property="article:published_time" content="2026-12-22T21:16:00Z">'), '2026-12-22');
  assert.equal(v2.pageDate('<script type="application/ld+json">{"datePublished":"2026-11-05T10:00:00+00:00"}</script>'), '2026-11-05');
  assert.equal(v2.labelDate('TechRadar: USPS confirms (December 23, 2026)'), '2026-12-23');
  assert.equal(v2.labelDate('Computing.net: story (23 December 2026)'), '2026-12-23');
  assert.equal(v2.tierOf('https://www.uspis.gov/x'), 1); assert.equal(v2.tierOf('https://www.bleepingcomputer.com/x'), 2);
  assert.equal(v2.tierOf('https://support.example.com/x'), 1); assert.equal(v2.tierOf('https://random.example.net/x'), 3);
  assert.equal(v2.tierOf('https://www.fortune.com/x'), 2); assert.equal(v2.tierOf('https://www.dhs.gov/x'), 1);
});

test('22. the site of the thing the article is about counts as a primary source', () => {
  assert.equal(v2.tierOf('https://arc.net/blog/x', 'arc browser is shut down'), 1);
  assert.equal(v2.tierOf('https://arc-fans.net/x', 'arc browser is shut down'), 3);
  assert.equal(v2.tierOf('https://random.example.net/x', 'arc browser is shut down'), 3);
});
