"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { startInterviewAction } from "@/app/dashboard/interview/actions";
import { LoadingOverlay } from "@/components/LoadingScreen";
import {
  DEFAULT_QUESTIONS,
  EXPERIENCE_LEVELS,
  INTERVIEW_TYPES,
  LEVEL_LABELS,
  MAX_INTERVIEW_JD_CHARS,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  TYPE_LABELS,
  type ExperienceLevel,
  type InterviewType,
} from "@/lib/mock-interview";

export type SavedJobOption = {
  id: string;
  title: string;
  company?: string;
  preview: string;
};

const QUESTION_COUNTS = Array.from(
  { length: MAX_QUESTIONS - MIN_QUESTIONS + 1 },
  (_, i) => MIN_QUESTIONS + i
);

const TYPE_HINTS: Record<InterviewType, string> = {
  technical: "Skills and problem solving",
  behavioural: "Past situations and teamwork",
  mixed: "A bit of both",
};

const FIELD_CLASS =
  "w-full bg-white border focus:border-surface-tint focus:outline-none rounded-lg text-body-md text-on-surface placeholder:text-outline transition-colors disabled:opacity-60";

const LABEL_CLASS = "text-body-sm font-medium text-ink";

/** "Junior (1-2 years)" becomes ["Junior", "1-2 years"]. */
function splitLabel(label: string): [string, string | undefined] {
  const match = /^(.*?)\s*\((.*)\)$/.exec(label);
  return match ? [match[1], match[2]] : [label, undefined];
}

