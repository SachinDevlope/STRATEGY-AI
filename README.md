# Strategy-AI

An AI career toolkit for job seekers, built on Next.js 15 (App Router).
Live at https://strategy-ai-lac.vercel.app.

- **Resume builder:** a step-by-step wizard turns your answers into a one-page,
  ATS-friendly A4 PDF. Tailor it to a job description and get a keyword match
  report.
- **Resume analyzer:** upload a PDF resume (or paste text) with a job
  description. You get a match score, skill gaps, likely interview questions,
  a day-wise prep plan and concrete resume fixes.
- **Mock interview:** an AI interviewer asks role- and level-specific
  questions one at a time, follows up on vague answers, and ends with a
  scorecard. Answer by voice or text.
- **STAR story builder:** turns rough notes into a Situation / Task / Action /
  Result answer with a spoken script, score and missing details.
- **Dashboard:** today's usage, recent resumes (with PDF download), analyses,
  interviews and stories in one place.
- **Plans:** free with daily limits; Pro (₹199/month, GST included) is on a
  waitlist at `/pricing`.
- **Account:** download all your data or delete your account at
  `/dashboard/account`. Privacy Policy at `/privacy`, Terms at `/terms`.
- **Sign-in:** Google, email and password, or a one-time email link (Auth.js v5).

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 15, React 19, TypeScript, Tailwind CSS 3 |
| Auth | Auth.js (NextAuth v5), JWT sessions, MongoDB adapter, Nodemailer over Gmail SMTP |
| Database | MongoDB Atlas (`mongodb` driver) |
| AI | Groq (`groq-sdk`): chat models with JSON-schema output validated by Zod, Whisper for speech |
| File storage | Vercel Blob (private) for uploaded resumes |
| PDF | `@react-pdf/renderer` to generate, `unpdf` to read text |
| Scheduled jobs | Vercel Schedules |
| Tests | Vitest |
| Hosting and CI | Vercel, GitHub Actions |

## Setup

```bash
npm install              # also turns on the git hooks
cp .env.local.example .env.local
npx auth secret          # writes AUTH_SECRET into .env.local
npm run dev              # http://localhost:3000
```

Optional, for a new database: `npm run db:indexes` creates the per-user
`{ userId, createdAt }` indexes up front. The app also creates them on first
use, so this only saves the first requests from scanning.

### Environment variables

| Name | Required | What it is |
| --- | --- | --- |
| `AUTH_SECRET` | yes | Signs session JWTs. Generate with `npx auth secret`. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | yes | Google OAuth client (see below). |
| `MONGODB_URI` | yes | Atlas connection string; the database name goes at the end of the path. |
| `GROQ_API_KEY` | yes | All AI generation and transcription. Get one at console.groq.com. |
| `GROQ_MODEL` | no | Override the model (default `openai/gpt-oss-120b`). |
| `BLOB_READ_WRITE_TOKEN` | yes | Vercel Blob store token for resume uploads (`vercel env pull`). |
| `AUTH_URL` | no | Production already pins this to `https://strategy-ai-lac.vercel.app` (see `auth.config.ts`). Set it only for a custom domain. |
| `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD` | no | Gmail address and Google app password for email sign-in links (see below). Without them the option is hidden. |
| `EMAIL_FROM` | no | From line for those emails (default `Strategy-AI <EMAIL_SERVER_USER>`). |
| `AI_DAILY_CALL_LIMIT`, `AI_DAILY_TOKEN_LIMIT` | no | Global AI budget per day (defaults 5,000 calls, 3,000,000 tokens). |
| `AI_DISABLED` | no | Comma-separated tools to switch off (`resume,analysis,interview,star,transcribe` or `all`). |

Set the same variables in Vercel → Project → Settings → Environment Variables,
then redeploy: running deployments don't pick up changes.

### Google OAuth

1. Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web application).
2. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://strategy-ai-lac.vercel.app/api/auth/callback/google`
3. Copy the client ID and secret into `.env.local`.
4. On the OAuth consent screen, add `/privacy` and `/terms` as the privacy
   policy and terms links.

Google sign-in only works on registered hosts, so it does not work on Vercel
preview URLs. Password and email-link sign-in do.

### Email sign-in (Gmail)

1. Turn on 2-Step Verification for the Gmail account.
2. Create an app password at https://myaccount.google.com/apppasswords.
3. Set `EMAIL_SERVER_USER` (the Gmail address) and `EMAIL_SERVER_PASSWORD`
   (the 16-letter app password, no spaces). Never use the account password.

