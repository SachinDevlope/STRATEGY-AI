import Link from "next/link";
import { FEATURE_NAMES, type Feature } from "@/lib/plans";
import { getUsageToday } from "@/lib/quota";

/** One line on a tool page: how many uses are left today. */
export default async function DailyLimitNote({ userId, feature }: { userId: string; feature: Feature }) {
  const { plan, used, limits } = await getUsageToday(userId).catch(() => ({
    plan: null,
    used: null,
    limits: null,
  }));
  if (!plan || !used || !limits) return null;

  const left = Math.max(0, limits[feature] - used[feature]);
  const name = FEATURE_NAMES[feature];
  const planLabel = plan === "pro" ? "Pro plan" : "Free plan";

  return (
    <p
      className={`text-body-sm rounded-lg px-4 py-3 flex flex-wrap items-center gap-x-2 gap-y-1 border ${
        left ? "bg-white border-outline-variant text-on-surface-variant" : "bg-error/10 border-error/30 text-error"
      }`}
    >
      <span aria-hidden className="material-symbols-outlined text-[18px]">
        {left ? "bolt" : "block"}
      </span>
      <span>
        {planLabel}: {left} of {limits[feature]} {limits[feature] === 1 ? name.one : name.many} left
        today. Resets at midnight India time.
      </span>
      {plan === "free" ? (
        <Link href="/pricing" className="font-medium text-primary-fixed hover:underline">
          See Pro
        </Link>
      ) : null}
    </p>
  );
}
