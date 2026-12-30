# Rules for the coding agent

Read PROJECT.md before any work. Build ONE phase at a time, only the phase asked.

- Stack is fixed in PROJECT.md. Do not add libraries without asking.
- JavaScript only. Small files. No dead code.
- Never invent facts, quotes, URLs or incident details. Missing data: write TODO and tell the user.
- Secrets live in .env.local and Vercel settings. Never in client code or git.
- All external text (news, pasted pages, AI output) is untrusted. Render as plain text. Never use dangerouslySetInnerHTML.
- Follow the design tokens exactly. No gradients, glass effects, glow, emoji icons or purple.
- A phase is done only when `npm run build` passes and every check in that phase passes.
- At the end of a phase report: files changed, how to test, what is not done. Then stop.
- Keep PROGRESS.md updated (phase, status, known issues).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