Gmail sends about 500 emails a day. Move to a provider with a verified domain
(for example Resend) when sign-ups outgrow that.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (Next.js + TypeScript rules) |
| `npm run typecheck` | TypeScript, no output |
| `npm test` | Unit tests (Vitest) |
| `npm run check` | Typecheck, lint and tests: run before every commit |
| `npm run db:indexes` | Create the per-user indexes up front |
| `npm run ai:switch -- status\|off <tool>\|on <tool>` | AI kill switch, effective within 30 seconds, no redeploy |

`npm run build` and `npm run dev` share the `.next` folder: don't build while the
dev server is running.

## Making changes

`main` only changes through pull requests.

1. Branch: `git switch -c feat/short-name` (or `fix/`, `docs/`, `chore/`).
2. Commit with a Conventional Commits title: `feat: ...`, `fix(scope): ...`.
3. Push the branch and open a pull request. Give it a Conventional Commits title too.
4. Merge when `ci-ok` is green, then delete the branch.

The git hooks in `.githooks` (turned on by `npm install`):

- **commit-msg:** checks the Conventional Commits title; rejects `Co-Authored-By` lines.
- **pre-commit:** blocks `.env` files and anything that looks like a key or
  connection string; runs the typecheck when code changed.
- **pre-push:** blocks pushes to `main`.

GitHub Actions:

- **CI** (`.github/workflows/ci.yml`): typecheck, lint, tests, build,
  `npm audit` and a gitleaks secret scan. `ci-ok` is the single check to
  require in branch protection.
- **PR title** (`.github/workflows/pr-title.yml`): Conventional Commits check
  on the pull request title.
- **Dependabot** (`.github/dependabot.yml`): weekly npm and Actions updates,
  7 days after each release. Minor and patch updates come as one grouped PR.
  Major versions need a planned upgrade: close those PRs, or comment
  `@dependabot ignore this major version`.

`CLAUDE.md` holds the working rules for AI-assisted changes.
`docs/decisions.md` records why things are the way they are; add an entry for
each lasting decision.

## How it works

### Sign-in
- `middleware.ts` protects `/dashboard/*` by checking the JWT. It uses only
  `auth.config.ts`, because it runs on the Edge and can't use MongoDB.
- `auth.ts` adds the MongoDB adapter, the email/password provider and, when
  Gmail is configured, the email-link provider (`lib/email.ts`). Links expire
  after 15 minutes; after sending, users land on `/login/check-email`.
- Users live in `auth_users`. The Auth.js collections are prefixed with `auth_`
  so they don't clash with an older `users` collection in the same database.

### Resume analyzer
1. The browser asks `/api/resume/upload` for a short-lived Blob token, which
   only allows writing to `resume-uploads/<userId>/`.
2. The browser uploads the PDF straight to Blob, so large files never pass
   through a function.
3. The server action `analyzeUploadAction`:
   - checks ownership, size and type
   - extracts the text with `unpdf`
   - asks Groq for a report (`lib/interview-report.ts`); if parts are missing,
     it asks once more to fix them
   - saves the report in `resume_analyses`
4. Results are shown at `/dashboard/resume/analyze/[id]`. The original PDF is
   served through `/api/resume/analysis/[id]/file` after a session check,
   until the retention job deletes it after 90 days.

Pasted text follows the same path without the upload. Job descriptions are
saved in `job_descriptions` so you can reuse them.

### Resume builder
- The wizard autosaves to `resume_drafts`.
- `generateResumeAction` asks Groq for a schema-checked resume and stores it in
  `resumes`. With a job description, it also returns matched and missing
  keywords.
- `/api/resume/[id]/pdf` renders the A4 PDF when it's requested.

### Mock interview
- `/dashboard/interview` sets up role, level, type and question count
  (optionally a saved job description).
- `answerInterviewAction` saves each answer together with the next
  interviewer message. The code enforces the question count and at most one
  follow-up per question.
- `finishInterviewAction` builds the scorecard. Everything is stored in
  `mock_interviews`.
- Voice uses the browser's speech recognition where it exists (Chrome, Edge).
  Other browsers record short phrases and send them to
  `/api/interview/transcribe` (Groq Whisper). Audio is never stored.

### STAR builder
- `buildStarStoryAction` structures the notes with Groq and saves the result
  in `star_stories`. Stories can be copied, rebuilt with more detail, or
  deleted.

### Plans, limits and AI costs
- `lib/plans.ts` holds the plans, prices and daily limits:

  | Per day | Free | Pro |
  | --- | --- | --- |
  | Resumes | 1 | 10 |
  | Resume analyses | 1 | 20 |
  | Mock interviews | 2 | 20 |
  | STAR stories | 5 | 50 |

  Days start at midnight India time. Only successful runs count; interview
  answers and scorecards don't count, starting an interview does.
