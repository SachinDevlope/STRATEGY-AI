"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  analyzeTextAction,
  analyzeUploadAction,
} from "@/app/dashboard/resume/analyze/actions";
import { LoadingOverlay } from "@/components/LoadingScreen";
import {
  MAX_UPLOAD_BYTES,
  MIN_JD_CHARS,
  MIN_PASTED_RESUME_CHARS,
  MULTIPART_THRESHOLD_BYTES,
  safeFileName,
  uploadPrefix,
  validatePdfFile,
} from "@/lib/analysis";

export type JobDescriptionOption = {
  id: string;
  title: string;
  company?: string;
  preview: string;
};

const NEW_JD = "new";

type Phase = "idle" | "uploading" | "analyzing";
// Resume source: uploaded PDF or pasted text.
type Source = "pdf" | "text";
// Which field an error belongs to, so it can sit next to that field.
type Field = "resume" | "jobTitle" | "jobText" | "form";
type Problem = { field: Field; message: string };

const FIELD_CLASS =
  "w-full bg-white border focus:border-surface-tint focus:outline-none rounded-lg text-body-md text-on-surface placeholder:text-outline transition-colors disabled:opacity-60";

const MAX_MB = MAX_UPLOAD_BYTES / 1024 / 1024;

export default function ResumeAnalyzer({
  userId,
  savedJobDescriptions,
}: {
  userId: string;
  savedJobDescriptions: JobDescriptionOption[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [source, setSource] = useState<Source>("pdf");
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  // Default to a new JD, the common case.
  const [jdChoice, setJdChoice] = useState<string>(NEW_JD);
  const [pickingSaved, setPickingSaved] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [jobCompany, setJobCompany] = useState("");
  const [jobText, setJobText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [problem, setProblem] = useState<Problem | null>(null);

  const busy = phase !== "idle";
  const usingNewJd = jdChoice === NEW_JD;
  const usingText = source === "text";

  function errorFor(field: Field) {
    return problem?.field === field ? problem.message : null;
  }

  function clearError(field: Field) {
    if (problem?.field === field || problem?.field === "form") setProblem(null);
  }

  function pick(next: File | null | undefined) {
    if (!next) return;
    const issue = validatePdfFile(next);
    if (issue) {
      setProblem({ field: "resume", message: issue });
      setFile(null);
      return;
    }
    clearError("resume");
    setFile(next);
  }

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    pick(event.dataTransfer.files?.[0]);
  }

  // Same checks as the server, for instant feedback.
  function firstProblem(): Problem | null {
    if (usingText) {
      if (resumeText.trim().length < MIN_PASTED_RESUME_CHARS) {
        return {
          field: "resume",
          message:
            "Write a bit more about yourself: your roles, the tools you use and what you have built. " +
            `At least ${MIN_PASTED_RESUME_CHARS} characters.`,
        };
      }
    } else if (!file) {
      return { field: "resume", message: "Choose a PDF resume first." };
    }
    if (usingNewJd) {
      // Needed so the saved JD can be found later.
      if (!jobTitle.trim()) {
        return { field: "jobTitle", message: "Add the role title so you can find this description later." };
      }
      if (jobText.trim().length < MIN_JD_CHARS) {
        return {
          field: "jobText",
          message: "Paste the full job description. A line or two isn’t enough to score against.",
        };
      }
    }
    return null;
  }

  // Job fields, shared by both sources.
  function jobFields() {
    return usingNewJd
      ? { jobTitle, jobCompany, jobText }
      : { jobDescriptionId: jdChoice };
  }

  async function run() {
    const issue = firstProblem();
    if (issue) {
      setProblem(issue);
      // Take the user to the field that needs attention.
      const id = issue.field === "resume" ? (usingText ? "resume-text" : "resume-browse") : issue.field === "jobTitle" ? "job-title" : "job-text";
      document.getElementById(id)?.focus();
      return;
    }

    setProblem(null);
    setProgress(0);

    if (usingText) {
      setPhase("analyzing");
      try {
        const result = await analyzeTextAction({ resumeText, ...jobFields() });
        if (!result.ok) {
          setProblem({ field: "form", message: result.error });
          setPhase("idle");
          return;
        }
        router.push(`/dashboard/resume/analyze/${result.analysisId}`);
      } catch {
        // Network drop or timeout: don't leave the overlay stuck.
        setProblem({ field: "form", message: "Could not reach the server. Check your connection and try again." });
        setPhase("idle");
      }
      return;
    }

    if (!file) return;
    setPhase("uploading");

    try {
      // Upload straight to Blob so big files skip our server.
      // Large files go in parallel parts that retry on their own.
      const blob = await upload(
        `${uploadPrefix(userId)}${safeFileName(file.name)}`,
        file,
        {
          access: "private",
          handleUploadUrl: "/api/resume/upload",
          contentType: "application/pdf",
          multipart: file.size > MULTIPART_THRESHOLD_BYTES,
          onUploadProgress: ({ percentage }) => setProgress(percentage),
        }
      );

      setPhase("analyzing");

      const result = await analyzeUploadAction({
        pathname: blob.pathname,
        fileName: file.name,
        ...jobFields(),
      });

      if (!result.ok) {
        setProblem({ field: "form", message: result.error });
        setPhase("idle");
        return;
      }

      router.push(`/dashboard/resume/analyze/${result.analysisId}`);
    } catch (uploadError) {
      setProblem({ field: "form", message: uploadMessage(uploadError) });
      setPhase("idle");
    }
  }

  const resumeError = errorFor("resume");
  const titleError = errorFor("jobTitle");
  const jdError = errorFor("jobText");
  const formError = errorFor("form");

  return (
    <div className="flex flex-col gap-6">
      {busy && (
        <LoadingOverlay
          heading={
            phase === "uploading"
              ? "Uploading your resume"
              : "Your analysis is being prepared"
          }
          message={
            phase === "uploading"
              ? "Sending the PDF straight to private storage. Keep this tab open."
              : usingText
                ? "Scoring what you wrote against the job description. This can take up to a minute. Keep this tab open."
                : "Reading the PDF and scoring it against the job description. This can take up to a minute. Keep this tab open."
          }
          icon={phase === "uploading" ? "cloud_upload" : "target"}
          // Only the upload has real progress; the AI step just sweeps.
          {...(phase === "uploading" ? { progress } : {})}
          steps={
            usingText
              ? [
                  { label: "Reading what you wrote", state: "done" },
                  {
                    label: "Scoring it against the job description",
                    state: "active",
                  },
                ]
              : [
                  {
                    label: "Uploading the PDF",
                    state: phase === "uploading" ? "active" : "done",
                  },
                  {
                    label: "Reading the text out of it",
                    state: phase === "uploading" ? "waiting" : "done",
                  },
                  {
                    label: "Scoring it against the job description",
                    state: phase === "uploading" ? "waiting" : "active",
                  },
                ]
          }
        />
      )}

      {/* Step 1: the resume */}
      <section aria-labelledby="step-resume" className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-5">
        <StepHeading id="step-resume" number={1} title={usingText ? "Describe yourself" : "Upload your resume"} />

        <div
          className="inline-flex self-start p-1 rounded-lg bg-surface-container border border-outline-variant"
          role="group"
          aria-label="Resume source"
        >
          {(
            [
              ["pdf", "Upload a PDF", "upload_file"],
              ["text", "Paste text", "notes"],
            ] as const
          ).map(([value, label, icon]) => (
            <button
              key={value}
              type="button"
              aria-pressed={source === value}
              disabled={busy}
              onClick={() => {
                setSource(value);
                clearError("resume");
              }}
              className={`h-10 inline-flex items-center gap-2 px-4 rounded-md text-body-sm font-medium transition-colors disabled:opacity-40 ${
                source === value
                  ? "bg-white text-primary-container shadow-[0_1px_3px_rgba(12,43,46,0.12)]"
                  : "text-on-surface-variant hover:text-ink"
              }`}
            >
              <span aria-hidden className="material-symbols-outlined text-[18px]">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {usingText ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resume-text" className="text-body-sm font-medium text-ink">
              About you
            </label>
            <textarea
              id="resume-text"
              value={resumeText}
              rows={12}
              disabled={busy}
              aria-invalid={resumeError ? true : undefined}
              aria-describedby={resumeError ? "resume-error resume-help" : "resume-help"}
              placeholder="Paste your resume, or write about yourself: your roles and for how long, the tools you use, what you have built, your education, anything you are proud of."
              onChange={(event) => {
                setResumeText(event.target.value);
                clearError("resume");
              }}
              className={`${FIELD_CLASS} p-4 resize-y ${resumeError ? "!border-error" : "border-outline-variant"}`}
            />
            <div className="flex items-start justify-between gap-4">
              <p id="resume-help" className="text-body-sm text-on-surface-variant">
                The report is only as specific as what you write here.
              </p>
              <span className="text-body-sm text-on-surface-variant tabular-nums shrink-0">
                {resumeText.trim().length} / {MIN_PASTED_RESUME_CHARS} min
              </span>
            </div>
          </div>
        ) : file ? (
          <div className="flex items-center gap-4 rounded-xl border border-mint-line bg-mint p-4">
            <span aria-hidden className="w-11 h-11 shrink-0 rounded-lg bg-white flex items-center justify-center">
              <span className="material-symbols-outlined text-primary-fixed text-[22px]">picture_as_pdf</span>
            </span>
            <span className="flex flex-col min-w-0 flex-1">
              <span className="text-body-md font-medium text-ink break-all">{file.name}</span>
              <span className="text-body-sm text-on-surface-variant">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </span>
            </span>
            <button
              id="resume-browse"
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="h-11 shrink-0 px-4 rounded-lg border border-mint-line bg-white text-body-sm font-medium text-primary-container hover:border-surface-tint disabled:opacity-40 transition-colors"
            >
              Change
            </button>
          </div>
        ) : (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`rounded-xl border-2 border-dashed px-6 py-10 flex flex-col items-center gap-3 text-center transition-colors ${
              dragging
                ? "border-surface-tint bg-mint"
                : resumeError
                  ? "border-error bg-white"
                  : "border-outline bg-mint/50"
            } ${busy ? "opacity-60" : ""}`}
          >
            <span aria-hidden className="w-12 h-12 rounded-xl bg-white border border-mint-line flex items-center justify-center">
              <span className="material-symbols-outlined text-primary-fixed text-[24px]">upload_file</span>
            </span>
            <p className="text-body-md font-medium text-ink">
              {dragging ? "Drop it here" : "Drag and drop your PDF here"}
            </p>
            <p id="resume-help" className="text-body-sm text-on-surface-variant max-w-sm">
              PDF only, up to {MAX_MB} MB. It must contain text; a scanned image can&rsquo;t be read.
            </p>
            <button
              id="resume-browse"
              type="button"
              disabled={busy}
              aria-describedby={resumeError ? "resume-error resume-help" : "resume-help"}
              onClick={() => inputRef.current?.click()}
              className="mt-1 h-11 px-5 rounded-lg bg-primary text-on-primary text-body-sm font-medium btn-glow hover:bg-primary-fixed disabled:opacity-40 transition-colors"
            >
              Browse files
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          tabIndex={-1}
          aria-hidden
          className="sr-only"
          onChange={(event) => {
            pick(event.target.files?.[0]);
            // Reset so picking the same file again still fires onChange.
            event.target.value = "";
          }}
        />

        <FieldError id="resume-error" message={resumeError} />
      </section>

      {/* Step 2: the job */}
      <section aria-labelledby="step-job" className="glass-panel rounded-xl p-5 md:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <StepHeading
            id="step-job"
            number={2}
            title={pickingSaved ? "Reuse a saved job description" : "Add the job description"}
          />

          {savedJobDescriptions.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const next = !pickingSaved;
                setPickingSaved(next);
                setJdChoice(next ? savedJobDescriptions[0].id : NEW_JD);
                setProblem(null);
              }}
              className="h-11 flex items-center gap-2 px-4 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container disabled:opacity-40 transition-colors"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">
                {pickingSaved ? "edit_note" : "history"}
              </span>
              {pickingSaved
                ? "Paste a new one"
                : `Use a saved one (${savedJobDescriptions.length})`}
            </button>
          )}
        </div>

        {/* A list, not a <select>, so each JD's preview line is visible. */}
        {pickingSaved && (
          <fieldset className="min-w-0">
            <legend className="sr-only">Saved job descriptions</legend>
            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
              {savedJobDescriptions.map((jd) => {
                const selected = jdChoice === jd.id;
                return (
                  <label
                    key={jd.id}
                    className={`cursor-pointer rounded-xl border p-4 flex items-start gap-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-surface-tint ${
                      selected
                        ? "border-surface-tint bg-mint"
                        : "border-outline-variant bg-white hover:border-mint-line hover:bg-surface-container"
                    } ${busy ? "opacity-40 pointer-events-none" : ""}`}
                  >
                    <input
                      type="radio"
                      name="saved-jd"
                      value={jd.id}
                      checked={selected}
                      disabled={busy}
                      onChange={() => setJdChoice(jd.id)}
                      className="mt-1 w-4 h-4 shrink-0 accent-[#0F9A95]"
                    />
                    <span className="flex flex-col gap-1 min-w-0">
                      <span className="text-body-md font-medium text-ink">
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
        )}

        {usingNewJd && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="job-title" className="text-body-sm font-medium text-ink">
                  Role title
                </label>
                <input
                  id="job-title"
                  value={jobTitle}
                  disabled={busy}
                  autoComplete="off"
                  aria-invalid={titleError ? true : undefined}
                  aria-describedby={titleError ? "job-title-error" : undefined}
                  placeholder="e.g. Senior Backend Engineer"
                  onChange={(event) => {
                    setJobTitle(event.target.value);
                    clearError("jobTitle");
                  }}
                  className={`${FIELD_CLASS} h-12 px-4 ${titleError ? "!border-error" : "border-outline-variant"}`}
                />
                <FieldError id="job-title-error" message={titleError} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="job-company" className="text-body-sm font-medium text-ink">
                  Company <span className="font-normal text-on-surface-variant">(optional)</span>
                </label>
                <input
                  id="job-company"
                  value={jobCompany}
                  disabled={busy}
                  autoComplete="organization"
                  placeholder="e.g. Acme Corp"
                  onChange={(event) => setJobCompany(event.target.value)}
                  className={`${FIELD_CLASS} h-12 px-4 border-outline-variant`}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="job-text" className="text-body-sm font-medium text-ink">
                Job description
              </label>
              <textarea
                id="job-text"
                value={jobText}
                rows={10}
                disabled={busy}
                aria-invalid={jdError ? true : undefined}
                aria-describedby={jdError ? "job-text-error" : undefined}
                placeholder="Paste the full job description: responsibilities, requirements and anything else listed."
                onChange={(event) => {
                  setJobText(event.target.value);
                  clearError("jobText");
                }}
                className={`${FIELD_CLASS} p-4 resize-y ${jdError ? "!border-error" : "border-outline-variant"}`}
              />
              <FieldError id="job-text-error" message={jdError} />
            </div>
          </div>
        )}
      </section>

      {formError && (
        <p
          role="alert"
          className="text-body-sm text-error bg-error/10 border border-error/30 rounded-lg px-4 py-3 flex items-start gap-2"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
          {formError}
        </p>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-body-sm text-on-surface-variant flex items-center gap-2">
          <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">lock</span>
          {usingText
            ? "Nothing is uploaded. Only the text you wrote is scored."
            : "Your file is stored privately. Only you can open it."}
        </p>
        <button
          type="button"
          onClick={run}
          disabled={busy}
          className="h-12 px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow text-body-md hover:bg-primary-fixed disabled:opacity-60 disabled:cursor-wait transition-colors"
        >
          {phase === "uploading"
            ? "Uploading…"
            : phase === "analyzing"
              ? "Analysing…"
              : "Analyse resume"}
        </button>
      </div>
    </div>
  );
}

function StepHeading({ id, number, title }: { id: string; number: number; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="w-8 h-8 shrink-0 rounded-full bg-mint border border-mint-line text-primary-container text-body-sm font-semibold flex items-center justify-center"
      >
        {number}
      </span>
      <h2 id={id} className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
        <span className="sr-only">Step {number}: </span>
        {title}
      </h2>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-body-sm text-error flex items-start gap-1.5">
      <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
      {message}
    </p>
  );
}

// The SDK hides the real error, so map it to a helpful message.
function uploadMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (/client token/i.test(message)) {
    return (
      "Could not start the upload. Your session may have expired, so reload the " +
      "page and sign in again. If it keeps happening, try again later."
    );
  }
  return message || "The upload failed. Check your connection and try again.";
}
