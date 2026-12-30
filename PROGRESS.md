# Why Connected

## Phase 1 — Done

Production build and deployment passed. Local and live /api/health both returned {"db":"ok"}.
Live site https://why-connected.vercel.app

## Phase 2 — Data and seed

Status — Done. No UI changes.

- Zod schemas, evidence normalization, indexes and seed implemented.
- Two Atlas seed runs each reported 3 stories and 12 concepts. All stories were drafts and all 9 edges were ai.
- npm test passed all 12 tests. npm run build passed.
- TODO — Optional article text and URLs are absent. See seed/sources/README.md for exact inputs. Source matching was tested with excerpts in Vitest. No pasted article has been imported into Atlas.
- Reruns retain existing sources and reviewed stories. Only a human can verify a story.


### Phase 2 amendment

- Added Binance (29 October 2026) as the fourth seed and changed Ronin to the requested postmortem. The earlier Atlas counts describe the previous seed. No database writes in this amendment.
- All 14 tests passed and npm run build passed. Missing files keep all four drafts' edges at ai.
- Replaced the unavailable Ronin postmortem link with The Block (July 6, 2022). Confirmed an exact quote match. Updated tests and build passed. No database changes.

## Phase 3 — Read API and Home

Done. Production access restored.

- Added story list, story detail and concept lookup routes. MongoDB field projections and public schemas exclude sourceText. Hidden stories are excluded.
- Home displays four drafts newest first by publication date. Selecting a story loads a plain four-column preview. Mobile stacks the list and preview.
- npm test passed 21 tests including private field and value checks on success and error responses. npm run build passed.
- Local production checks passed for all four story details, their concepts, list order, health, 400 and 404 responses. Chrome at 375px showed all previews without horizontal overflow. Empty and failure states passed with simulated responses.
- Resolved — Vercel access restored. Confirmed the live story API serves all four drafts.
- Ronin has no local source file.

## Phase 4 — Map and panel

Status — Implemented and checked. No play features or seed edits.

- Home links to fixed React Flow maps. Stations and links open details in a panel or phone dialog. Colors use the project variables.
- Production build passed. All 29 tests passed, including station separation and link paths outside station boxes for 12 nodes across one to four columns.
- Chrome checked all four Home links, Tab navigation, Enter, Space, Escape and all 28 station and link details on desktop. At 375px all four maps stacked without horizontal overflow. Station and line clicks opened the sheet.
- Each draft supports a short overview with four stations and three links. Binance, Bybit and WBTC each have one source quote. TODO — Ronin has no source-backed links. All three links remain AI guesses. None of the current seed concepts lists alternatives.

## Seed enrichment before Phase 5

Completed the four maps using only the supplied local files. Ronin now has its source. No Phase 5 or UI work.

- Binance has eight stations. Bybit, WBTC and Ronin each have seven. Attack nodes precede the two defenses. Ronin shows the two approval paths converging at the loss.
- 18 source passages matched exactly. All eight preventive links are AI interpretations, including counterfactual uses of reported responses.
- Missing or blank files skip writes. Each supplied file sets the URL from its first line. Draft updates check status at write time. Verified and hidden stories are protected.
- 32 tests and production build passed. Two Atlas seed runs left exactly one draft per slug. Verified all linked concepts, source URLs and stored quotes against local inputs.
- Stories remain drafts pending review. The older unreferenced concepts were retained.

## Phase 5 — Play

Implemented and checked. All four drafts reseeded. No Phase 6 work.

- The two incoming Ronin loss links are AI guesses. Bybit uses the complete sentence connecting approval and transfer. The Ronin loss requires all parents. Other stations default to any.
- Chain tests were written before implementation. All 43 tests and the production build passed. Both Ronin defenses interrupt the loss. Removing delegation leaves control of four validators active.
- Chrome verified Next and Back, both defense summaries, a wrong answer followed by a correct one, solid stations after reload, Passport links and a second quiz at 375px.
- Progress covers 29 concept questions and stays in the current browser. Replay and defense choices reset on reload. Defense effects remain inferred.

## Phase 6 — Real news and quiz revision

Implemented and tested. No Phase 7 features.

- Replaced all 29 questions with short situations, three choices and one-line explanations. Updated only the matching concept questions in Atlas. Existing browser progress is retained.
- Home loads the newest 15 links separately from story maps. HN uses Algolia title searches with a minimum of 20 points. KEV links target the original CISA catalog by CVE. Dates represent HN submission or KEV addition.
- Daily GET /api/cron/ingest at 02:00 UTC uses CRON_SECRET. Fixed HTTPS feeds use connection-time address checks, no redirects, size limits and timeouts. Article pages are never fetched by the app.
- The newest 40 distinct URLs per source are considered per run. Exact URL deduplication excludes fragments. Filtering is keyword based and can miss relevant posts or include false positives.
- Production build and 62 tests passed, including duplicate runs, independent failures, unauthorized requests and question constraints.

## UI redesign — Phase 7 skipped

- Replaced PROJECT.md section 7 and refreshed README. Applied the light palette and Doto, Geist and Space Mono through next/font. Design variables live in app/globals.css.
- Updated Home, news, story maps, replay, defense switches, details, questions, Passport and feedback states. Station and Line have separate components and CSS modules. The guide can be dismissed on each visit.
- Checked all four maps at 375px and desktop. Chrome showed no page overflow. Sampled rendered text contrast was at least 5.15:1. All 15 Binance map controls had visible keyboard focus. Reduced-motion mode suppressed animations.
- All 62 tests and the production build passed. No changes to data, scoring, chain rules, saved progress or APIs. No dependencies added.

## Story map, dock and header effects — Done

- All four maps follow attack order horizontally on desktop and vertically on phones. Defenses attach to the steps they block. Ronin branches and rejoins at Funds stolen.
- The fixed story layout reserves space for replay and defense controls. Escape closes open details even when keyboard focus moves outside the map.
- Added the Home ASCII headline and Passport rays using Canvas 2D with 864 particles. Both pause off screen and hide for reduced motion. Rays are hidden on phones. README credits React Bits and Magic UI.
- All 59 tests and the production build passed. Replaced the old column tests with checks for path direction, clearance, branches and a 12-station chain. Checked all four maps at 375px and 1280px in Chrome with WebGL disabled.
- No new dependencies or changes to incident data, evidence, quizzes or chain rules.
