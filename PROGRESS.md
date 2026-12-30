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

Local checks passed. Production deployment pending.

- Added story list, story detail and concept lookup routes. MongoDB field projections and public schemas exclude sourceText. Hidden stories are excluded.
- Home displays four drafts newest first by publication date. Selecting a story loads a plain four-column preview. Mobile stacks the list and preview.
- npm test passed 21 tests including private field and value checks on success and error responses. npm run build passed.
- Local production checks passed for all four story details, their concepts, list order, health, 400 and 404 responses. Chrome at 375px showed all previews without horizontal overflow. Empty and failure states passed with simulated responses.
- Vercel CLI initially rejected the deployment with TEAM_ACCESS_REQUIRED for Git author sajan-pb. TODO — Confirm production after Git account access is resolved.
- Ronin has no local source file. No seed changes or Phase 4 work.
