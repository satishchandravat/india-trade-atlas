# Improvement tracker · 24 December 2026

Reconstructed from project history and the available development requests. No original tracker or master plan was found. Checks cover consistency and behaviour, not an independent legal review.

## Verified
- [x] 18 register entries matched to CSV, 20 document hashes, 22,376 EU schedule rows, 228 trade areas.
- [x] News fallback, per-agreement timestamps and feed filtering. Manual GitHub run 51414236921 succeeded. Check subsequent scheduled runs for delays.
- [x] UK search in both directions, PDF citations, separate staging rules and split product lines.
- [x] Comparison across all 18 choices, CSV with links, duty examples and trade bars.
- [x] Chrome at 390 and 1280 pixels. Map link, media, post and chapter counts checked. Live visitor totals were not independently audited.

## Next work
- [ ] Audit additional treaty schedules against official tariff lines, amendments and exceptions before extending search. Complete a line-by-line review of UK subcategories.
- [ ] Review current implementation notices and EU sector guidance, including mobility and carbon reporting, against primary sources.
- [ ] Add state and employment data only where methodology and sources support attribution.
- [ ] Scope translated editions and source-based question answering with review for accuracy.

## Local revision · 24 December 2026 · approved for publication

- [x] Phase 1. Normalised whole-word product search, controlled aliases, suggestions, exact-code ordering, pagination, negotiation links, UK classification warnings, synchronised country actions and shareable comparisons.
- [x] Phase 2. Sticky navigation, responsive menu, port artwork, dynamic totals, reordered sections and removal of embedded flags. HTML decreased from 1,849,689 bytes to about 104 KB before compression. This is not a network performance score.
- [x] Phase 3. Partner framing, four filters, profile links, country and bloc distinctions, trade, comparison and indexed schedule actions.
- [x] Phase 4. Annual goods charts for available 2019–2024 observations. All 14 bilateral partners have reconciled 2024 HS chapter and sector charts. Equal one-year windows are shown only with a dated start and both observations. No inferred bloc aggregates or causal estimates.
- [x] Phase 5. Methods, limitations, data dictionary, citation and researcher section using the existing public contact name.
- [x] Phase 6. Offline checks and local Chrome at 390, 820 and 1280 pixels passed. Tested variant queries, both shirt counts, pagination, spelling, Canada and US links, mixed and grouped rates, calculator, all filters, Singapore pin, shared profile, comparison history and clipboard, CSV contents, chart switching, news timestamp, keyboard menu and internal links. No console errors on final run. Automated checks are not a full accessibility audit.
- [ ] Four distinct primary register links returned HTTP 200. The WTO card for rtaid 188 repeatedly redirected in curl. Original reference retained with WTO search guidance. Recheck in a normal session. Media and all secondary links have not been individually audited.
- [ ] Extend annual observations as comparable official data becomes available. Coverage outside bilateral partners, regional membership series, treaty attribution and inflation adjustments require separate work.
- [ ] Publication approved. Recheck live visitor counter, scheduled news and Pages deployment after release.

## Deployment audit · 24 December 2026 IST

Local HEAD and remote main both pointed to d3d6e7fbaa54738f32a1937eac383290fae2a5d4. GitHub Pages uses main at / with .nojekyll. [Managed build and deployment](https://github.com/satishchandravat/india-trade-atlas/actions/runs/51415956176) succeeded. The tracked news workflow only publishes headlines. The outer workspace index.html is not the deployment source.

Public HTML SHA-256 aecb5ecaf29a3f69823c0cc75abb5a425b776a30f6ae993110c96ecff4ea524c matched HEAD both normally and with a fresh query. The 600-second cache did not explain the discrepancy. Public HTML still contains inline CSS and JavaScript. The new atlas.js, atlas.css and history.json are absent there. All three loaded locally under /india-trade-atlas/ with content-based versions. Publish them together with the matching HTML only after approval.

| Test | Local | Public d3d6e7f | Cause and local treatment |
|---|---|---|---|
| tshirt to EU | 3 | 11 | Substrings replaced with canonical HS 6109 search |
| chai to EU | 4 | 54 | Whole-word tea alias for 0902 |
| HS 61091000 | 1 | 0 | Strip HS label only for numeric input, including UK warning logic |
| Singapore | Partner and news updated | UK totals remained | Synchronise map, trade and coverage |
| Comparison refresh | Singapore and ASEAN | EU and UK | Save and restore URL parameters |
| Show More | Hidden at zero and exhaustion | Visible at both | Enforce hidden over button display |
| Single match | entry | entries | Singular label |
| Canada, USA and United States | Direct updates | No links | Link empty state to matching policy item |

Playwright reproduced every public failure. Only the HS prefix failed locally before this audit. All eight passed locally after correction. Full local browser checks at 390, 820 and 1280 pixels and offline validation passed. The publication, source review and research tasks above remain open.

## Journal · 29 December 2026

- [x] Added separate articles and thoughts, partner filtering, country and bloc guides, related writing, shareable reading links, source links and a localhost draft form with preview and JSON download.
- [x] Tested the guide list and sources for all 18 register entries, local draft restoration, safe text rendering and download on desktop and phone. Existing browser and map suites passed.
- [x] Journal release approved. Drafts do not sync between devices or publish from the browser.
