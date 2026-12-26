# Rapid+ Blog editorial standard (step 2)

These are the rules the scheduled writer follows and the gate checks. Written from the USPS article (24 Dec 2026) and from what that article got wrong.

## What the USPS article did well (keep)
- It separated what USPS confirmed from what the group claimed, in a table, and said what is not known.
- Every number is attributed ("according to TechRadar"), and the "Written on" note says what the article rests on.
- Actions are specific to the incident: change the USPS password, treat USPS texts with suspicion, how to report a fake text with the real address.
- It linked to three genuinely related older articles.

## What it did badly (fix)
1. Headline said "Confirms Cyberattack"; USPS itself said "incident". Headlines must use the source's own word for what was confirmed.
2. Three outlets repeated the same USPS statement and the same security firm. That is one body of evidence, not three. No primary USPS page was cited for the incident.
3. Side claims (a Microsoft flaw, DoorDash and Nestle counts, the group's age) came second hand from one outlet each and were not needed for the reader.
4. One blocked source (BleepingComputer, 403) was not mentioned in the note.
5. No way to update the article: `dateModified` always equalled the first date, although the About page promises updates.
6. The same skeleton as 163 other articles, and a word count chosen to hit a target.

## Article types (pick one, write `type` in the spec)
The structure follows the topic and the search intent. Use only the sections that help the reader. None is mandatory.

| type | when | usual shape |
|---|---|---|
| breaking-news | something happened in the last 48 hours | what happened (with dates), why it matters, what is known and not, what to do if it affects you |
| cyber-alert | a flaw, exploit or campaign | who is affected, is it exploited, fix or workaround, how to check, what is unknown |
| data-breach | a company reports or an attacker claims a breach | **confirmed / claimed / independently verified / unknown** (a table works), incident date and reporting date, who may be affected, what to do |
| scam-report | a scam going around | how it works step by step, how to spot it, what to do if you fell for it, where to report |
| privacy-guide | settings and habits | the goal, the steps for each platform, limits, what it does not protect against |
| browser-security | browser risks or features | what the feature does, how to turn it on, trade-offs, official documentation |
| ai-analysis | AI product or policy news | what was announced, what it can and cannot do, what changes for ordinary users, what is still claim |
| tutorial | do one task | requirements, numbered steps, result, troubleshooting, link to the official page |
| product-comparison | A against B | a table of real differences, who each fits, how we compared, what we did not test |
| software-update | an app or OS update | what changed, who gets it and when, how to install, known issues |
| evergreen-guide | a lasting topic with steady search demand | the question answered up front, background, steps, common mistakes, official sources |

Optional parts, used only when they help: a short summary at the top, a table of contents (the page builds one), "What is confirmed" and "What is not confirmed", "Who is affected", FAQ (only for questions real readers ask whose answers are not already in the article, at most five), related reading.

No fixed word count. The gate only asks that the length fits the type (a breaking-news item can be 500 words, an evergreen guide is rarely under 900).

## Verification rules
1. Every important claim has an original source, opened by the writer on the day. A source that could not be opened is never cited as if it had been read, and the note at the top says which source could not be checked.
2. The **evidence ledger** (`spec.evidence`): for each important claim, `{ claim, url, excerpt, status }`. `excerpt` is copied word for word from the page at `url`; the gate looks for it on that page. `status` is `confirmed`, `claimed`, `disputed` or `unknown`. Optional `topic` and `value` fields record numbers that sources report differently; the text must then say the reports differ.
3. Record the date of each source (the gate reads it from the page) and keep the incident date apart from the reporting date. If the incident date is not known, say so.
4. Sources that repeat one statement, or belong to one owner, are one source. The tier list and the ownership groups are in `tools/sources.json`.
5. Never turn an attacker's claim into a confirmed breach. Headline and summary say "claims" or name who says it. No number of affected people without a reliable source, and say whose number it is.
6. No invented quotes or statistics. A quotation is word for word or it has no quote marks.
7. Sensitive stories (breach, exploited flaw, legal, health, named people) are read by a person before they go live, whatever the score.

## Source tiers (`tools/sources.json`)
- **Tier 1:** the primary source: company or agency statements, government and regulator pages, advisories, vendor documentation, original research.
- **Tier 2:** established news and security outlets (Reuters, AP, BBC, BleepingComputer, The Hacker News, TechRadar, GovInfoSecurity and similar).
- **Tier 3:** anything else: blogs, forums, social media, unknown sites. A lead, never proof of a critical fact. An article whose sources are all Tier 3 is rejected.
- A news article needs one Tier 1 source or two independent Tier 1/2 publishers. A guide needs at least one official page. A breach or security story without a primary source goes to a person.

## Originality
Each article must add something a reader cannot get by reading the sources: an explanation, background, a comparison of reports that differ, a checklist, steps, or a clear view of the consequences. The gate measures what it can: wording shared with the cited pages (12% goes to review, 25% is rejected), wording shared with older articles, repeated sentences, filler phrases, and whether the article contains steps, a table, a checklist or analysis. It cannot judge insight; a person does that for sensitive stories.

## SEO rules (Google Search Central, people-first content)
- Title says what the article is about in plain words, under 62 characters with the site name; description 90 to 160 characters, different from the dek; no false urgency, no hype words.
- One `<h1>` (the page builds it), `<h2>` sections with unique ids, no skipped levels.
- Structured data must match the visible page. Article and Breadcrumb are always present; FAQ markup only when the article really has an FAQ. (Google now shows FAQ rich results only for a few kinds of sites, so the FAQ is for readers, not for the search result.)
- `dateModified` and an "Updated" line appear only when the article really changed, written by `tools/update-post.js`. The sitemap `lastmod` follows.
- Two to five internal links to genuinely related articles (`tools/related.js` suggests them), no repeated anchor text, no link to unrelated content, no Rapid+ promotion where it does not help the reader. `tools/linkscan.js` finds broken links and articles nobody links to.
- Image alt text describes the picture; the card alt is produced by the thumbnail tool.
- Nothing promises rankings or indexing.

## Brand position
Rapid+ Blog is a technology and security publication that happens to be written by the team behind a browser. The articles must be useful to readers who never install Rapid+. The browser is mentioned only when a real feature solves the reader's problem, and never in a breach article just to sell it.

## The gate (what happens to an article)
Hard rule: a good score never overrides a failed or doubtful check.

| result | exit | meaning |
|---|---|---|
| PASS | 0 | every check passed and the score is 90 or more |
| REVISE | 4 | no failed check but the score is 75 to 89: improve what the `warn` lines say and run again (twice at most) |
| REVIEW | 3 | a person must approve: sensitive subject, or something the checker could not verify |
| REJECT | 1 | a mandatory check failed, or the score is below 75 |

Score: sources 25, accuracy 25, originality 20, usefulness 15, SEO 10, writing 5. All deterministic. Mandatory failures include: dead or fabricated sources, a quote or figure not on the cited pages, an evidence excerpt that is not on the page it cites, only Tier 3 sources, copied text, a near duplicate of an older article, a broken internal link, a wrong date.
