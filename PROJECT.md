# Why Connected (working name)

## 1. Product
Real security and crypto incidents become learning maps. A user sees what happened, how, why, and how to stop it, then breaks the attack chain.
Pitch: "Read a hack. See how it happened. Break it yourself."
Users: crypto/trading community beginners. Judged on use case and UI/UX.
Not in scope: login, chat page, general "any topic" graphs, trading advice.

## 2. Stack
- Next.js (App Router), React, JavaScript, plain CSS with variables (CSS Modules)
- @xyflow/react for the map
- MongoDB Atlas free tier, official `mongodb` driver
- Gemini API (free tier), server side only; model id from GEMINI_MODEL (start with gemini-3.5-flash-lite)
- zod for validation, vitest for logic tests
- Hosting: Vercel; one cron run per day

Env: MONGODB_URI, GEMINI_API_KEY, GEMINI_MODEL, ADMIN_SECRET, CRON_SECRET

## 3. Screens
1. `/` Home: story list on the left (verified first, then AI drafts), preview of the selected story's map on the right. No hero banner.
2. `/story/[slug]` Map: 4 columns What | How | Why | Stop. Right panel shows the clicked node or line.
3. `/passport` Learned concepts and the stories each appears in.
4. `/admin` Review drafts (needs ADMIN_SECRET).
Phone (<760px): columns stack vertically, panel becomes a bottom sheet.

## 4. Data
concepts: { slug, name, aliases[], definition, whyItExists, realUse, alternatives[] (only real ones), question: { text, options[], answer, explain } }
stories: { slug, title, summary (own words), sourceUrl, sourceName, sourceText (server only, never sent to client), publishedAt, status: draft|verified|hidden, nodes[], edges[] }
node: { id, conceptSlug, column: what|how|why|stop, needs: any|all (default any), label, role (its role in this story) }
edge: { id, from, to, type: causes|uses|requires|blocks, why, evidence: { kind: source|ai, quote } }
news: { url (unique), title, sourceName, publishedAt, kind: hn|kev, storySlug? }

Rules:
- evidence.kind = source only if quote is an exact substring of sourceText (checked in code, whitespace-normalised). Otherwise force `ai`.
- An exact quote does not prove the link. Only a human marks a story verified.
- UI labels: "Source quote" and "AI guess". Never "Proven".

## 5. API
GET /api/stories
GET /api/stories/[slug]
GET /api/concepts?slugs=a,b
GET /api/cron/ingest   (Authorization: Bearer CRON_SECRET)
POST /api/admin/draft  { url or newsUrl, sourceText }
PATCH /api/admin/stories/[slug]  { edit fields, status }
Validate every input and every AI response with zod.

## 6. Play mode
- Replay: step through attack nodes in stored nodes array order, excluding stop nodes, with Next and Back.
- Break the chain: toggle a defense node. Its `blocks` edge disables the target. An unblocked root stays on. For incoming attack links, needs=any (default) keeps a step on while any parent is on. A needs=all step turns off when any parent is off. Ronin Funds stolen needs all inputs. Show inferred effects as “In this model” with stopped steps named in text. Put this in a pure function with tests.
- Prove it: answer the concept question correctly and the node turns solid (hollow before). Stored in localStorage.
- Passport: solid concepts and their stories.

## 7. Design

Use a minimal, light interface with monochrome surfaces and meaningful colour. Keep design variables together in app/globals.css.

| Token | Value |
| --- | --- |
| --paper | #F5F5F3 |
| --panel | #FFFFFF |
| --ink | #111111 |
| --muted | #5F5F5F |
| --rule | #D9D9D5 |
| --attack | #C62828 |
| --safe | #1F7A4D |
| --ai | #8A8A8A |

- Red identifies attack paths and the main action. Green identifies defenses and learned concepts. Pair colour with a shape or text. Use 1px rules and 4px corners. No gradients, glass, glow or card shadows.
- Load fonts through next/font. Doto is reserved for the logo, page titles and step numbers. Use Geist for reading and Space Mono for quotes and tags.
- Home opens with “Read a hack. See how it happened. Break it yourself.” and one “Break the Binance hack” action. Include the header, story list, connected map preview and news list.
- The map has a dismissible three-step How to play guide, replay bar, defense switches, side panel and quiz. Keep Station and Line in separate components. Also style Passport and loading, empty and error states.
- Use hollow ring stations until learned, solid green when learned and grey with “Stopped” when blocked. Draw solid lines for source quotes and dashed lines for AI guesses.
- Use 280ms hover transitions and draw a dotted ring on station hover. Slide panels in over 400ms. Draw map lines over 900ms. Grey out stopped steps in sequence, 350ms per step. Respect prefers-reduced-motion.
- Check 375px and desktop, visible keyboard focus and AA text contrast.

## 8. Security
- Cron and admin routes reject missing or wrong secrets.
- Source text goes to Gemini inside clear delimiters, told to treat it as data. Output must pass schema.
- If URL fetching is added: http/https only, block private and local IPs (also after redirects and DNS resolve), size and time limits.
- Show headline, link and own summary. Never republish article text.

## 9. Phases
### Phase 1: Skeleton and live deploy
Next.js app, design tokens, font, empty routes, db helper, /api/health, .env.example, README.
Done: build passes; health returns db ok; live on Vercel.

### Phase 2: Data and seed
zod schemas, indexes, seed script, evidence check function with tests.
Seed 4 stories: Binance 2026, Bybit 2025 theft, Ronin bridge 2022, address poisoning 2024 (WBTC case). User pastes source text and links into /seed/sources; without them, every edge is `ai` and status is draft.
Done: seed is re-runnable without duplicates; tests pass.

### Phase 3: Read API and Home
Story and concept APIs, home list with map preview, loading, empty and error states.
Done: sourceText never appears in any response; works on phone.

### Phase 4: Map and panel
React Flow with fixed column layout (no force layout, no dragging needed), custom station node and line, side panel: node shows role, definition, why, real use, alternatives; line shows why, type, label and quote.
Done: no overlap with up to 12 nodes; keyboard works.

### Phase 5: Play
Replay, break the chain, questions, passport.
Done: chain logic tests pass; progress survives reload.

### Phase 6: Real news
Ingest Hacker News (Algolia search API, security and crypto keywords, minimum points) and CISA KEV JSON. Dedupe by URL. vercel.json daily cron. "Latest" list on home with original links.
Done: running twice adds no duplicates; one failing source does not stop the other.

### Phase 7: AI drafts and review
Admin pastes source text, Gemini returns a draft map, match concepts by slug/alias before creating new ones, evidence check, admin edits and publishes. Handle 429 with a clear message. Public paste-a-link is NOT built.
Done: bad AI output is rejected cleanly; drafts show "AI draft, not checked".

### Phase 8: Harden and ship
Security checks from section 8, accessibility, phone layout, favicon, share image, README, 60-second demo script.
Done: fresh visitor reaches a map in one click and finishes break-the-chain without help.
