import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAnalysis, getJobDescription } from "@/lib/analysis-store";
import type { Analysis, Severity } from "@/lib/analysis";
import { currentUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Resume analysis — Strategy-AI",
};

export const dynamic = "force-dynamic";

// Circumference of the r=54 score ring.
const RING_LENGTH = 339.292;

const SECONDARY_BUTTON =
  "h-11 inline-flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const { id } = await params;
  // Scoped to userId, so another user's id just 404s.
  const stored = await getAnalysis(userId, id);
  if (!stored) notFound();

  // Company name is stored on the job description.
  const job = await getJobDescription(userId, stored.jobDescriptionId.toHexString());

  const report = stored.data;
  const score = Math.round(Math.max(0, Math.min(100, report.matchScore)));
  const analysedOn = stored.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <main className="flex-grow pt-[104px] pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full flex flex-col gap-6">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pt-8 pb-2">
        <div className="min-w-0 max-w-full flex flex-col gap-2">
          <Link
            href="/dashboard"
            className="self-start inline-flex items-center gap-1 text-body-sm font-medium text-primary-fixed hover:underline underline-offset-4"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">arrow_back</span>
            Dashboard
          </Link>
          <p className="text-body-sm font-medium text-primary-fixed flex items-center gap-1.5">
            <span aria-hidden className="material-symbols-outlined text-[18px]">check_circle</span>
            Analysis complete
          </p>
          <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink break-words">
            {report.title || stored.jobTitle}
          </h1>
          <p className="text-body-md text-on-surface-variant break-words">
            {job?.company ? `${job.company} · ` : ""}Analysed on {analysedOn}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Pasted text has no file to open. */}
          {stored.resumePathname && (
            <a
              href={`/api/resume/analysis/${id}/file`}
              target="_blank"
              rel="noreferrer"
              className={SECONDARY_BUTTON}
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">description</span>
              Open resume
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          <Link href="/dashboard/resume/analyze" className={SECONDARY_BUTTON}>
            <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">add</span>
            Analyse another
          </Link>
          <Link
            href="/dashboard/interview"
            className="h-11 inline-flex items-center gap-2 px-4 rounded-lg bg-primary text-on-primary text-body-sm font-medium btn-glow hover:bg-primary-fixed transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">mic</span>
            Practise this interview
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Match score */}
        <section
          aria-labelledby="score-title"
          className="lg:col-span-4 glass-panel rounded-xl p-6 flex flex-col"
        >
          <CardTitle id="score-title" icon="target" title="Match score" />
          <div className="flex-grow flex flex-col items-center justify-center gap-5 pt-6">
            <ScoreRing score={score} />
            <p className="text-center text-body-md text-on-surface-variant">{report.verdict}</p>
          </div>
        </section>

        {/* Keyword gap */}
        <section
          aria-labelledby="skills-title"
          className="lg:col-span-8 glass-panel rounded-xl p-6 flex flex-col gap-6"
        >
          <CardTitle id="skills-title" icon="fact_check" title="Skills against the job" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 flex-grow">
            <div className="flex flex-col gap-3">
              <h3 className="text-body-md font-medium text-ink flex items-center gap-2">
                <span aria-hidden className="material-symbols-outlined text-[20px] text-surface-tint">
                  check_circle
                </span>
                Skills you can show
                <span className="text-body-sm font-normal text-on-surface-variant">
                  ({report.matchedSkills.length})
                </span>
              </h3>
              {report.matchedSkills.length ? (
                <ul className="flex flex-col gap-2">
                  {report.matchedSkills.map((item, i) => (
                    <li
                      key={`${i}-${item.skill}`}
                      className="px-3.5 py-3 bg-mint border border-mint-line rounded-lg flex flex-col gap-0.5"
                    >
                      <span className="text-body-sm font-medium text-ink">{item.skill}</span>
                      <span className="text-body-sm text-on-surface-variant">{item.evidence}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyNote>Nothing in the resume maps cleanly onto this job description yet.</EmptyNote>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="text-body-md font-medium text-ink flex items-center gap-2">
                <span aria-hidden className="material-symbols-outlined text-[20px] text-accent">
                  error
                </span>
                Gaps to close
                <span className="text-body-sm font-normal text-on-surface-variant">
                  ({report.skillGap.length})
                </span>
              </h3>
              {report.skillGap.length ? (
                <ul className="flex flex-col gap-2">
                  {report.skillGap.map((gap, i) => (
                    <li key={`${i}-${gap.skill}`}>
                      <GapRow severity={gap.severity} skill={gap.skill} why={gap.why} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyNote>No gaps found against this job description.</EmptyNote>
              )}
            </div>
          </div>
        </section>

        {/* Interview prep */}
        <section
          aria-labelledby="prep-title"
          className="lg:col-span-12 glass-panel rounded-xl p-6 flex flex-col gap-6"
        >
          <CardTitle
            id="prep-title"
            icon="forum"
            title="Questions you’re likely to be asked"
            note="Written by AI from this job description and your resume."
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            <div className="flex flex-col gap-3">
              <h3 className="text-body-md font-medium text-ink">Technical and gap-focused</h3>
              <QuestionList questions={report.technicalQuestions} />
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="text-body-md font-medium text-ink">Behavioural and culture fit</h3>
              <QuestionList questions={report.behavioralQuestions} />
              {report.behavioralQuestions.length > 0 && (
                <Link
                  href="/dashboard/star"
                  className="self-start inline-flex items-center gap-1 min-h-11 text-body-sm font-medium text-primary-fixed hover:underline underline-offset-4"
                >
                  Prepare these with the STAR builder
                  <span aria-hidden className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Action plan */}
        <section
          aria-labelledby="plan-title"
          className="lg:col-span-12 glass-panel rounded-xl p-6 flex flex-col gap-6"
        >
          <CardTitle id="plan-title" icon="event_note" title="Your preparation plan" />
          {report.preparationPlan.length ? (
            <ol className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {report.preparationPlan.map((day, index) => (
                <li
                  key={`${index}-${day.day}`}
                  className="flex flex-col gap-3 p-5 bg-white border border-outline-variant border-l-4 border-l-surface-tint rounded-lg"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-body-sm font-semibold text-primary-fixed">Day {day.day}</span>
                    <h3 className="text-body-md font-medium text-ink break-words">{day.focus}</h3>
                  </div>
                  {day.skills.length > 0 && (
                    <ul className="flex flex-wrap gap-2" aria-label="Skills covered">
                      {day.skills.map((skill, i) => (
                        <li
                          key={`${i}-${skill}`}
                          className="text-[13px] font-medium text-primary-container bg-mint border border-mint-line px-2.5 py-1 rounded-full"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  )}
                  <ul className="flex flex-col gap-1.5 list-disc pl-5 marker:text-surface-tint">
                    {day.tasks.map((task, i) => (
                      <li key={`${i}-${task}`} className="text-on-surface-variant text-body-sm">
                        {task}
                      </li>
                    ))}
                  </ul>
                  <p className="text-body-sm text-ink border-t border-outline-variant pt-3">
                    <span className="font-medium text-primary-fixed">By the end: </span>
                    {day.outcome}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyNote>No preparation plan was generated for this analysis.</EmptyNote>
          )}
        </section>

        {/* Resume fixes */}
        {report.resumeFixes.length > 0 && (
          <section
            aria-labelledby="fixes-title"
            className="lg:col-span-12 glass-panel rounded-xl p-6 flex flex-col gap-6"
          >
            <CardTitle id="fixes-title" icon="edit_document" title="Fix these on your resume" />
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.resumeFixes.map((fix, i) => (
                <li
                  key={`${i}-${fix}`}
                  className="flex items-start gap-3 p-4 bg-white border border-outline-variant rounded-lg text-body-sm text-ink"
                >
                  <span aria-hidden className="material-symbols-outlined text-[20px] text-surface-tint shrink-0">
                    arrow_right_alt
                  </span>
                  {fix}
                </li>
              ))}
            </ul>
            <Link
              href="/dashboard/resume/new"
              className="self-start inline-flex items-center gap-1 min-h-11 text-body-sm font-medium text-primary-fixed hover:underline underline-offset-4"
            >
              Rebuild your resume with these fixes
              <span aria-hidden className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}

function CardTitle({
  id,
  icon,
  title,
  note,
}: {
  id: string;
  icon: string;
  title: string;
  note?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden className="w-10 h-10 shrink-0 rounded-lg bg-mint flex items-center justify-center">
        <span className="material-symbols-outlined text-[20px] text-primary-fixed">{icon}</span>
      </span>
      <div className="flex flex-col gap-0.5 pt-1.5">
        <h2 id={id} className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {note ? <p className="text-body-sm text-on-surface-variant">{note}</p> : null}
      </div>
    </div>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-body-sm text-on-surface-variant rounded-lg border border-dashed border-outline-variant px-4 py-3">
      {children}
    </p>
  );
}

function ScoreRing({ score }: { score: number }) {
  const offset = RING_LENGTH - (RING_LENGTH * score) / 100;
  // Colour and word together, so the band never relies on colour alone.
  const band =
    score >= 75
      ? { word: "Strong match", stroke: "text-surface-tint", text: "text-primary-container" }
      : score >= 50
        ? { word: "Partial match", stroke: "text-accent", text: "text-accent" }
        : { word: "Low match", stroke: "text-error", text: "text-error" };

  return (
    <div
      className="relative w-44 h-44 flex items-center justify-center"
      role="img"
      aria-label={`${score}% match: ${band.word}`}
    >
      <svg className="w-full h-full" viewBox="0 0 120 120" aria-hidden>
        <circle className="text-mint stroke-current" cx="60" cy="60" r="54" fill="transparent" strokeWidth="9" />
        <circle
          className={`${band.stroke} stroke-current progress-ring__circle`}
          cx="60"
          cy="60"
          r="54"
          fill="transparent"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={RING_LENGTH}
          // Passed as a CSS variable because the keyframe animates to it.
          style={
            {
              "--ring-offset": String(offset),
              strokeDashoffset: offset,
            } as React.CSSProperties
          }
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="font-display text-[44px] font-semibold text-ink leading-none tabular-nums">
          {score}
          <span className="text-[22px] text-on-surface-variant">%</span>
        </span>
        <span className={`text-body-sm font-medium mt-1.5 ${band.text}`}>{band.word}</span>
      </div>
    </div>
  );
}

const SEVERITY_STYLE: Record<Severity, { label: string; box: string; badge: string }> = {
  high: {
    label: "High priority",
    box: "bg-error-container border-error/25",
    badge: "bg-white text-error border-error/30",
  },
  medium: {
    label: "Medium",
    box: "bg-[#FFF7ED] border-[#FED7AA]",
    badge: "bg-white text-accent border-[#FED7AA]",
  },
  low: {
    label: "Low",
    box: "bg-surface-container border-outline-variant",
    badge: "bg-white text-on-surface-variant border-outline-variant",
  },
};

function GapRow({ severity, skill, why }: { severity: Severity; skill: string; why: string }) {
  const style = SEVERITY_STYLE[severity] ?? SEVERITY_STYLE.low;
  return (
    <div className={`flex flex-col gap-1 px-3.5 py-3 rounded-lg border ${style.box}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-body-sm font-medium text-ink min-w-0 break-words">{skill}</span>
        <span className={`text-[12px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${style.badge}`}>
          {style.label}
        </span>
      </div>
      <p className="text-body-sm text-on-surface-variant">{why}</p>
    </div>
  );
}

function QuestionList({ questions }: { questions: Analysis["technicalQuestions"] }) {
  if (!questions.length) {
    return <EmptyNote>No questions were generated for this section.</EmptyNote>;
  }
  return (
    <ol className="flex flex-col gap-3">
      {questions.map((item, i) => (
        <li key={`${i}-${item.question}`} className="border border-outline-variant bg-white rounded-lg p-4 flex flex-col gap-3">
          <p className="text-body-md font-medium text-ink">&ldquo;{item.question}&rdquo;</p>
          <p className="text-body-sm text-on-surface-variant">
            <span className="block text-[13px] font-semibold text-primary-fixed mb-0.5">What they&rsquo;re testing</span>
            {item.intention}
          </p>
          <p className="text-body-sm text-on-surface-variant border-t border-outline-variant pt-3">
            <span className="block text-[13px] font-semibold text-primary-fixed mb-0.5">How to answer</span>
            {item.answer}
          </p>
        </li>
      ))}
    </ol>
  );
}