- Every AI call runs inside `runAiTask()` (`lib/ai-gateway.ts`), which checks the
  kill switch, the global daily budget and the user's limit, takes a lock so a
  double click can't run the same tool twice, and records the call in `ai_usage`
  (kept 180 days) and `ai_daily_totals`. Costs are estimated from the price
  table in that file; keep it in line with Groq's prices.
- Pro isn't on sale. `/pricing` collects a waitlist in `pro_waitlist`. To give
  someone Pro by hand: `db.auth_users.updateOne({ email }, { $set: { plan: "pro" } })`.

### Accounts and data retention
- `/dashboard/account` shows plan and usage, downloads all data as JSON
  (`/api/account/export`) and deletes the account with everything in it
  (`lib/account.ts`), then sends the user to `/goodbye`.
- `lib/retention.ts` sets how long each kind of data is kept; the privacy policy
  reads the same values:

  | Data | Kept |
  | --- | --- |
  | Uploaded resume PDFs | 90 days (the report stays) |
  | Uploads that never became an analysis | 24 hours |
  | Untouched resume-builder drafts | 180 days |
  | AI usage records | 180 days |
  | Daily usage counters | 30 days |
  | Everything else | until the account is deleted |

- A daily Vercel Schedule (`retention-cleanup` in `vercel.json`, 02:30 India
  time) calls `/api/jobs/retention`. Run it by hand with
  `vercel schedules invoke retention-cleanup`; a second run within 6 hours
  does nothing.

### Legal pages
- `/privacy` and `/terms` read their facts (contact email, minimum age, last
  updated date) from `lib/legal.ts`. Bump `LEGAL_UPDATED` whenever the wording
  changes. The text has not had a lawyer's review yet.

## Security

- Every database query and Blob path is scoped to the signed-in user's id.
  Another user's id returns 404.
- Uploaded files are private Blobs and are only served after a session check.
- Signing in with Google or an email link to an account that has an
  unverified password removes that password and ends any open password
  sessions. This stops someone from registering your email first and keeping
  access.
- Login, signup, email links, data export and AI generation are rate-limited
  (`lib/rate-limit.ts`, `rate_limits` collection with a TTL index). Sign-in
  links are limited to 3 per address per 15 minutes.
- Users only see error messages written for them (`lib/errors.ts`); internal
  errors are logged on the server.
- Security headers on every response (`next.config.mjs`): HSTS, nosniff,
  no framing, a strict referrer policy and a permissions policy that only
  allows the microphone.
- Secrets never go in the repo: the pre-commit hook and CI's gitleaks scan
  both check for them.

## Project structure

```
app/                       routes, layouts, server actions
  api/auth/                Auth.js handlers
  api/account/export/      download all user data as JSON
  api/interview/transcribe voice phrases to text (Groq Whisper)
  api/jobs/retention/      daily cleanup (Vercel Schedule)
  api/resume/              upload token, resume PDF, uploaded-file download
  dashboard/               protected pages, incl. account/ (shared navbar/footer in layout.tsx)
  login/, signup/          auth pages, server actions, login/check-email
  pricing/                 plans and the Pro waitlist
  privacy/, terms/         legal pages
  goodbye/                 shown after an account is deleted
components/                landing sections and UI (wizard, analyzer, usage meter, dialogs)
lib/
  ai.ts                    Groq client + schema-validated generation
  ai-gateway.ts            usage records, budget, kill switch, locks, limits
  plans.ts, quota.ts       plans, prices, daily limits and counters
  email.ts                 Gmail SMTP and the sign-in email
  account.ts               data export and account deletion
  retention.ts             retention times and the cleanup job
  legal.ts                 facts used by the legal pages
  interview-report.ts      analysis prompt, repair round, plan cleanup
  mock-interview*.ts       interview rules, prompts, store
  star*.ts                 STAR schema, prompt, store
  analysis.ts              analysis schema and upload limits
  resume.ts                wizard questions and resume schema
  *-store.ts, waitlist.ts  MongoDB access per collection
  users.ts, session.ts     accounts and current-user helpers
  blob.ts                  private Blob helpers
  rate-limit.ts            MongoDB fixed-window rate limiter
  pdf/                     resume PDF template + text extraction
scripts/                   db indexes, AI kill switch, git hook installer
tests/                     Vitest unit tests
docs/decisions.md          decision log
.github/                   CI, PR title check, Dependabot, templates
.githooks/                 commit-msg, pre-commit, pre-push
```
