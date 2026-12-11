# Strategy-AI: rules for AI-assisted work

Strategy-AI is a Next.js 15 (App Router) app for job seekers: resume builder, resume
analyser, live AI mock interviews and a STAR story builder. Auth.js v5 (JWT sessions),
MongoDB, Groq for AI, Vercel Blob for uploaded PDFs, Vitest for tests. Deployed on Vercel.

## Before you change anything

- Read the files you're changing and the ones that call them. Match the existing style.
- Keep changes small and on topic. No drive-by refactors.
- Never print, log or commit secrets. `.env.local` stays local; `.env.local.example` lists the names.

## Every change

- A bug fix ships with a test that fails without the fix (`tests/`).
- Run `npm run check` (typecheck, lint, tests) before committing. Run `npm run build` too,
  unless the dev server is running on port 3000: both use `.next`.
- Security review before each commit: auth checks, user-scoped queries, input limits,
  nothing secret in client code or logs.

## Commits and branches

- Conventional Commits: `feat: ...`, `fix(scope): ...`, `docs: ...`, `chore(deps): ...`.
- No `Co-Authored-By` trailers and no "Generated with" footers. The commit-msg hook rejects them.
- Never push to `main`. Push a branch and open a pull request; the pre-push hook blocks `main`.
- CI must be green (`ci-ok`) before merging.

## Code rules that matter here

- **Every query on user data filters by `userId`.** A guessed id must read as "not found".
- **Every AI call goes through `runAiTask()` in `lib/ai-gateway.ts`.** It records usage,
  enforces the global daily budget, the kill switch, the duplicate-click lock and the plan's
  daily limits (`lib/plans.ts`). Don't call Groq directly.
- Errors shown to users are `UserError`s with plain, specific text. Anything else is logged
  and replaced with a generic message (`userMessage()` in `lib/errors.ts`).
- Retention times live in `lib/retention.ts`; the privacy policy reads them. Change both together.
- Legal facts (contact email, minimum age) live in `lib/legal.ts`. Bump `LEGAL_UPDATED` when
  the wording of the privacy policy or terms changes.
- Marketing and UI copy never promises outcomes ("get hired", "guaranteed interviews").
- Prices are shown in rupees with GST included.
- Accessibility: labels on every input, errors linked with `aria-describedby`, 44px touch targets,
  visible focus, `role="status"` for async results.

## Map

- `app/` routes; `app/dashboard/*` needs sign-in (middleware + `currentUserId()` on the page).
- `lib/*-store.ts` database access per feature; `lib/mongodb.ts` connection and per-user indexes.
- `lib/ai.ts` Groq calls; `lib/ai-gateway.ts` the checks around them.
- `app/api/jobs/retention` daily cleanup, run by Vercel Schedules (`vercel.json`).
- `docs/decisions.md` why things are the way they are. Add an entry for each lasting decision.