export default function InterviewSetupForm({
  savedJobDescriptions,
}: {
  savedJobDescriptions: SavedJobOption[];
}) {
  const router = useRouter();

  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [level, setLevel] = useState<ExperienceLevel>("junior");
  const [type, setType] = useState<InterviewType>("mixed");
  const [questionCount, setQuestionCount] = useState(DEFAULT_QUESTIONS);
  const [pickingSaved, setPickingSaved] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [jobText, setJobText] = useState("");
  const [busy, setBusy] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const jdTooLong = jobText.length > MAX_INTERVIEW_JD_CHARS;

  function pickSaved(jd: SavedJobOption) {
    setSavedId(jd.id);
    // Saves retyping, but never overwrites what the user already wrote.
    if (!role.trim()) {
      setRole(jd.title);
      setRoleError(null);
    }
    if (!company.trim() && jd.company) setCompany(jd.company);
  }

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (!role.trim()) {
      setRoleError("Add the role you are interviewing for.");
      document.getElementById("interview-role")?.focus();
      return;
    }
    if (jdTooLong) {
      setError("That job description is too long. Trim it to the role and its requirements.");
      document.getElementById("interview-jd")?.focus();
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const result = await startInterviewAction({
        role,
        company,
        level,
        type,
        questionCount,
        ...(pickingSaved && savedId ? { jobDescriptionId: savedId } : { jobDescription: jobText }),
      });
      if (!result.ok) {
        setError(result.error);
        setBusy(false);
        return;
      }
      router.push(`/dashboard/interview/${result.interviewId}`);
    } catch {
      // Network drop or timeout: don't leave the overlay stuck.
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={start} className="flex flex-col gap-6" noValidate>
      {busy && (
        <LoadingOverlay
          heading="Your interviewer is getting ready"
          message="Reading the role and preparing the first question."
          icon="record_voice_over"
          steps={[
            { label: "Reading the role and your level", state: "done" },
            { label: "Writing the first question", state: "active" },
          ]}
        />
      )}

      {/* Step 1: role and format */}
      <section aria-labelledby="setup-role" className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-6">
        <StepHeading id="setup-role" number={1} title="The role" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="interview-role" className={LABEL_CLASS}>
              Role title
            </label>
            <input
              id="interview-role"
              value={role}
              disabled={busy}
              required
              maxLength={120}
              autoComplete="off"
              aria-invalid={roleError ? true : undefined}
              aria-describedby={roleError ? "interview-role-error" : undefined}
              placeholder="e.g. Frontend Engineer"
              onChange={(event) => {
                setRole(event.target.value);
                setRoleError(null);
              }}
              className={`${FIELD_CLASS} h-12 px-4 ${roleError ? "!border-error" : "border-outline-variant"}`}
            />
            {roleError && (
              <p id="interview-role-error" role="alert" className="text-body-sm text-error flex items-start gap-1.5">
                <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
                {roleError}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="interview-company" className={LABEL_CLASS}>
              Company <span className="font-normal text-on-surface-variant">(optional)</span>
            </label>
            <input
              id="interview-company"
              value={company}
              disabled={busy}
              maxLength={120}
              autoComplete="organization"
              placeholder="e.g. Acme Corp"
              onChange={(event) => setCompany(event.target.value)}
              className={`${FIELD_CLASS} h-12 px-4 border-outline-variant`}
            />
          </div>
        </div>

        <fieldset className="flex flex-col gap-2 min-w-0" disabled={busy}>
          <legend className={`${LABEL_CLASS} mb-2`}>Your experience level</legend>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {EXPERIENCE_LEVELS.map((value) => {
              const [label, hint] = splitLabel(LEVEL_LABELS[value]);
              return (
                <Choice
                  key={value}
                  name="level"
                  checked={level === value}
                  onChange={() => setLevel(value)}
                  label={label}
                  hint={hint}
                />
              );
            })}
          </div>
        </fieldset>

        {/* Full width, so the three cards get the same room as the level cards above. */}
        <fieldset className="flex flex-col gap-2 min-w-0" disabled={busy}>
          <legend className={`${LABEL_CLASS} mb-2`}>Interview type</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {INTERVIEW_TYPES.map((value) => (
              <Choice
                key={value}
                name="type"
                checked={type === value}
                onChange={() => setType(value)}
                label={TYPE_LABELS[value]}
                hint={TYPE_HINTS[value]}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="question-count" className={`${LABEL_CLASS} mb-2`}>
            Main questions
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <select
              id="question-count"
              value={questionCount}
              disabled={busy}
              onChange={(event) => setQuestionCount(Number(event.target.value))}
              aria-describedby="question-count-hint"
              className={`${FIELD_CLASS} h-12 px-4 border-outline-variant sm:w-72`}
            >
              {QUESTION_COUNTS.map((count) => (
                <option key={count} value={count}>
                  {count} questions{count === DEFAULT_QUESTIONS ? " · recommended" : ""}
                </option>
              ))}
            </select>
            <p id="question-count-hint" className="text-body-sm text-on-surface-variant">
              Follow-up questions don&rsquo;t count toward this.
            </p>
          </div>
        </div>
      </section>

      {/* Step 2: job description */}
      <section aria-labelledby="setup-jd" className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <StepHeading
            id="setup-jd"
            number={2}
            title={pickingSaved ? "Use a saved job description" : "Add the job description"}
            note="Optional, but it makes the questions specific to the job."
          />
          {savedJobDescriptions.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const next = !pickingSaved;
                setPickingSaved(next);
                if (next) pickSaved(savedJobDescriptions[0]);
                else setSavedId(null);
                setError(null);
              }}
              className="h-11 flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container disabled:opacity-40 transition-colors"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">
                {pickingSaved ? "edit_note" : "history"}
              </span>
              {pickingSaved ? "Paste one instead" : `Use a saved one (${savedJobDescriptions.length})`}
            </button>
          )}
        </div>

        {pickingSaved ? (
          <fieldset className="min-w-0" disabled={busy}>
            <legend className="sr-only">Saved job descriptions</legend>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
              {savedJobDescriptions.map((jd) => {
                const selected = savedId === jd.id;
                return (
                  <label
                    key={jd.id}
                    className={`cursor-pointer rounded-xl border p-4 flex items-start gap-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-surface-tint ${
                      selected
                        ? "border-surface-tint bg-mint"
                        : "border-outline-variant bg-white hover:border-mint-line hover:bg-surface-container"
                    }`}
                  >
                    <input
                      type="radio"
                      name="saved-jd"
                      value={jd.id}
                      checked={selected}
                      onChange={() => pickSaved(jd)}
                      className="mt-1 w-4 h-4 shrink-0 accent-[#0F9A95]"
                    />
                    <span className="flex flex-col gap-1 min-w-0">
                      <span className="text-body-md font-medium text-ink break-words">
                        {jd.title}
                        {jd.company && (
                          <span className="font-normal text-on-surface-variant"> · {jd.company}</span>
                        )}
                      </span>
                      <span className="text-body-sm text-on-surface-variant line-clamp-2">
                        {jd.preview}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="interview-jd" className={LABEL_CLASS}>
              Job description
            </label>
            <textarea
              id="interview-jd"
              value={jobText}
              rows={8}
              disabled={busy}
              aria-invalid={jdTooLong ? true : undefined}
              aria-describedby="interview-jd-count"
              placeholder="Paste the job description to get questions specific to it. Leave it empty for a general interview for the role."
              onChange={(event) => setJobText(event.target.value)}
              className={`${FIELD_CLASS} p-4 resize-y ${jdTooLong ? "!border-error" : "border-outline-variant"}`}
            />
            <p
              id="interview-jd-count"
              className={`text-body-sm self-end tabular-nums ${jdTooLong ? "text-error" : "text-on-surface-variant"}`}
            >
              {jobText.length.toLocaleString("en-IN")} / {MAX_INTERVIEW_JD_CHARS.toLocaleString("en-IN")} characters
            </p>
          </div>
        )}
      </section>

      {error && (
        <p
          role="alert"
          className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3 flex items-start gap-2"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-3">
        <p className="text-body-sm text-on-surface-variant">
          Answer by typing or out loud. You get a scorecard at the end.
        </p>
        <button
          type="submit"
          disabled={busy}
          className="w-full md:w-auto h-12 px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow text-body-md hover:bg-primary-fixed disabled:opacity-60 disabled:cursor-wait transition-colors flex items-center justify-center gap-2"
        >
          <span aria-hidden className="material-symbols-outlined text-[20px]">
            record_voice_over
          </span>
          {busy ? "Starting…" : "Start interview"}
        </button>
      </div>
    </form>
  );
}

function StepHeading({
  id,
  number,
  title,
  note,
}: {
  id: string;
  number: number;
  title: string;
  note?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden
        className="w-8 h-8 shrink-0 rounded-full bg-mint border border-mint-line text-primary-container text-body-sm font-semibold flex items-center justify-center"
      >
        {number}
      </span>
      <div className="flex flex-col gap-0.5 pt-0.5">
        <h2 id={id} className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
          <span className="sr-only">Step {number}: </span>
          {title}
        </h2>
        {note ? <p className="text-body-sm text-on-surface-variant">{note}</p> : null}
      </div>
    </div>
  );
}

function Choice({
  name,
  checked,
  onChange,
  label,
  hint,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
}) {
  return (
    <label
      className={`relative cursor-pointer min-h-11 rounded-xl border px-3.5 py-3 flex flex-col gap-0.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-surface-tint has-[:disabled]:opacity-50 has-[:disabled]:cursor-not-allowed ${
        checked
          ? "border-surface-tint bg-mint"
          : "border-outline-variant bg-white hover:border-mint-line hover:bg-surface-container"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="flex items-center justify-between gap-2">
        <span className={`min-w-0 text-body-sm font-medium ${checked ? "text-primary-container" : "text-ink"}`}>{label}</span>
        <span
          aria-hidden
          className={`material-symbols-outlined shrink-0 text-[18px] ${checked ? "text-surface-tint" : "text-outline-variant"}`}
        >
          {checked ? "check_circle" : "radio_button_unchecked"}
        </span>
      </span>
      {hint ? <span className="text-[13px] leading-snug text-on-surface-variant">{hint}</span> : null}
    </label>
  );
}
