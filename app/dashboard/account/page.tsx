import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import DeleteAccount from "@/components/DeleteAccount";
import UsageMeter from "@/components/UsageMeter";
import { signInMethods } from "@/lib/account";
import { emailConfigured } from "@/lib/email";
import { CONTACT_EMAIL } from "@/lib/legal";
import { getUsageToday } from "@/lib/quota";
import { RETENTION } from "@/lib/retention";
import { currentUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account — Strategy-AI",
};

// Per-user data; never cache.
export const dynamic = "force-dynamic";

const CARD = "glass-panel rounded-2xl p-5 md:p-6 flex flex-col gap-4";
const CARD_TITLE = "font-display text-[20px] leading-tight text-ink";

export default async function AccountPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?callbackUrl=/dashboard/account");

  const [session, usage, methods] = await Promise.all([
    auth(),
    getUsageToday(userId),
    signInMethods(userId),
  ]);
  const email = session?.user?.email ?? "";

  const ways = [
    methods.password && "Email and password",
    methods.google && "Google",
    emailConfigured() && "Email sign-in link",
  ].filter(Boolean) as string[];

  return (
    <main className="flex-grow pt-[104px]">
      <div className="px-margin-mobile md:px-margin-desktop max-w-3xl mx-auto py-12 md:py-16 flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <p className="text-body-sm text-on-surface-variant">Account</p>
          <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink">
            Your account
          </h1>
        </header>

        <section aria-labelledby="profile" className={CARD}>
          <h2 id="profile" className={CARD_TITLE}>Profile</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-x-6 gap-y-3 text-body-md">
            <dt className="text-on-surface-variant">Name</dt>
            <dd className="text-ink break-words">{session?.user?.name || "Not set"}</dd>
            <dt className="text-on-surface-variant">Email</dt>
            <dd className="text-ink break-all">{email}</dd>
            <dt className="text-on-surface-variant">Sign in with</dt>
            <dd className="text-ink">{ways.join(", ")}</dd>
          </dl>
        </section>

        <section aria-labelledby="plan" className={CARD}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="plan" className={CARD_TITLE}>
              Plan: {usage.plan === "pro" ? "Pro" : "Free"}
            </h2>
            {usage.plan === "free" ? (
              <Link
                href="/pricing"
                className="h-10 inline-flex items-center px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors"
              >
                Compare plans
              </Link>
            ) : null}
          </div>
          <p className="text-body-sm text-on-surface-variant">Used today</p>
          <UsageMeter plan={usage.plan} used={usage.used} limits={usage.limits} />
        </section>

        <section aria-labelledby="your-data" className={CARD}>
          <h2 id="your-data" className={CARD_TITLE}>Your data</h2>
          <p className="text-body-md text-on-surface-variant">
            Download a copy of everything we store about you, as a JSON file.
          </p>
          <a
            href="/api/account/export"
            className="self-start h-11 inline-flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">download</span>
            Download my data
          </a>
          <ul className="list-disc pl-5 flex flex-col gap-1.5 text-body-sm text-on-surface-variant">
            <li>Uploaded resume PDFs are deleted {RETENTION.uploadedPdfDays} days after upload. The analysis report stays.</li>
            <li>Unfinished resume answers are deleted after {RETENTION.draftDays} days without changes.</li>
            <li>Everything else stays until you delete your account.</li>
          </ul>
          <p className="text-body-sm text-on-surface-variant">
            Details in the{" "}
            <Link href="/privacy#retention" className="font-medium text-primary-fixed hover:underline">
              Privacy Policy
            </Link>
            . Questions: <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-fixed hover:underline">{CONTACT_EMAIL}</a>
          </p>
        </section>

        <section aria-labelledby="danger" className="rounded-2xl border border-error/30 bg-white p-5 md:p-6 flex flex-col gap-4">
          <h2 id="danger" className={CARD_TITLE}>Delete account</h2>
          <p className="text-body-md text-on-surface-variant">
            Deletes your account and all your data right away. It can&apos;t be undone.
          </p>
          <DeleteAccount email={email} />
        </section>
      </div>
    </main>
  );
}
