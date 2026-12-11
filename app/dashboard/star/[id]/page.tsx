import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CopyAnswerButton, DeleteStoryButton } from "@/components/StarStoryActions";
import { STAR_STEPS } from "@/lib/content";
import { currentUserId } from "@/lib/session";
import { MAX_SCORE } from "@/lib/star";
import { getStarStory } from "@/lib/star-store";

export const metadata: Metadata = {
  title: "STAR story — Strategy-AI",
};

export const dynamic = "force-dynamic";

const SECONDARY_LINK =
  "h-11 inline-flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors";

export default async function StarStoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const { id } = await params;
  // Scoped to userId, so another user's id just 404s.
  const stored = await getStarStory(userId, id);
  if (!stored) notFound();

  const story = stored.data;
  const parts = [story.situation, story.task, story.action, story.result];
  // Colour plus a word, so strength never relies on colour alone.
  const band =
    story.score >= 8
      ? { word: "Strong", text: "text-primary-container", bar: "bg-surface-tint" }
      : story.score >= 5
        ? { word: "Solid, needs more detail", text: "text-accent", bar: "bg-accent" }
        : { word: "Needs work", text: "text-error", bar: "bg-error" };
  const builtOn = stored.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <main className="flex-grow pt-[104px] pb-24 px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto w-full flex flex-col gap-6">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 pt-8 pb-2">
        <div className="min-w-0 max-w-full flex flex-col gap-2">
          <Link
            href="/dashboard/star"
            className="self-start inline-flex items-center gap-1 text-body-sm font-medium text-primary-fixed hover:underline underline-offset-4"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">arrow_back</span>
            All stories
          </Link>
          <p className="text-body-sm font-medium text-primary-fixed">STAR story</p>
          <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink break-words">
            {story.title}
          </h1>
          <p className="text-body-md text-ink break-words">&ldquo;{stored.question}&rdquo;</p>
          <p className="text-body-sm text-on-surface-variant break-words">
            {stored.role ? `${stored.role} · ` : ""}Built on {builtOn}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <Link href={`/dashboard/star?from=${id}`} className={SECONDARY_LINK}>
            <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">edit_note</span>
            Rebuild with more detail
          </Link>
          <Link
            href="/dashboard/interview"
            className="h-11 inline-flex items-center gap-2 px-4 rounded-lg bg-primary text-on-primary text-body-sm font-medium btn-glow hover:bg-primary-fixed transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[18px]">mic</span>
            Practise in a mock interview
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Score */}
        <section
          aria-labelledby="strength-title"
          className="lg:col-span-4 glass-panel rounded-xl p-6 flex flex-col gap-6"
        >
          <CardTitle id="strength-title" icon="speed" title="Story strength" />
          <div className="flex flex-col items-center gap-2 py-4">
            <p className="font-display text-[56px] font-semibold text-ink leading-none tabular-nums">
              {story.score}
              <span className="text-[22px] text-on-surface-variant">/{MAX_SCORE}</span>
            </p>
            <p className={`text-body-md font-medium ${band.text}`}>{band.word}</p>
          </div>
          <div className="h-2 rounded-full bg-mint overflow-hidden" aria-hidden>
            <div className={`h-full rounded-full ${band.bar}`} style={{ width: `${(story.score / MAX_SCORE) * 100}%` }} />
          </div>
        </section>

        {/* STAR parts, styled like the landing page panel */}
        <section
          aria-labelledby="structure-title"
          className="lg:col-span-8 rounded-xl bg-mint border border-mint-line p-5 md:p-6 flex flex-col gap-4"
        >
          <h2 id="structure-title" className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
            Your story, structured
          </h2>
          <ol className="flex flex-col gap-2.5">
            {STAR_STEPS.map((step, i) => (
              <li
                key={step.letter}
                className="bg-white border border-[#E2ECEB] rounded-xl px-4 py-3.5 flex gap-3.5"
              >
                <span aria-hidden className="w-5 shrink-0 font-display text-[22px] leading-6 text-surface-tint">
                  {step.letter}
                </span>
                <div className="min-w-0">
                  <h3 className="font-medium text-ink">{step.title}</h3>
                  <p
                    className={`text-body-sm break-words ${
                      parts[i] ? "text-on-surface-variant" : "text-accent"
                    }`}
                  >
                    {parts[i] || "Not covered in your notes yet."}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Spoken answer */}
        <section aria-labelledby="answer-title" className="lg:col-span-12 glass-panel rounded-xl p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <CardTitle
              id="answer-title"
              icon="record_voice_over"
              title="Your spoken answer"
              note="About 60 to 90 seconds out loud."
            />
            <CopyAnswerButton text={story.spokenAnswer} />
          </div>
          <p className="text-body-md text-ink whitespace-pre-line break-words max-w-3xl">
            {story.spokenAnswer}
          </p>
        </section>

        <ListCard
          id="feedback-title"
          className="lg:col-span-4"
          icon="rate_review"
          title="Feedback"
          items={story.feedback}
          empty="No feedback for this story."
        />
        <ListCard
          id="missing-title"
          className="lg:col-span-4"
          icon="add_notes"
          title="Make it stronger"
          note="Add these details to your notes."
          items={story.missingDetails}
          itemClass="bg-[#FFF7ED] border-[#FED7AA]"
          empty="Nothing obvious is missing."
          footer={
            story.missingDetails.length > 0 ? (
              <Link
                href={`/dashboard/star?from=${id}`}
                className="self-start inline-flex items-center gap-1 min-h-11 text-body-sm font-medium text-primary-fixed hover:underline underline-offset-4"
              >
                Add these and rebuild
                <span aria-hidden className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            ) : null
          }
        />
        <ListCard
          id="followups-title"
          className="lg:col-span-4"
          icon="forum"
          title="Likely follow-ups"
          items={story.followUpQuestions}
          empty="No follow-up questions were generated."
        />
      </div>

      <div className="border-t border-outline-variant pt-6">
        <DeleteStoryButton storyId={id} />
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

function ListCard({
  id,
  className,
  icon,
  title,
  note,
  items,
  itemClass = "bg-white border-outline-variant",
  empty,
  footer,
}: {
  id: string;
  className: string;
  icon: string;
  title: string;
  note?: string;
  items: string[];
  itemClass?: string;
  empty: string;
  footer?: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`${className} glass-panel rounded-xl p-6 flex flex-col gap-4`}>
      <CardTitle id={id} icon={icon} title={title} note={note} />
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
      {footer}
    </section>
  );
}
