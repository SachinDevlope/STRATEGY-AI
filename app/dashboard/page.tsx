import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { countAnalyses, listAnalyses } from "@/lib/analysis-store";
import { countInterviews, listInterviews } from "@/lib/mock-interview-store";
import { countResumes, listResumes } from "@/lib/resume-store";
import { currentUserId } from "@/lib/session";
import { countStarStories, listStarStories } from "@/lib/star-store";
import { ArrowLink, IconTile } from "@/components/landing/ui";
import UsageMeter from "@/components/UsageMeter";
import { getUsageToday } from "@/lib/quota";

export const metadata: Metadata = {
  title: "Dashboard — Strategy-AI",
};

// Per-user data; never cache.
export const dynamic = "force-dynamic";

const TOOLS = [
  {
    icon: "description",
    title: "Build a resume",
    body: "Answer 8 questions, get a one-page ATS PDF.",
    href: "/dashboard/resume/new",
  },
  {
    icon: "target",
    title: "Analyze against a JD",
    body: "Match score, skill gaps and a prep plan.",
    href: "/dashboard/resume/analyze",
  },
  {
    icon: "mic",
    title: "Start a mock interview",
    body: "Answer by voice or text, get a scorecard.",
    href: "/dashboard/interview",
  },
  {
    icon: "auto_awesome",
    title: "Build a STAR story",
    body: "Turn rough notes into a structured answer.",
    href: "/dashboard/star",
  },
];

type Row = {
  key: string;
  href: string;
  title: string;
  meta: string;
  badge?: { value: string; label: string };
  download?: string;
};

type Section = {
  title: string;
  icon: string;
  total: number;
  rows: Row[];
  empty: string;
  cta: { label: string; href: string };
};

