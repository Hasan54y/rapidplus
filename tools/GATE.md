# Editorial gate (steps 1 and 2 of the blog upgrade)

`tools/gate.js` (step 1) and `tools/gate-v2.js` (step 2) run inside `tools/new-post.js` before anything is written. No outside service and no paid tool. The standards they enforce are in `tools/EDITORIAL.md`.

| Result | Exit code | What happens |
|---|---|---|
| PASS | 0 | the article is built as before |
| REVISE | 4 | nothing written; score 75 to 89; the writer improves what the `warn` lines say and runs again |
| REVIEW | 3 | nothing published; a copy is saved in `tools/.review/<slug>/` and the evidence in `tools/.audit/<slug>.json` |
| REJECT | 1 | nothing written (mandatory check failed, or score below 75) |

Publish a reviewed article after reading its audit file: `GATE_APPROVED=<slug> node tools/new-post.js tools/.review/<slug>/spec.json`. A REJECT cannot be approved this way.

## Step 1 checks (unchanged)
Date is today (US Eastern) and matches the "Written on" note; at least two source links, all opened (404 rejects, a robot block goes to review); figures and quotations must be on the cited pages; duplicate wording, headline and opening against all published articles; high-risk subjects always go to a person (exploited flaw, breach, legal, health, finance, attacker instructions, the Hacks & Breaches category).

## Step 2 checks (new)
- **Source tiers and independence** (`tools/sources.json`): Tier 3 only is rejected; a news article needs one Tier 1 source or two independent Tier 1/2 publishers (outlets of one owner count once); a guide needs an official page; a breach or security story with no primary source goes to a person. The site of the thing the article is about counts as primary.
- **Source dates:** the publication date is read from each cited page; a date that disagrees with the Sources list, a source dated after the article, or news whose newest source is more than 10 days old is flagged.
- **Unreadable sources:** a source the checker could not open must be named in the "Written on" note (warn).
- **Careful wording for breach and security stories:** headline or summary that states a breach as fact without attribution, text that does not separate confirmed from unknown, numbers of affected people with no named source, no incident date (review or warn).
- **Copy check against the cited pages** (quotes removed): 12% shared wording goes to review, 25% is rejected.
- **Evidence ledger** (`spec.evidence`): each excerpt must be found word for word on the page it cites (not found: reject; page not readable: review); figures in a claim must be in its excerpt; a ledger link that is not in the Sources list rejects; breach and cyber alerts need both "confirmed" and "claimed/unknown/disputed" entries; sources that give different values must be described as differing. News types need a ledger, guides may skip it.
- **Usefulness and originality markers:** steps, table, checklist or analysis present; filler phrases; FAQ that only repeats the article; hype words in the headline; article length against its type.
- **Structure and links:** heading ids unique, no skipped levels, opening headings not identical to three or more other articles; 2 to 5 internal links, none broken (broken rejects), no repeated link text, no link to an unrelated topic.
- **Score** (help and thresholds): sources 25, accuracy 25, originality 20, usefulness 15, SEO 10, writing 5. It can hold an article back (below 75 reject, 75 to 89 revise) and can never lift a failed or review check. When pages could not be opened the score cannot reject: a person decides.

## What it cannot do
It cannot prove that a sentence is true or that a writer understood a source. It proves: the links open, numbers, quotes and ledger excerpts are on the pages cited, the wording is not copied, the sources are of a stated quality and independent, risky subjects reach a person. Whether an excerpt really supports the claim written next to it is a human judgement for sensitive stories.

## Other tools
- `node tools/related.js "<topic words>" --cat "<Category>"` suggests older articles worth linking to.
- `node tools/linkscan.js` finds broken internal links and articles that no other article links to (read-only).
- `node tools/update-post.js <slug> --date YYYY-MM-DD --note "what changed" [--patch patch.json]` records an update (Updated date under the headline, note at the top, `dateModified`, sitemap `lastmod`). An editor's tool: updates to breach and security stories need a person.
- `blog/editorial-standards.html` is the public page that explains these rules to readers.

## Tests
`node --test tools/test/gate.test.js tools/test/gate-v2.test.js` (42 tests, no network). `node tools/test/replay.js 12` and `node tools/test/replay2.js 12 <slug>` run the gate on published articles with the real network (replay2 compares the first and the second gate). `node tools/test/why.js <slug> "<words>"` shows what each source page contains.
