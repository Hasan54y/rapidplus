# Editorial gate (step 1 of the blog upgrade)

`tools/gate.js` runs inside `tools/new-post.js` before anything is written. No AI calls, no paid service.

| Result | Exit code | What happens |
|---|---|---|
| PASS | 0 | the article is built as before |
| REVIEW | 3 | nothing is published; a copy is saved in `tools/.review/<slug>/` and the evidence in `tools/.audit/<slug>.json` |
| REJECT | 1 | nothing is written |

Publish a reviewed article after reading its audit file: `GATE_APPROVED=<slug> node tools/new-post.js tools/.review/<slug>/spec.json`

## Checks
- Publication date is today (US Eastern) and matches the "Written on" note; no unexplained future dates.
- At least two source links; every link is opened. A missing page (404/410) rejects. A site that refuses robots (403/406/429), a failed request or a page with no readable text sends the article to review.
- Figures (money, percentages, big counts) must appear as whole numbers in the cited pages; quotations must appear in them (reworded quotes go to review, invented ones are rejected).
- Duplicate check against all published articles: shared wording (5-word runs), headline similarity, identical opening.
- High-risk subjects always go to a person: critical or exploited vulnerability, breach or ransomware, legal dispute or criminal allegation, health claims, financial advice, attacker instructions, and the Hacks & Breaches category.
- SEO facts the page builder does not check (identical description and dek, no internal link).

The score (0-100) is a help for the owner. It never overrides a REJECT or REVIEW.

## What it cannot do
It cannot prove that a sentence is true. It proves that links open, that numbers and quotes are in the pages cited, and that the article is not a copy. Conflicting sources and "does this page really support this claim" need the fact-check stage (step 3, not built yet).

## Tests
`node --test tools/test/gate.test.js` (20 tests, no network). `node tools/test/replay.js 12` runs the gate on the 12 newest published articles with the real network (not a unit test). `node tools/test/why.js <slug> "<words>"` shows what each source page contains.

## Not yet deployed
The cloud routine "Rapid+ Blog: 4 posts a day" still runs the old `new-post.js` on the live repo. To deploy: copy `tools/gate.js`, the changed `tools/new-post.js` and `.gitignore` into the live repo, then change the routine prompt so that exit code 3 is not committed (push the review copy to a branch instead) and exit code 1 means "pick another topic".

## Rollback
Restore `tools/new-post.js` from git (`git checkout -- tools/new-post.js`) and delete `tools/gate.js`, `tools/test/`, `tools/GATE.md`. Nothing else depends on them.
