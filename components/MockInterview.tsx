"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  answerInterviewAction,
  finishInterviewAction,
} from "@/app/dashboard/interview/actions";
import ConfirmDialog from "@/components/ConfirmDialog";
import { LoadingOverlay } from "@/components/LoadingScreen";
import { useVoiceInput } from "@/components/useVoiceInput";
import { MAX_ANSWER_CHARS, type TurnKind } from "@/lib/mock-interview";

export type ChatMessage = {
  role: "interviewer" | "candidate";
  content: string;
  kind?: TurnKind;
};

const READ_ALOUD_KEY = "mock-interview:read-aloud";

export default function MockInterview({
  interviewId,
  role,
  questionCount,
  initialMessages,
}: {
  interviewId: string;
  role: string;
  questionCount: number;
  initialMessages: ChatMessage[];
}) {
  const router = useRouter();

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [answer, setAnswer] = useState("");
  const [sending, setSending] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [confirmEnd, setConfirmEnd] = useState(false);

  const [ttsSupported, setTtsSupported] = useState(false);
  const [readAloud, setReadAloud] = useState(false);

  // Text typed before the mic started; voice text is appended after it.
  const voiceBaseRef = useRef("");
  const voice = useVoiceInput({
    onTranscript: (text) =>
      setAnswer(`${voiceBaseRef.current} ${text}`.trim().slice(0, MAX_ANSWER_CHARS)),
    onError: setError,
  });

  const readAloudRef = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoFinishStarted = useRef(false);

  const last = messages[messages.length - 1];
  const done = last?.role === "interviewer" && last.kind === "closing";
  const answered = messages.filter((m) => m.role === "candidate").length;
  const asked = messages.filter((m) => m.role === "interviewer" && m.kind === "question").length;
  const busy = sending || finishing;
  const voiceBusy = voice.active || voice.pending > 0;

  useEffect(() => {
    setTtsSupported("speechSynthesis" in window);
    try {
      const stored = window.localStorage.getItem(READ_ALOUD_KEY) === "1";
      readAloudRef.current = stored;
      setReadAloud(stored);
    } catch {
      // Storage blocked (private mode); default off.
    }
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Skip the first render so the page doesn't jump on load.
  const seenCount = useRef(initialMessages.length);
  useEffect(() => {
    if (messages.length === seenCount.current && !sending) return;
    seenCount.current = messages.length;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, sending]);

  // Tell screen-reader users when the mic turns on and off.
  const wasRecording = useRef(false);
  useEffect(() => {
    if (voice.active === wasRecording.current) return;
    wasRecording.current = voice.active;
    setAnnouncement(voice.active ? "Recording. Speak your answer." : "Recording stopped.");
  }, [voice.active]);

  // An interview that reached its closing line but was never scored.
  useEffect(() => {
    if (done && !autoFinishStarted.current) {
      autoFinishStarted.current = true;
      void finish();
    }
    // finish() only reads stable values; running it once is the point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  function speak(text: string) {
    if (!readAloudRef.current || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  }

  function toggleReadAloud() {
    const next = !readAloud;
    readAloudRef.current = next;
    setReadAloud(next);
    try {
      window.localStorage.setItem(READ_ALOUD_KEY, next ? "1" : "0");
    } catch {
      // Preference just won't persist.
    }
    if (!next) window.speechSynthesis?.cancel();
    else if (last?.role === "interviewer") speak(last.content);
  }

  function toggleVoice() {
    if (voice.active) return voice.stop();
    voiceBaseRef.current = answer.trim();
    setError(null);
    voice.start();
  }

  async function send() {
    const content = answer.trim();
    if (!content || busy || done) return;
    if (content.length > MAX_ANSWER_CHARS) {
      setError("That answer is too long. Tighten it up, as you would in a real interview.");
      return;
    }

    voice.discard();
    setError(null);
    setSending(true);
    setAnswer("");
    setMessages((current) => [...current, { role: "candidate", content }]);

    const rollback = (message: string) => {
      setMessages((current) => current.slice(0, -1));
      setAnswer(content);
      setError(message);
    };

    try {
      const result = await answerInterviewAction(interviewId, content);
      if (!result.ok) {
        rollback(result.error);
        return;
      }
      setMessages((current) => [
        ...current,
        { role: "interviewer", content: result.message.content, kind: result.message.kind },
      ]);
      setAnnouncement(`Interviewer: ${result.message.content}`);
      speak(result.message.content);
    } catch {
      rollback("Could not reach the server. Check your connection and send again.");
    } finally {
      setSending(false);
      // Refocusing on touch screens pops the keyboard over the new question.
      if (window.matchMedia("(pointer: fine)").matches) textareaRef.current?.focus();
    }
  }

  async function finish() {
    voice.discard();
    setError(null);
    setFinishing(true);
    try {
      const result = await finishInterviewAction(interviewId);
      if (!result.ok) {
        setError(result.error);
        setFinishing(false);
        return;
      }
      // The page re-renders as the scorecard; this component unmounts.
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setFinishing(false);
    }
  }

  function endEarly() {
    if (!answered) {
      setError("Answer at least one question first. There is nothing to score yet.");
      return;
    }
    // Ending before the last question deserves a second look.
    if (!done && answered < questionCount) {
      setConfirmEnd(true);
      return;
    }
    void finish();
  }

  const questionNumber = Math.max(1, Math.min(asked, questionCount));

  return (
    <div className="flex flex-col gap-6">
      <ConfirmDialog
        open={confirmEnd}
        icon="flag"
        title="End the interview now?"
        body={`You have answered ${answered} of ${questionCount} questions. Your scorecard will cover only those.`}
        confirmLabel="End and get scorecard"
        cancelLabel="Keep going"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          void finish();
        }}
      />

      {finishing && (
        <LoadingOverlay
          heading="Scoring your interview"
          message="Going through every answer. This can take up to a minute. Keep this tab open."
          icon="grading"
          steps={[
            { label: "Collecting your answers", state: "done" },
            { label: "Writing the scorecard", state: "active" },
          ]}
        />
      )}

      <header className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0 flex flex-col gap-1">
            <p className="text-body-sm font-medium text-primary-fixed">
              {done ? "Interview finished" : `Question ${questionNumber} of ${questionCount}`}
            </p>
            <h1 className="font-display text-[28px] md:text-[34px] leading-tight tracking-[-0.03em] text-ink break-words">
              {role}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {ttsSupported && (
              <button
                type="button"
                aria-pressed={readAloud}
                onClick={toggleReadAloud}
                className={`h-11 flex items-center gap-2 px-3.5 rounded-lg border text-body-sm font-medium transition-colors ${
                  readAloud
                    ? "border-surface-tint text-primary-container bg-mint"
                    : "border-outline-variant bg-white text-ink hover:bg-surface-container"
                }`}
              >
                <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">
                  {readAloud ? "volume_up" : "volume_off"}
                </span>
                Read questions aloud
              </button>
            )}
            <button
              type="button"
              onClick={endEarly}
              disabled={busy}
              className="h-11 flex items-center gap-2 px-3.5 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container disabled:opacity-40 transition-colors"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">
                flag
              </span>
              End and get scorecard
            </button>
          </div>
        </div>
        {/* Interview progress */}
        <div className="h-1.5 rounded-full bg-mint overflow-hidden" aria-hidden>
          <div
            className="h-full bg-surface-tint rounded-full transition-[width] duration-500"
            style={{ width: `${done ? 100 : Math.round((Math.min(answered, questionCount) / questionCount) * 100)}%` }}
          />
        </div>
      </header>

      <div className="rounded-2xl bg-mint border border-mint-line p-3 sm:p-5">
        <ol className="flex flex-col gap-3" aria-label="Interview transcript">
          {messages.map((message, index) => (
            <li
              key={index}
              className={`flex ${message.role === "candidate" ? "justify-end" : "justify-start"}`}
            >
              <Bubble message={message} />
            </li>
          ))}
          {sending && (
            <li className="flex justify-start">
              <div
                role="status"
                className="rounded-xl rounded-bl-sm bg-white border border-[#E2ECEB] px-4 py-3 flex items-center gap-2.5 text-body-sm text-on-surface-variant"
              >
                <span aria-hidden className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-surface-tint animate-pulse" />
                  <span className="w-1.5 h-1.5 rounded-full bg-surface-tint animate-pulse [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-surface-tint animate-pulse [animation-delay:300ms]" />
                </span>
                Interviewer is thinking…
              </div>
            </li>
          )}
        </ol>
        <div ref={endRef} />
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {done ? (
        !finishing && (
          <div className="glass-panel rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <p className="text-body-md font-medium text-ink">That&rsquo;s the end of the interview</p>
              <p className="text-body-sm text-on-surface-variant">
                Get your scorecard to see how each answer landed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void finish()}
              className="h-12 shrink-0 px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow text-body-md hover:bg-primary-fixed transition-colors"
            >
              Get my scorecard
            </button>
          </div>
        )
      ) : (
        // Sticky so the answer box stays in reach while the transcript grows.
        <div className="sticky bottom-0 z-10 -mx-margin-mobile px-margin-mobile md:mx-0 md:px-0 pb-4 pt-2 bg-gradient-to-t from-background via-background to-background/0">
          <div className="glass-panel rounded-xl p-3 sm:p-4 flex flex-col gap-3 shadow-[0_8px_24px_rgba(12,43,46,0.08)]">
            <label htmlFor="interview-answer" className="text-body-sm font-medium text-ink">
              Your answer
            </label>
            <textarea
              id="interview-answer"
              ref={textareaRef}
              value={answer}
              rows={4}
              maxLength={MAX_ANSWER_CHARS}
              disabled={busy}
              readOnly={voice.active}
              aria-describedby={error ? "interview-answer-error interview-answer-hint" : "interview-answer-hint"}
              aria-invalid={error ? true : undefined}
              placeholder={voice.active ? "Listening… start speaking." : "Answer as you would out loud, or press Speak."}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  void send();
                }
              }}
              className="w-full bg-white border border-outline-variant focus:border-surface-tint focus:outline-none rounded-lg p-3.5 text-body-md text-on-surface placeholder:text-outline resize-y transition-colors disabled:opacity-60"
            />
            <p id="interview-answer-hint" className="text-body-sm text-on-surface-variant">
              {voice.supported === false
                ? "This browser can’t record audio, so type your answer instead. "
                : voice.active && voice.mode === "phrases"
                  ? "Text appears after each short pause. "
                  : voice.active
                    ? "Press Stop when you’re done, then edit if needed. "
                    : ""}
              <span className="hidden md:inline">Ctrl+Enter (⌘+Enter on Mac) to send.</span>
            </p>

            {error && (
              <p id="interview-answer-error" role="alert" className="text-body-sm text-error flex items-start gap-1.5">
                <span aria-hidden className="material-symbols-outlined text-[18px] mt-px">error</span>
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-3">
              {voice.supported !== false ? (
                <button
                  type="button"
                  onClick={toggleVoice}
                  disabled={busy || voice.supported === null || (!voice.active && voice.pending > 0)}
                  aria-pressed={voice.active}
                  className={`h-11 flex items-center gap-2 px-4 rounded-lg border text-body-sm font-medium transition-colors disabled:opacity-40 ${
                    voice.active
                      ? "border-surface-tint text-primary-container bg-mint"
                      : "border-outline-variant bg-white text-ink hover:bg-surface-container"
                  }`}
                >
                  {voice.active ? (
                    <span aria-hidden className="relative flex w-2.5 h-2.5">
                      <span className="absolute inset-0 rounded-full bg-surface-tint opacity-60 animate-ping motion-reduce:animate-none" />
                      <span className="relative w-2.5 h-2.5 rounded-full bg-surface-tint" />
                    </span>
                  ) : (
                    <span aria-hidden className="material-symbols-outlined text-[20px] text-primary-fixed">
                      {voice.pending ? "hourglass_top" : "mic"}
                    </span>
                  )}
                  <span className="tabular-nums">
                    {voice.active
                      ? `Stop recording · ${formatSeconds(voice.seconds)} / ${formatSeconds(voice.maxSeconds)}`
                      : voice.pending
                        ? "Finishing…"
                        : "Speak"}
                  </span>
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => void send()}
                disabled={busy || voiceBusy || !answer.trim()}
                className="h-11 flex items-center gap-2 px-5 rounded-lg bg-primary text-on-primary font-medium btn-glow text-body-md hover:bg-primary-fixed disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {sending ? "Sending…" : "Send"}
                <span aria-hidden className="material-symbols-outlined text-[20px]">
                  send
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {done && error && (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const interviewer = message.role === "interviewer";
  return (
    <div
      className={`max-w-[90%] md:max-w-[75%] rounded-xl px-4 py-3.5 flex flex-col gap-1 ${
        interviewer
          ? "rounded-bl-sm bg-white border border-[#E2ECEB] text-ink shadow-[0_1px_2px_rgba(12,43,46,0.04)]"
          : "rounded-br-sm bg-primary-container text-mint"
      }`}
    >
      <span className={`text-[12px] font-semibold ${interviewer ? "text-primary-fixed" : "text-teal-glow"}`}>
        {interviewer ? (message.kind === "follow_up" ? "AI interviewer · follow-up" : "AI interviewer") : "You"}
      </span>
      <p className="text-body-md whitespace-pre-wrap break-words">{message.content}</p>
    </div>
  );
}

function formatSeconds(total: number) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
