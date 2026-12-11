import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import MockInterview from "@/components/MockInterview";
import { LEVEL_LABELS, TYPE_LABELS, type Scorecard } from "@/lib/mock-interview";
import { getInterview, type StoredInterview } from "@/lib/mock-interview-store";
import { currentUserId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mock interview — Strategy-AI",
};

export const dynamic = "force-dynamic";

// Circumference of the r=54 score ring.
const RING_LENGTH = 339.292;

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const { id } = await params;
  // Scoped to userId, so another user's id just 404s.
  const interview = await getInterview(userId, id);
  if (!interview) notFound();

  if (interview.status === "completed" && interview.scorecard) {
    return <ScorecardView interview={interview} scorecard={interview.scorecard} />;
  }

  return (
    <>
      <main className="flex-grow pt-[104px]">
        <section className="px-margin-mobile md:px-margin-desktop max-w-3xl mx-auto py-12 md:py-16">
          <MockInterview
            interviewId={id}
            role={
              interview.setup.company
                ? `${interview.setup.role} · ${interview.setup.company}`
                : interview.setup.role
            }
            questionCount={interview.setup.questionCount}
            initialMessages={interview.messages.map((m) => ({
              role: m.role,
              content: m.content,
              ...(m.kind ? { kind: m.kind } : {}),
            }))}
          />
        </section>
      </main>
    </>
  );
}