export default async function DashboardPage() {
  // Middleware only checks the JWT; this also catches a revoked password session.
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  const session = await auth();
  const firstName = session?.user?.name?.trim().split(" ")[0];

  const [resumes, analyses, interviews, stories, resumeCount, analysisCount, interviewCount, storyCount, usage] =
    await Promise.all([
      listResumes(userId, 5),
      listAnalyses(userId, 5),
      listInterviews(userId, 20),
      listStarStories(userId, 5),
      countResumes(userId),
      countAnalyses(userId),
      countInterviews(userId),
      countStarStories(userId),
      getUsageToday(userId),
    ]);

  // Stats come only from the user's own records; nothing is estimated.
  const scored = interviews.filter((i) => i.status === "completed" && i.scorecard);
  const avgScore = scored.length
    ? Math.round(scored.reduce((sum, i) => sum + (i.scorecard?.overallScore ?? 0), 0) / scored.length)
    : null;
  const latestScore = scored[0]?.scorecard?.overallScore;
  const latestAnalysis = analyses[0];
  const inProgress = interviews.find((i) => i.status !== "completed");
  const tailored = resumes.filter((r) => r.tailoring).length;

  const stats = [
    {
      label: "Resumes",
      value: String(resumeCount),
      note: resumeCount ? `${tailored} of the latest ${resumes.length} tailored` : "None yet",
    },
    {
      label: "Mock interviews",
      value: String(interviewCount),
      note: interviews[0] ? `Last on ${date(interviews[0].createdAt)}` : "None yet",
    },
    {
      label: "Average interview score",
      value: avgScore === null ? "—" : String(avgScore),
      unit: avgScore === null ? undefined : "/100",
      note:
        latestScore === undefined
          ? "Finish an interview to get a score"
          : `Latest: ${Math.round(latestScore)}/100`,
    },
    {
      label: "Latest JD match",
      value: latestAnalysis ? `${Math.round(latestAnalysis.data.matchScore)}%` : "—",
      note: latestAnalysis ? latestAnalysis.jobTitle : "Analyze your resume against a job",
    },
  ];

  const next = nextStep({
    resumes: resumeCount,
    analyses: analysisCount,
    interviews: interviewCount,
    stories: storyCount,
    inProgressHref: inProgress ? `/dashboard/interview/${inProgress._id.toHexString()}` : null,
  });

  const sections: Section[] = [
    {
      title: "Resumes",
      icon: "description",
      total: resumeCount,
      empty: "Your resumes will show up here.",
      cta: { label: "Build a resume", href: "/dashboard/resume/new" },
      rows: resumes.map((r) => ({
        key: r._id.toHexString(),
        href: `/api/resume/${r._id.toHexString()}/pdf`,
        download: `/api/resume/${r._id.toHexString()}/pdf?download=1`,
        title: r.data.headline || r.data.contact.fullName,
        meta: `${r.tailoring ? "Tailored" : "General"} · ${date(r.createdAt)}`,
      })),
    },
    {
      title: "Resume analyses",
      icon: "target",
      total: analysisCount,
      empty: "Match your resume to a job description to see gaps and a prep plan.",
      cta: { label: "Analyze a resume", href: "/dashboard/resume/analyze" },
      rows: analyses.map((a) => ({
        key: a._id.toHexString(),
        href: `/dashboard/resume/analyze/${a._id.toHexString()}`,
        title: a.jobTitle,
        meta: date(a.createdAt),
        badge: { value: `${Math.round(a.data.matchScore)}%`, label: "match" },
      })),
    },
    {
      title: "Mock interviews",
      icon: "mic",
      total: interviewCount,
      empty: "Practise out loud and get a scorecard on every answer.",
      cta: { label: "Start an interview", href: "/dashboard/interview" },
      rows: interviews.slice(0, 5).map((i) => ({
        key: i._id.toHexString(),
        href: `/dashboard/interview/${i._id.toHexString()}`,
        title: i.setup.company ? `${i.setup.role} · ${i.setup.company}` : i.setup.role,
        meta: `${i.status === "completed" ? "Completed" : "In progress"} · ${date(i.createdAt)}`,
        ...(i.status === "completed" && i.scorecard
          ? { badge: { value: `${Math.round(i.scorecard.overallScore)}`, label: "/100" } }
          : {}),
      })),
    },
    {
      title: "STAR stories",
      icon: "auto_awesome",
      total: storyCount,
      empty: "Turn an experience into a ready answer for behavioural rounds.",
      cta: { label: "Build a story", href: "/dashboard/star" },
      rows: stories.map((s) => ({
        key: s._id.toHexString(),
        href: `/dashboard/star/${s._id.toHexString()}`,
        title: s.data.title,
        meta: date(s.createdAt),
        badge: { value: `${s.data.score}`, label: "/10" },
      })),
    },
  ];

  return (
    <main className="flex-grow pt-[104px]">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pt-6 md:pt-10 pb-20 flex flex-col gap-8">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="text-body-sm text-on-surface-variant">Dashboard</p>
            <h1 className="mt-1 font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink">
              {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
            </h1>
            <p className="mt-2 text-body-md text-on-surface-variant">
              Signed in as <span className="break-all">{session?.user?.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ArrowLink href="/dashboard/resume/new" variant="secondary" icon="description">
              Build a resume
            </ArrowLink>
            <ArrowLink href="/dashboard/interview">New interview</ArrowLink>
          </div>
        </header>

        {/* Stats */}
        <section aria-label="Your progress" className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="glass-panel rounded-xl p-4 md:p-5 min-w-0">
              <p className="text-body-sm text-on-surface-variant">{s.label}</p>
              <p className="mt-1 font-display text-[30px] md:text-[34px] leading-none text-ink tabular-nums">
                {s.value}
                {s.unit && <span className="text-[15px] text-on-surface-variant"> {s.unit}</span>}
              </p>
              <p className="mt-2 text-[13px] text-primary-fixed truncate" title={s.note}>
                {s.note}
              </p>
            </div>
          ))}
        </section>

        {/* Next step + tools */}
        <div className="grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-4">
          <section
            aria-labelledby="next-step"
            className="bg-primary-container stripe-band rounded-2xl p-6 md:p-8 text-white flex flex-col justify-between gap-6"
          >
            <div>
              <p className="text-body-sm text-teal-glow">Suggested next step</p>
              <h2 id="next-step" className="mt-2 font-display text-[26px] leading-tight text-white">
                {next.title}
              </h2>
              <p className="mt-2 text-body-md text-[#D7F3EF]">{next.body}</p>
            </div>
            <ArrowLink href={next.href} variant="light" className="self-start">
              {next.cta}
            </ArrowLink>
          </section>

          <section aria-labelledby="tools-heading" className="glass-panel rounded-2xl p-5 md:p-6">
            <h2 id="tools-heading" className="font-display text-[20px] text-ink">
              Tools
            </h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TOOLS.map((tool) => (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="glass-panel-glow group flex items-start gap-3.5 rounded-xl border border-[#E2ECEB] p-4"
                >
                  <IconTile icon={tool.icon} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 font-medium text-ink">
                      {tool.title}
                      <span
                        aria-hidden
                        className="material-symbols-outlined text-[18px] text-surface-tint transition-transform group-hover:translate-x-0.5"
                      >
                        arrow_forward
                      </span>
                    </span>
                    <span className="block text-body-sm text-on-surface-variant">{tool.body}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Daily limits */}
        <section aria-labelledby="usage-heading" className="glass-panel rounded-2xl p-5 md:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="usage-heading" className="font-display text-[20px] text-ink">
              Today on the {usage.plan === "pro" ? "Pro" : "free"} plan
            </h2>
            <Link href="/dashboard/account" className="text-body-sm font-medium text-primary-fixed hover:underline">
              Account &amp; plan
            </Link>
          </div>
          <UsageMeter plan={usage.plan} used={usage.used} limits={usage.limits} />
        </section>

        {/* Recent activity */}
        <section aria-labelledby="recent-heading" className="flex flex-col gap-4">
          <h2 id="recent-heading" className="font-display text-[24px] text-ink">
            Recent activity
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((section) => (
              <RecentCard key={section.title} section={section} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function RecentCard({ section }: { section: Section }) {
  const headingId = `recent-${section.title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section className="glass-panel rounded-2xl p-5 flex flex-col gap-3 min-w-0" aria-labelledby={headingId}>
      <div className="flex items-center justify-between gap-3">
        <h3 id={headingId} className="flex items-center gap-2.5 font-display text-[18px] text-ink">
          <span aria-hidden className="w-8 h-8 shrink-0 rounded-lg bg-mint flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px] text-primary-fixed">{section.icon}</span>
          </span>
          {section.title}
          {section.total > 0 && (
            <span className="text-body-sm font-body-md text-on-surface-variant">({section.total})</span>
          )}
        </h3>
        <Link
          href={section.cta.href}
          className="shrink-0 inline-flex items-center gap-1 h-9 px-3 rounded-lg text-body-sm font-medium text-primary-fixed hover:bg-mint transition-colors"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px]">add</span>
          New
        </Link>
      </div>

      {section.rows.length ? (
        <ul className="flex flex-col divide-y divide-[#E2ECEB]">
          {section.rows.map((row) => (
            <li key={row.key} className="flex items-center gap-2 min-w-0 py-1">
              <Link
                href={row.href}
                {...(row.download ? { target: "_blank", rel: "noreferrer" } : {})}
                className="flex-1 min-w-0 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 -mx-2 hover:bg-surface-container transition-colors"
              >
                <span className="flex flex-col min-w-0">
                  <span className="text-body-sm font-medium text-ink truncate">
                    {row.title}
                    {row.download && <span className="sr-only"> (opens PDF in a new tab)</span>}
                  </span>
                  <span className="text-[13px] text-on-surface-variant truncate">{row.meta}</span>
                </span>
                {row.badge && (
                  <span className="shrink-0 text-right">
                    <span className="font-display text-[18px] text-ink tabular-nums">{row.badge.value}</span>
                    <span className="text-[12px] text-on-surface-variant"> {row.badge.label}</span>
                  </span>
                )}
              </Link>
              {row.download && (
                <a
                  href={row.download}
                  aria-label={`Download ${row.title} as PDF`}
                  className="shrink-0 w-11 h-11 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-mint hover:text-primary-container transition-colors"
                >
                  <span aria-hidden className="material-symbols-outlined text-[20px]">download</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-xl bg-background border border-dashed border-outline-variant p-5 flex flex-col items-start gap-3">
          <p className="text-body-sm text-on-surface-variant">{section.empty}</p>
          <Link
            href={section.cta.href}
            className="inline-flex items-center gap-1 text-body-sm font-medium text-primary-fixed hover:underline"
          >
            {section.cta.label} →
          </Link>
        </div>
      )}
    </section>
  );
}

/** Picks the most useful next action from what the user has done so far. */
function nextStep(done: {
  resumes: number;
  analyses: number;
  interviews: number;
  stories: number;
  inProgressHref: string | null;
}) {
  if (done.inProgressHref)
    return {
      title: "Finish your mock interview",
      body: "You have an interview in progress. Pick up where you left off and get your scorecard.",
      cta: "Continue interview",
      href: done.inProgressHref,
    };
  if (!done.resumes)
    return {
      title: "Start with your resume",
      body: "Answer 8 short questions and get a one-page, ATS-friendly PDF.",
      cta: "Build a resume",
      href: "/dashboard/resume/new",
    };
  if (!done.analyses)
    return {
      title: "Check it against a real job",
      body: "Paste a job description to see your match score, skill gaps and likely questions.",
      cta: "Analyze my resume",
      href: "/dashboard/resume/analyze",
    };
  if (!done.interviews)
    return {
      title: "Practise out loud",
      body: "Run a mock interview for your target role and get honest feedback on each answer.",
      cta: "Start an interview",
      href: "/dashboard/interview",
    };
  if (!done.stories)
    return {
      title: "Prepare your stories",
      body: "Turn your best experiences into STAR answers for behavioural rounds.",
      cta: "Build a STAR story",
      href: "/dashboard/star",
    };
  return {
    title: "Keep your edge sharp",
    body: "Another mock interview is the fastest way to raise your score.",
    cta: "New interview",
    href: "/dashboard/interview",
  };
}

function date(value: Date) {
  return value.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
