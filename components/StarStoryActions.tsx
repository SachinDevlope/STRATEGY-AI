"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { deleteStarStoryAction } from "@/app/dashboard/star/actions";
import ConfirmDialog from "@/components/ConfirmDialog";

export function CopyAnswerButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  // "Copied" goes back to "Copy" after a moment, so it can be pressed again.
  useEffect(() => {
    if (state !== "copied") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      // Missing on insecure origins and some older browsers.
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
      <button
        type="button"
        onClick={copy}
        className={`h-11 inline-flex items-center gap-2 px-4 rounded-lg border text-body-sm font-medium transition-colors ${
          state === "copied"
            ? "border-surface-tint bg-mint text-primary-container"
            : "border-outline-variant bg-white text-ink hover:bg-surface-container"
        }`}
      >
        <span aria-hidden className="material-symbols-outlined text-[18px] text-primary-fixed">
          {state === "copied" ? "check" : "content_copy"}
        </span>
        {state === "copied" ? "Copied" : "Copy answer"}
      </button>
      <span role="status" className="text-body-sm text-on-surface-variant">
        {state === "copied" && <span className="sr-only">Answer copied to the clipboard.</span>}
        {state === "failed" && "Copy failed. Select the text and copy it manually."}
      </span>
    </div>
  );
}

export function DeleteStoryButton({ storyId }: { storyId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    setConfirming(false);
    setBusy(true);
    setError(null);
    try {
      const result = await deleteStarStoryAction(storyId);
      if (!result.ok) {
        setError(result.error);
        setBusy(false);
        return;
      }
      router.push("/dashboard/star");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <ConfirmDialog
        open={confirming}
        tone="danger"
        icon="delete"
        title="Delete this story?"
        body="The story and its feedback are removed for good. This can’t be undone."
        confirmLabel="Delete story"
        onCancel={() => setConfirming(false)}
        onConfirm={() => void remove()}
      />
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={busy}
        className="self-start h-11 inline-flex items-center gap-2 px-3 -ml-3 rounded-lg text-body-sm font-medium text-error hover:bg-error-container disabled:opacity-60 disabled:cursor-wait transition-colors"
      >
        <span aria-hidden className="material-symbols-outlined text-[18px]">delete</span>
        {busy ? "Deleting…" : "Delete this story"}
      </button>
      {error && (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
