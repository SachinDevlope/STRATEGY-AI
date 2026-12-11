import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WaitlistButton from "@/components/WaitlistButton";
import { DAILY_LIMITS, FEATURES, PRO_PRICE, countPhrase } from "@/lib/plans";
import { currentUserId } from "@/lib/session";
import { isOnWaitlist } from "@/lib/waitlist";

export const metadata: Metadata = {
  title: "Pricing — Strategy-AI",
  description: "Strategy-AI is free to use with daily limits. Pro raises the limits.",
};

// The button depends on who is signed in.
export const dynamic = "force-dynamic";

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

const FAQ = [
  {
    q: "Is the free plan really free?",
    a: "Yes. No card, no trial that runs out. The daily limits reset at midnight India time.",
  },
  {
    q: "When can I buy Pro?",
    a: "Pro isn't on sale yet. Join the waitlist and we'll email you when it is. Joining costs nothing and commits you to nothing.",
  },
  {
    q: "Do prices include GST?",
    a: "Yes. The price shown is the price you pay.",
  },
  {
    q: "Will Strategy-AI get me a job?",
    a: "No tool can promise that. Strategy-AI helps you prepare: a clearer resume, honest feedback and practice. The interview is still yours to win.",
  },
];

export default async function PricingPage() {
  const userId = await currentUserId();
  const joined = userId ? await isOnWaitlist(userId) : false;
  const yearlySaving = PRO_PRICE.monthly * 12 - PRO_PRICE.yearly;

  return (
    <>
      <Navbar />
      <main className="flex-grow pt-[104px]">
        <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-12 md:py-16 flex flex-col gap-12">
          <header className="max-w-2xl flex flex-col gap-3">
            <p className="text-body-sm font-medium text-primary-fixed">Pricing</p>
            <h1 className="font-display text-[36px] md:text-[48px] leading-[1.05] tracking-[-0.03em] text-ink">
              Free to start. Pro when you need more.
            </h1>
            <p className="text-[18px] leading-7 text-on-surface-variant">
              Every tool is on the free plan. Pro raises the daily limits for weeks when
              you&apos;re interviewing a lot.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
            <PlanCard
              name="Free"
              price={rupees(0)}
              period="forever"
              note="No card needed."
              limits={DAILY_LIMITS.free}
              action={
                <Link
                  href={userId ? "/dashboard" : "/signup?callbackUrl=/dashboard"}
                  className="w-full h-12 inline-flex items-center justify-center rounded-lg border border-outline-variant bg-white font-medium text-ink hover:bg-surface-container transition-colors"
                >
                  {userId ? "Go to your dashboard" : "Create a free account"}
                </Link>
              }
            />
            <PlanCard
              highlight
              name="Pro"
              badge="Coming soon"
              price={rupees(PRO_PRICE.monthly)}
              period="per month"
              note={`Or ${rupees(PRO_PRICE.yearly)} a year: 2 months free (save ${rupees(yearlySaving)}). GST included.`}
              limits={DAILY_LIMITS.pro}
              action={
                userId ? (
                  <WaitlistButton joined={joined} />
                ) : (
                  <Link
                    href="/signup?callbackUrl=/pricing"
                    className="w-full h-12 inline-flex items-center justify-center rounded-lg bg-primary text-on-primary font-medium btn-glow hover:bg-primary-fixed transition-colors"
                  >
                    Sign up to join the waitlist
                  </Link>
                )
              }
            />
          </div>

          <section aria-labelledby="faq" className="max-w-3xl flex flex-col gap-4">
            <h2 id="faq" className="font-display text-[24px] text-ink">Questions</h2>
            <dl className="flex flex-col divide-y divide-[#E2ECEB] glass-panel rounded-2xl px-5">
              {FAQ.map((item) => (
                <div key={item.q} className="py-4 flex flex-col gap-1">
                  <dt className="font-medium text-ink">{item.q}</dt>
                  <dd className="text-body-md text-on-surface-variant">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function PlanCard({
  name,
  badge,
  price,
  period,
  note,
  limits,
  action,
  highlight = false,
}: {
  name: string;
  badge?: string;
  price: string;
  period: string;
  note: string;
  limits: (typeof DAILY_LIMITS)["free"];
  action: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <section
      aria-label={`${name} plan`}
      className={`rounded-2xl p-6 md:p-8 flex flex-col gap-6 bg-white border ${
        highlight ? "border-surface-tint shadow-[0_16px_40px_rgba(12,43,46,0.10)]" : "border-[#E2ECEB]"
      }`}
    >
      <div className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 font-display text-[22px] text-ink">
          {name}
          {badge ? (
            <span className="text-[12px] font-body-md font-medium px-2 py-0.5 rounded-full bg-mint text-primary-container">
              {badge}
            </span>
          ) : null}
        </h2>
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[40px] leading-none text-ink tabular-nums">{price}</span>
          <span className="text-body-sm text-on-surface-variant">{period}</span>
        </p>
        <p className="text-body-sm text-on-surface-variant">{note}</p>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-body-sm font-medium text-ink">Every day:</p>
        <ul className="flex flex-col gap-2">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-center gap-2.5 text-body-md text-on-surface-variant">
              <span aria-hidden className="material-symbols-outlined text-[18px] text-surface-tint">check_circle</span>
              {countPhrase(feature, limits[feature])}
            </li>
          ))}
          <li className="flex items-center gap-2.5 text-body-md text-on-surface-variant">
            <span aria-hidden className="material-symbols-outlined text-[18px] text-surface-tint">check_circle</span>
            Voice answers, scorecards and PDF downloads
          </li>
        </ul>
      </div>
      <div className="mt-auto">{action}</div>
    </section>
  );
}
