import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import InterviewSetupForm, { type SavedJobOption } from "@/components/InterviewSetupForm";
import { listJobDescriptions } from "@/lib/analysis-store";
import { LEVEL_LABELS, TYPE_LABELS } from "@/lib/mock-interview";
import { listInterviews } from "@/lib/mock-interview-store";
import DailyLimitNote from "@/components/DailyLimitNote";
import { currentUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "AI mock interview — Strategy-AI",
};

// Per-user data; never cache.
export const dynamic = "force-dynamic";

export default async function InterviewSetupPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const [jobDescriptions, recent] = await Promise.all([
    listJobDescriptions(userId),
    listInterviews(userId, 8),
  ]);

  const options: SavedJobOption[] = jobDescriptions.map((jd) => ({
    id: jd._id.toHexString(),
    title: jd.title,
    ...(jd.company ? { company: jd.company } : {}),
    preview: preview(jd.text),
  }));

  return (
    <>
      <main className="flex-grow pt-[104px]">
        <section className="px-margin-mobile md:px-margin-desktop max-w-3xl mx-auto py-12 md:py-16 flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink">
              AI mock interview
            </h1>
            <p className="text-body-md text-on-surface-variant">
              One question at a time, pitched at your level. Answer by typing or out loud.
              The interviewer follows up when an answer is vague, then gives you an honest
              scorecard.
            </p>
            <DailyLimitNote userId={userId} feature="interview" />
          </div>

          <InterviewSetupForm savedJobDescriptions={options} />

          {recent.length > 0 && (
            <section aria-labelledby="recent-interviews" className="flex flex-col gap-4">
              <h2 id="recent-interviews" className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
                Recent interviews
              </h2>
              <ul className="flex flex-col gap-2">
                {recent.map((item) => {
                  const score = item.scorecard?.overallScore;
                  return (
                    <li key={item._id.toHexString()}>
                      <Link
                        href={`/dashboard/interview/${item._id.toHexString()}`}
                        className="glass-panel flex items-center justify-between gap-4 rounded-xl p-4 hover:border-mint-line hover:bg-surface-container-low transition-colors"
                      >
                        <span className="flex flex-col gap-1 min-w-0">
                          <span className="text-body-md font-medium text-ink truncate">
                            {item.setup.role}
                            {item.setup.company ? ` · ${item.setup.company}` : ""}
                          </span>
                          <span className="text-body-sm text-on-surface-variant truncate">
                            {TYPE_LABELS[item.setup.type] ?? item.setup.type} ·{" "}
                            {(LEVEL_LABELS[item.setup.level] ?? item.setup.level).split(" (")[0]} ·{" "}
                            {item.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </span>
                        {item.status === "completed" && typeof score === "number" ? (
                          <span className="shrink-0 px-2.5 py-1 rounded-full bg-mint border border-mint-line text-body-sm font-semibold text-primary-container tabular-nums">
                            {Math.round(score)}/100
                          </span>
                        ) : (
                          <span className="shrink-0 h-9 px-3 rounded-lg bg-primary text-on-primary text-body-sm font-medium flex items-center gap-1.5">
                            <span aria-hidden className="material-symbols-outlined text-[18px]">
                              play_arrow
                            </span>
                            Continue
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </section>
      </main>
    </>
  );
}

// First readable line of a JD, with markdown symbols stripped.
function preview(text: string): string {
  return text
    .replace(/[#*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}
