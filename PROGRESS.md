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

Phase 3 has not started.

### Phase 2 amendment

- Added Binance (29 October 2026) as the fourth seed and changed Ronin to the requested postmortem. The earlier Atlas counts describe the previous seed. No database writes in this amendment.
- All 14 tests passed and npm run build passed. Missing files keep all four drafts' edges at ai.
- Replaced the unavailable Ronin postmortem link with The Block (July 6, 2022). Confirmed an exact quote match. Updated tests and build passed. No database changes.
