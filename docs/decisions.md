# Decisions

One entry per lasting decision: what we chose, why, and what we gave up. Newest first.

## 2026-12-11: Free plan raised to 2 resumes and 3 analyses a day

- **Chosen:** free limits of 2 resumes, 3 resume analyses, 2 mock interviews and
  5 STAR stories a day (was 1, 1, 2, 5).
- **Why:** the resume loop is analyse, fix, analyse again. With 1 analysis a day
  the second check had to wait until tomorrow, and one typo used up the day's
  resume. The global AI budget still caps total cost.
- **Gave up:** a little more AI spend per free user.

## 2026-12-11: Free plan with daily limits; Pro on a waitlist

- **Chosen:** free plan with daily limits (1 resume, 1 analysis, 2 mock interviews,
  5 STAR stories). Pro at ₹199/month or ₹1,990/year, GST included, shown on /pricing with a
  waitlist. No payment provider yet. Pro is set by hand in the database for now.
- **Why:** AI calls cost money per use; unlimited free use has no ceiling. A waitlist tests
  demand before building billing.
- **Gave up:** revenue for now. Payments (Razorpay, RBI e-mandate rules) come once the
  waitlist shows demand.

## 2026-12-11: Every AI call goes through one gateway

- **Chosen:** `lib/ai-gateway.ts` records each call (user, tool, model, tokens, estimated
  cost), enforces a global daily budget and a per-tool kill switch, and locks one run per
  user and tool against double clicks.
- **Why:** cost visibility per user, a hard ceiling on a bad day, and a way to switch a tool
  off in 30 seconds without a redeploy.
- **Gave up:** one extra database read and write per AI call.

## 2026-12-11: Email sign-in links instead of a password-reset flow

- **Chosen:** Auth.js email provider over Gmail SMTP (app password). One link signs in and,
  for a forgotten password, is the way back in.
- **Why:** no reset-token code of our own to get wrong; no domain needed.
- **Gave up:** Gmail's sending cap (about 500 a day). Move to a provider with a verified
  domain (for example Resend) when sign-ups outgrow it.

## 2026-12-11: Retention times in code, cleanup on a schedule

- **Chosen:** uploaded PDFs deleted after 90 days (report kept), untouched drafts after
  180 days, AI usage records after 180 days, orphaned uploads after a day. A daily Vercel
  Schedule runs `lib/retention.ts`; account deletion removes everything at once.
- **Why:** DPDP Act: keep personal data only as long as needed, and let users erase it.

## 2026-12-11: Process rules from the Gymmedari bootstrap

- **Chosen:** CI with one required check (`ci-ok`), Dependabot with a 7-day cooldown,
  actions pinned to commit SHAs, git hooks (Conventional Commits, secret scan, no pushes
  to `main`), `CLAUDE.md`.
- **Gave up:** a little speed on each change.
