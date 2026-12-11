import Link from "next/link";
import { FEATURES, FEATURE_NAMES, type Feature, type Plan } from "@/lib/plans";

export type UsageMeterProps = {
  plan: Plan;
  used: Record<Feature, number>;
  limits: Record<Feature, number>;
};

/** Today's use of each tool against the plan's daily limit. */
export default function UsageMeter({ plan, used, limits }: UsageMeterProps) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {FEATURES.map((feature) => {
          const count = Math.min(used[feature], limits[feature]);
          const full = used[feature] >= limits[feature];
          const label = FEATURE_NAMES[feature].many;
          return (
            <li key={feature} className="flex flex-col gap-1.5 min-w-0">
              <span className="flex items-baseline justify-between gap-3 text-body-sm">
                <span className="text-ink first-letter:uppercase">{label}</span>
                <span className={`tabular-nums ${full ? "text-error font-medium" : "text-on-surface-variant"}`}>
                  {used[feature]} of {limits[feature]}
                </span>
              </span>
              <span
                role="meter"
                aria-label={`${label} used today`}
                aria-valuemin={0}
                aria-valuemax={limits[feature]}
                aria-valuenow={count}
                className="block h-2 rounded-full bg-surface-container overflow-hidden"
              >
                <span
                  className={`block h-full rounded-full ${full ? "bg-error" : "bg-surface-tint"}`}
                  style={{ width: `${(count / limits[feature]) * 100}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
      <p className="text-[13px] text-on-surface-variant">
        Limits reset at midnight India time.{" "}
        {plan === "free" ? (
          <Link href="/pricing" className="font-medium text-primary-fixed hover:underline">
            Need more? See Pro
          </Link>
        ) : null}
      </p>
    </div>
  );
}
