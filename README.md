# Why Connected

**Read a hack. See how it happened. Break it yourself.**

[Open the live site](https://why-connected.vercel.app) or [start with the Binance map](https://why-connected.vercel.app/story/binance-2026).

Why Connected turns security and crypto incidents into interactive learning maps. Explore the steps behind an incident and try defenses to see how they change the outcome in the model.

## How to play

1. **Replay the attack.** Choose a story and open its map. Use Next and Back to follow the steps. Select a station for its role and definition, or select a line to examine the connection. Solid lines have source quotes. Dashed lines show AI guesses. A quote alone does not establish causation.
2. **Break the chain.** Switch on a defense. Watch the affected stations turn grey and read the list of stopped steps. These effects are inferred.
3. **Learn a concept.** Answer the station quiz correctly to fill its ring. [Passport](https://why-connected.vercel.app/passport) lists learned concepts and their stories. Progress stays in this browser’s local storage.

Use Tab to reach controls, Enter or Space to select and Escape to close details. On a phone, stations stack and details open in a bottom sheet. Motion follows the system’s reduced-motion preference.

## Stack

Next.js App Router, React, JavaScript, CSS Modules and SVG. React Flow powers the maps. Doto, Geist and Space Mono load through next/font. Data lives in MongoDB Atlas with the official driver and Zod validation. Vitest runs the tests. Vercel hosts the app and runs daily news ingestion from Hacker News via Algolia and CISA KEV.

## Local development

Use Node.js 22. Run `npm ci`, then copy `.env.example` to `.env.local` if needed. Set `MONGODB_URI` to the Atlas connection string including the database name. Allow the development IP in Atlas. Keep secrets and pasted source files outside Git.

- `npm run dev` starts [the local app](http://localhost:3000).
- `npm test` runs the checks. Use `npm run build` and `npm start` for the production build.
- `npm run seed` updates drafts from [local source files](seed/sources/README.md). Missing files are skipped.
- `/api/health` checks MongoDB connectivity. `/api/news` returns the latest 15 headlines.

For Vercel, configure Atlas network access and set `MONGODB_URI` and `CRON_SECRET` in Production. The daily job calls `/api/cron/ingest` with bearer authorization at 02:00 UTC. Deploy with `npx vercel deploy --prod`.

## Design credits

React Bits inspired the GradientASCII headline and ParticleRays Passport header. Both use original Canvas 2D drawing code and respect reduced motion. Magic UI’s Dock inspired the CSS replay and defense bar.
