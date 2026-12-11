import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import StarBuilder, { type StarBuilderInitial } from "@/components/StarBuilder";
import { BadgePair } from "@/components/landing/ui";
import DailyLimitNote from "@/components/DailyLimitNote";
import { currentUserId } from "@/lib/session";
import { getStarStory, listStarStories } from "@/lib/star-store";

export const metadata: Metadata = {
  title: "STAR story builder — Strategy-AI",
};

// Per-user data; never cache.
export const dynamic = "force-dynamic";

export default async function StarBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const { from } = await searchParams;
  const fromId = typeof from === "string" ? from : undefined;

  const [stories, source] = await Promise.all([
    listStarStories(userId, 20),
    // Scoped to userId, so a foreign id just leaves the form empty.
    fromId ? getStarStory(userId, fromId) : Promise.resolve(null),
  ]);

  const initial: StarBuilderInitial | undefined = source
    ? { question: source.question, notes: source.notes, ...(source.role ? { role: source.role } : {}) }
    : undefined;

  return (
    <main className="flex-grow pt-[104px]">
      <section className="px-margin-mobile md:px-margin-desktop max-w-3xl mx-auto py-12 md:py-16 flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <div className="w-fit">
            <BadgePair label="STAR" note="Behavioural interviews" icon="auto_awesome" onWhite />
          </div>
          <h1 className="font-display text-[32px] md:text-[40px] leading-tight tracking-[-0.03em] text-ink">
            STAR story builder
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Turn rough notes into a clear Situation, Task, Action and Result answer, ready for
            any &ldquo;Tell me about a time when…&rdquo; question.
          </p>
          <DailyLimitNote userId={userId} feature="star" />
          {source && (
            <p className="text-body-sm text-primary-container bg-mint border border-mint-line rounded-lg px-4 py-3 flex items-start gap-2">
              <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">edit_note</span>
              <span>
                Prefilled from &ldquo;{source.data.title}&rdquo;. Add the missing details and build
                it again.
              </span>
            </p>
          )}
        </div>

        {/* Keyed so switching ?from= resets the form state. */}
        <StarBuilder key={fromId ?? "new"} initial={initial} />

        {stories.length > 0 && (
          <section aria-labelledby="your-stories" className="flex flex-col gap-4">
            <h2 id="your-stories" className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
              Your stories
            </h2>
            <ul className="flex flex-col gap-2">
              {stories.map((story) => (
                <li key={story._id.toHexString()}>
                  <Link
                    href={`/dashboard/star/${story._id.toHexString()}`}
                    className="glass-panel flex items-center justify-between gap-4 rounded-xl p-4 hover:border-mint-line hover:bg-surface-container-low transition-colors"
                  >
                    <span className="flex flex-col gap-1 min-w-0">
                      <span className="text-body-md font-medium text-ink truncate">
                        {story.data.title}
                      </span>
                      <span className="text-body-sm text-on-surface-variant truncate">
                        {story.question} · {story.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </span>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-mint border border-mint-line text-body-sm font-semibold text-primary-container tabular-nums">
                      {story.data.score}/10
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </main>
  );
}
