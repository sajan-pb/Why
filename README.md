# Why Connected

Phase 1 provides a Next.js App Router skeleton, Overpass, the station signage palette and a MongoDB readiness check. The pages contain headings only. The public admin placeholder exposes no data or actions.

## Local setup

1. Use Node.js 22 and run `npm ci`.
2. In MongoDB Atlas, create a free cluster and a database user with read/write access to `why_connected`. Add your development IP to the network access list.
3. Choose Connect → Drivers → Node.js. Copy the URI, URL-encode any special characters in the credentials and put `/why_connected` before the query string.
4. If needed, run `cp -n .env.example .env.local`. Set `MONGODB_URI` in `.env.local`. Keep secrets out of source control and client code. The remaining variables are unused in Phase 1.
5. Run `npm run dev` or run `npm run build` followed by `npm start` for production checks. Restart after changing the environment.

## Checks

Open http://localhost:3000 and check `/`, `/story/test`, `/passport` and `/admin`. Each should return HTTP 200 with its page heading. The story slug is a route test only.

Run `curl -i http://localhost:3000/api/health`. A successful MongoDB ping returns HTTP 200 and `{"db":"ok"}`. HTTP 503 and `{"db":"unavailable"}` indicate missing configuration or a failed connection. Check the URI, credentials and Atlas network access.

## Vercel

1. Run `npx vercel login` and `npx vercel link`. Select the intended team and create or link the project at the repository root.
2. In project settings add `MONGODB_URI` for Production. Configure Atlas network access for the deployment's outbound addresses.
3. Run `npx vercel deploy --prod`. Repeat the page and health checks using the returned production origin. Redeploy after changing Vercel environment variables.
