import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import ResumeAnalyzer, { type JobDescriptionOption } from "@/components/ResumeAnalyzer";
import { listAnalyses, listJobDescriptions } from "@/lib/analysis-store";
import DailyLimitNote from "@/components/DailyLimitNote";
import { currentUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Analyse your resume — Strategy-AI",
};

// Per-user data; never cache.
export const dynamic = "force-dynamic";

export default async function AnalyzeResumePage() {
  const userId = await currentUserId();
  // Middleware guards this too, but we need the id for the upload path.
  if (!userId) redirect("/login");

  const [jobDescriptions, recent] = await Promise.all([
    listJobDescriptions(userId),
    listAnalyses(userId, 5),
  ]);

  const options: JobDescriptionOption[] = jobDescriptions.map((jd) => ({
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
              Analyse your resume
            </h1>
            <p className="text-body-md text-on-surface-variant">
              Upload the resume you send out (or describe yourself), add the job you want,
              and get a match score, your skill gaps, likely interview questions and a plan
              to close the gaps.
            </p>
            <DailyLimitNote userId={userId} feature="analysis" />
          </div>

          <ResumeAnalyzer userId={userId} savedJobDescriptions={options} />

          {recent.length > 0 && (
            <section aria-labelledby="recent-analyses" className="flex flex-col gap-4">
              <h2 id="recent-analyses" className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
                Recent analyses
              </h2>
              <ul className="flex flex-col gap-2">
                {recent.map((item) => (
                  <li key={item._id.toHexString()}>
                    <Link
                      href={`/dashboard/resume/analyze/${item._id.toHexString()}`}
                      className="glass-panel flex items-center justify-between gap-4 rounded-xl p-4 hover:border-mint-line hover:bg-surface-container-low transition-colors"
                    >
                      <span className="flex flex-col gap-1 min-w-0">
                        <span className="text-body-md font-medium text-ink truncate">
                          {item.jobTitle}
                        </span>
                        <span className="text-body-sm text-on-surface-variant truncate">
                          {item.fileName ?? "Pasted description"} ·{" "}
                          {item.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </span>
                      <span className="shrink-0 px-2.5 py-1 rounded-full bg-mint border border-mint-line text-body-sm font-semibold text-primary-container tabular-nums">
                        {Math.round(item.data.matchScore)}% match
                      </span>
                    </Link>
                  </li>
                ))}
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