function ScorecardView({
  interview,
  scorecard,
}: {
  interview: StoredInterview;
  scorecard: Scorecard;
}) {
  const { setup } = interview;
  const score = Math.round(Math.max(0, Math.min(100, scorecard.overallScore)));
  const takenOn = interview.createdAt.toLocaleDateString("en-IN", {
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
            <span aria-hidden className="material-symbols-outlined text-[18px]">grading</span>
            Interview scorecard
          </p>
          <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink break-words">
            {setup.role}
          </h1>
          <p className="text-body-md text-on-surface-variant break-words">
            {setup.company ? `${setup.company} · ` : ""}
            {TYPE_LABELS[setup.type]} · {LEVEL_LABELS[setup.level].split(" (")[0]} · {takenOn}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/star"
            className="h-11 inline-flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">auto_awesome</span>
            Build STAR stories
          </Link>
          <Link
            href="/dashboard/interview"
            className="h-11 inline-flex items-center gap-2 px-4 rounded-lg bg-primary text-on-primary text-body-sm font-medium btn-glow hover:bg-primary-fixed transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">add</span>
            Start another interview
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <section aria-labelledby="overall-title" className="lg:col-span-4 glass-panel rounded-xl p-6 flex flex-col">
          <CardTitle id="overall-title" icon="speed" title="Overall score" />
          <div className="flex-grow flex flex-col items-center justify-center gap-5 pt-6">
            <ScoreRing score={score} />
            <p className="text-center text-body-md text-on-surface-variant">{scorecard.verdict}</p>
          </div>
        </section>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-gutter">
          <ListCard
            id="worked-title"
            title="What worked"
            icon="thumb_up"
            items={scorecard.strengths}
            itemClass="bg-mint border-mint-line"
            empty="Nothing stood out yet. The answers need more substance."
          />
          <ListCard
            id="fix-title"
            title="Fix before the real thing"
            icon="build"
            items={scorecard.improvements}
            itemClass="bg-[#FFF7ED] border-[#FED7AA]"
            empty="No improvements listed."
          />
        </div>

        <section aria-labelledby="questions-title" className="lg:col-span-12 flex flex-col gap-4 mt-2">
          <h2 id="questions-title" className="font-display text-[24px] leading-tight tracking-[-0.02em] text-ink">
            Question by question
          </h2>
          {scorecard.questions.length ? (
            <ol className="flex flex-col gap-4">
              {scorecard.questions.map((item, index) => {
                const rating = questionRating(item.score);
                return (
                  <li
                    key={`${index}-${item.question}`}
                    className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex flex-col gap-1">
                        <span className="text-body-sm font-semibold text-primary-fixed">Question {index + 1}</span>
                        <h3 className="text-body-md md:text-[17px] font-medium text-ink break-words">
                          &ldquo;{item.question}&rdquo;
                        </h3>
                      </div>
                      <div className={`shrink-0 flex flex-col items-center rounded-xl border px-3 py-2 ${rating.box}`}>
                        <span className="font-display text-[24px] font-semibold leading-none text-ink tabular-nums">
                          {item.score}
                          <span className="text-[13px] font-medium text-on-surface-variant">/10</span>
                        </span>
                        <span className={`text-[12px] font-medium mt-1 ${rating.text}`}>{rating.word}</span>
                      </div>
                    </div>
                    <Detail label="What you said" text={item.answerSummary} />
                    <Detail label="Feedback" text={item.feedback} />
                    <div className="rounded-lg bg-mint border border-mint-line p-4">
                      <Detail label="A stronger answer" text={item.strongerAnswer} />
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-body-sm text-on-surface-variant rounded-lg border border-dashed border-outline-variant px-4 py-3">
              No per-question breakdown was generated for this interview.
            </p>
          )}
        </section>

        <details className="lg:col-span-12 glass-panel rounded-xl group">
          <summary className="cursor-pointer list-none min-h-14 px-5 md:px-6 flex items-center gap-2 text-body-md font-medium text-ink [&::-webkit-details-marker]:hidden">
            <span aria-hidden className="material-symbols-outlined text-[20px] text-primary-fixed group-open:rotate-90 transition-transform">
              chevron_right
            </span>
            Full transcript
          </summary>
          <ol className="flex flex-col gap-3 px-5 md:px-6 pb-6">
            {interview.messages.map((m, index) => (
              <li
                key={index}
                className={`text-body-sm rounded-lg px-4 py-3 ${
                  m.role === "interviewer" ? "bg-surface-container" : "bg-white border border-outline-variant"
                }`}
              >
                <span
                  className={`block text-[12px] font-semibold mb-0.5 ${
                    m.role === "interviewer" ? "text-primary-fixed" : "text-on-surface-variant"
                  }`}
                >
                  {m.role === "interviewer" ? "AI interviewer" : "You"}
                </span>
                <p className="text-ink whitespace-pre-wrap break-words">{m.content}</p>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </main>
  );
}

/** Colour plus a word, so the rating never relies on colour alone. */
function questionRating(score: number): { word: string; box: string; text: string } {
  if (score >= 8) return { word: "Strong", box: "bg-mint border-mint-line", text: "text-primary-container" };
  if (score >= 5) return { word: "Okay", box: "bg-[#FFF7ED] border-[#FED7AA]", text: "text-accent" };
  return { word: "Weak", box: "bg-error-container border-error/25", text: "text-error" };
}

function CardTitle({ id, icon, title }: { id: string; icon: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className="w-10 h-10 shrink-0 rounded-lg bg-mint flex items-center justify-center">
        <span className="material-symbols-outlined text-[20px] text-primary-fixed">{icon}</span>
      </span>
      <h2 id={id} className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
        {title}
      </h2>
    </div>
  );
}

function Detail({ label, text }: { label: string; text: string }) {
  return (
    <p className="text-body-sm text-on-surface-variant break-words">
      <span className="text-[13px] font-semibold text-primary-fixed block mb-0.5">{label}</span>
      {text}
    </p>
  );
}

function ListCard({
  id,
  title,
  icon,
  items,
  itemClass,
  empty,
}: {
  id: string;
  title: string;
  icon: string;
  items: string[];
  itemClass: string;
  empty: string;
}) {
  return (
    <section aria-labelledby={id} className="glass-panel rounded-xl p-6 flex flex-col gap-4">
      <CardTitle id={id} icon={icon} title={title} />
      {items.length ? (
        <ul className="flex flex-col gap-2">
          {items.map((item, i) => (
            <li
              key={`${i}-${item}`}
              className={`px-3.5 py-3 border rounded-lg text-body-sm text-ink break-words ${itemClass}`}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-body-sm text-on-surface-variant">{empty}</p>
      )}
    </section>
  );
}

function ScoreRing({ score }: { score: number }) {
  const offset = RING_LENGTH - (RING_LENGTH * score) / 100;
  const band =
    score >= 75
      ? { word: "Interview ready", stroke: "text-surface-tint", text: "text-primary-container" }
      : score >= 50
        ? { word: "Borderline", stroke: "text-accent", text: "text-accent" }
        : { word: "Not ready yet", stroke: "text-error", text: "text-error" };

  return (
    <div
      className="relative w-44 h-44 flex items-center justify-center"
      role="img"
      aria-label={`${score} out of 100: ${band.word}`}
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
          <span className="text-[18px] text-on-surface-variant">/100</span>
        </span>
        <span className={`text-body-sm font-medium mt-1.5 ${band.text}`}>{band.word}</span>
      </div>
    </div>
  );
}
