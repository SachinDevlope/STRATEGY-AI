"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { buildStarStoryAction } from "@/app/dashboard/star/actions";
import { LoadingOverlay } from "@/components/LoadingScreen";
import {
  MAX_NOTES_CHARS,
  MAX_QUESTION_CHARS,
  MAX_ROLE_CHARS,
  MIN_NOTES_CHARS,
  STAR_QUESTION_PRESETS,
  validateStarInput,
} from "@/lib/star";

export type StarBuilderInitial = { question?: string; notes?: string; role?: string };

const FIELD =
  "w-full bg-white border border-outline-variant focus:border-surface-tint focus:outline-none rounded-lg text-body-md text-on-surface placeholder:text-outline transition-colors disabled:opacity-60";

const STEP_TITLE = "font-display text-[20px] leading-tight tracking-[-0.01em] text-ink";

function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="w-8 h-8 shrink-0 rounded-full bg-mint border border-mint-line text-primary-container text-body-sm font-semibold flex items-center justify-center"
    >
      {n}
    </span>
  );
}

export default function StarBuilder({ initial }: { initial?: StarBuilderInitial }) {
  const router = useRouter();
  const ids = useId();

  const [question, setQuestion] = useState(initial?.question ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [role, setRole] = useState(initial?.role ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const notesLength = notes.trim().length;
  const notesShort = notesLength < MIN_NOTES_CHARS;

  async function build() {
    // Same checks as the server, for instant feedback.
    const checked = validateStarInput({ question, notes, role });
    if (!checked.ok) {
      setError(checked.error);
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const result = await buildStarStoryAction(checked.value);
      if (!result.ok) {
        setError(result.error);
        setBusy(false);
        return;
      }
      router.push(`/dashboard/star/${result.storyId}`);
    } catch {
      // Network drop or timeout: don't leave the overlay stuck.
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void build();
      }}
    >
      {busy && (
        <LoadingOverlay
          heading="Structuring your story"
          message="Turning your notes into Situation, Task, Action and Result. This can take up to a minute. Keep this tab open."
          icon="auto_awesome"
        />
      )}

      <fieldset className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-4 min-w-0" disabled={busy}>
        <legend className="sr-only">Step 1: Pick the question</legend>
        <div aria-hidden className="flex items-center gap-3">
          <StepNumber n={1} />
          <span className={STEP_TITLE}>Pick the question</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {STAR_QUESTION_PRESETS.map((preset) => {
            const selected = question.trim() === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={selected}
                onClick={() => setQuestion(preset)}
                className={`min-h-11 text-left text-body-sm px-3.5 py-2 rounded-xl border transition-colors max-w-full inline-flex items-center gap-2 ${
                  selected
                    ? "border-surface-tint bg-mint text-primary-container font-medium"
                    : "border-outline-variant bg-white text-ink hover:border-mint-line hover:bg-surface-container"
                }`}
              >
                {selected && (
                  <span aria-hidden className="material-symbols-outlined text-[18px] text-surface-tint">
                    check_circle
                  </span>
                )}
                {preset}
              </button>
            );
          })}
        </div>
        <label htmlFor={`${ids}-question`} className="text-body-sm font-medium text-ink mt-1">
          Or type your own question
        </label>
        <input
          id={`${ids}-question`}
          value={question}
          maxLength={MAX_QUESTION_CHARS}
          placeholder="Tell me about a time when…"
          onChange={(event) => setQuestion(event.target.value)}
          className={`${FIELD} h-12 px-4`}
        />
      </fieldset>

      <div className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <StepNumber n={2} />
          <label htmlFor={`${ids}-notes`} className={STEP_TITLE}>
            <span className="sr-only">Step 2: </span>Your rough notes
          </label>
        </div>
        <p id={`${ids}-notes-hint`} className="text-body-sm text-on-surface-variant">
          What was going on, what you were responsible for, what you did and how it ended.
          Bullet points are fine. Only what you write is used; nothing is made up.
        </p>
        <textarea
          id={`${ids}-notes`}
          aria-describedby={`${ids}-notes-hint ${ids}-notes-count`}
          value={notes}
          rows={10}
          disabled={busy}
          maxLength={MAX_NOTES_CHARS}
          placeholder="e.g. Our release was two weeks out when the payments vendor changed their API…"
          onChange={(event) => setNotes(event.target.value)}
          className={`${FIELD} p-4 resize-y`}
        />
        <p
          id={`${ids}-notes-count`}
          className="text-body-sm self-end tabular-nums text-on-surface-variant flex items-center gap-1.5"
        >
          {!notesShort && (
            <span aria-hidden className="material-symbols-outlined text-[16px] text-surface-tint">check_circle</span>
          )}
          {notesShort
            ? `${notesLength} / ${MIN_NOTES_CHARS} characters minimum`
            : `${notesLength} / ${MAX_NOTES_CHARS} characters`}
        </p>
      </div>

      <div className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <StepNumber n={3} />
          <label htmlFor={`${ids}-role`} className={STEP_TITLE}>
            <span className="sr-only">Step 3: </span>Target role{" "}
            <span className="font-body text-body-sm text-on-surface-variant">(optional)</span>
          </label>
        </div>
        <input
          id={`${ids}-role`}
          value={role}
          disabled={busy}
          maxLength={MAX_ROLE_CHARS}
          placeholder="e.g. Product Manager"
          onChange={(event) => setRole(event.target.value)}
          className={`${FIELD} h-12 px-4`}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3 flex items-start gap-2"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-body-sm text-on-surface-variant">
          {!question.trim()
            ? "Pick or type a question to continue."
            : notesShort
              ? `Add at least ${MIN_NOTES_CHARS - notesLength} more characters of notes.`
              : "Ready to build."}
        </p>
        <button
          type="submit"
          disabled={busy || !question.trim() || notesShort}
          className="w-full sm:w-auto h-12 px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow text-body-md hover:bg-primary-fixed disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {busy ? "Building…" : "Build STAR story"}
        </button>
      </div>
    </form>
  );
}
