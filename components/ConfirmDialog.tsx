"use client";

import { useEffect, useId, useRef } from "react";

/**
 * Styled replacement for window.confirm. Built on <dialog>, so the browser
 * handles the focus trap, Escape to close and hiding the page behind it.
 */
export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "primary",
  icon,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger" for actions that can't be undone. */
  tone?: "primary" | "danger";
  /** Material Symbols name. */
  icon?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const danger = tone === "danger";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      // Escape fires "cancel"; keep React state in step with the browser.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      // A click on the backdrop lands on the <dialog> itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
      className="m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-[#E2ECEB] bg-white p-0 text-ink shadow-[0_24px_60px_rgba(12,43,46,0.18)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6 flex flex-col gap-5">
        <div className="flex items-start gap-4">
          {icon ? (
            <span
              aria-hidden
              className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${
                danger ? "bg-error-container" : "bg-mint"
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] ${danger ? "text-error" : "text-primary-fixed"}`}>
                {icon}
              </span>
            </span>
          ) : null}
          <div className="flex flex-col gap-1.5 pt-1">
            <h2 id={titleId} className="font-display text-[20px] leading-tight tracking-[-0.01em] text-ink">
              {title}
            </h2>
            <div id={bodyId} className="text-body-md text-on-surface-variant">
              {body}
            </div>
          </div>
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          {/* Focused first, so Enter never confirms by accident. */}
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="h-11 px-5 rounded-lg border border-outline-variant bg-white text-body-sm font-medium text-ink hover:bg-surface-container transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-11 px-5 rounded-lg text-body-sm font-medium text-white transition-colors ${
              danger ? "bg-error hover:bg-[#912018]" : "bg-primary btn-glow hover:bg-primary-fixed"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
