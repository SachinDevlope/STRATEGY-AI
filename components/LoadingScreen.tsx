"use client";

import { useEffect, useRef } from "react";
import { lockBodyScroll } from "@/lib/scroll-lock";

export type LoadingStep = {
  label: string;
  /** "done" ticks, "active" spins, "waiting" stays dim. */
  state: "done" | "active" | "waiting";
};

export type LoadingScreenProps = {
  heading?: string;
  message?: string;
  /** Material Symbols name shown in the centre tile. */
  icon?: string;
  steps?: LoadingStep[];
  /** 0–100. Omit to show a sweeping bar instead of a fake percentage. */
  progress?: number;
  /** h1 when the card is the whole page (route loading), h2 inside an overlay. */
  headingLevel?: 1 | 2;
};

const DEFAULT_HEADING = "Loading";

/** Calm loading card for slow work (AI runs, uploads, route changes). */
export default function LoadingScreen({
  heading = DEFAULT_HEADING,
  message,
  icon = "hourglass_top",
  steps,
  progress,
  headingLevel = 2,
}: LoadingScreenProps) {
  const measured = typeof progress === "number";
  const percent = clamp(progress);
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full max-w-md glass-panel rounded-2xl shadow-[0_16px_40px_rgba(12,43,46,0.08)] px-6 py-10 md:px-10 md:py-12 flex flex-col items-center text-center gap-6"
    >
      {/* Icon tile with a thin spinning ring around it */}
      <div className="relative w-20 h-20 flex items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full border-2 border-mint-line border-t-surface-tint animate-spin-slow"
        />
        <span className="w-14 h-14 rounded-full bg-mint flex items-center justify-center">
          <span aria-hidden className="material-symbols-outlined text-[28px] text-primary-fixed">
            {icon}
          </span>
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <Heading className="font-display text-[24px] md:text-[28px] leading-tight tracking-[-0.02em] text-ink">
          {heading}
        </Heading>
        {message ? (
          <p className="text-body-md text-on-surface-variant">{message}</p>
        ) : null}
      </div>

      {/* Sweeps when progress is unknown; a static bar looks frozen. */}
      <div className="w-full flex flex-col gap-1.5">
        <div
          className="h-1.5 rounded-full bg-mint overflow-hidden"
          {...(measured
            ? {
                role: "progressbar",
                "aria-label": "Upload progress",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": Math.round(percent),
              }
            : { "aria-hidden": true })}
        >
          <div
            className={`h-full bg-surface-tint rounded-full ${
              measured ? "transition-[width] duration-300" : "loading-bar-indeterminate"
            }`}
            {...(measured ? { style: { width: `${percent}%` } } : {})}
          />
        </div>
        {measured && (
          <span className="text-body-sm tabular-nums text-on-surface-variant self-end">
            {Math.round(percent)}%
          </span>
        )}
      </div>

      {steps && steps.length > 0 && (
        <ol className="w-full flex flex-col gap-2.5 text-left border-t border-outline-variant pt-5">
          {steps.map((step) => (
            <li
              key={step.label}
              className={`flex items-center gap-3 text-body-sm ${
                step.state === "waiting" ? "text-on-surface-variant" : "text-ink"
              }`}
            >
              <span
                aria-hidden
                className={`material-symbols-outlined text-[20px] shrink-0 ${
                  step.state === "waiting"
                    ? "text-outline"
                    : step.state === "active"
                      ? "text-surface-tint animate-spin-slow"
                      : "text-surface-tint"
                }`}
              >
                {step.state === "done"
                  ? "check_circle"
                  : step.state === "active"
                    ? "progress_activity"
                    : "radio_button_unchecked"}
              </span>
              <span>
                {step.label}
                <span className="sr-only">
                  {step.state === "done" ? " (done)" : step.state === "active" ? " (in progress)" : " (waiting)"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Full-screen overlay version, for client actions that block the page. */
export function LoadingOverlay(props: LoadingScreenProps) {
  // Stop the page behind from scrolling.
  useEffect(() => lockBodyScroll(), []);

  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => dialogRef.current?.focus(), []);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={props.heading ?? DEFAULT_HEADING}
      tabIndex={-1}
      className="fixed inset-0 outline-none z-[100] flex items-center justify-center overflow-y-auto bg-background/90 backdrop-blur-sm px-margin-mobile md:px-margin-desktop py-10"
    >
      <LoadingScreen {...props} />
    </div>
  );
}

/** Route version for loading.tsx; pads for the fixed navbar. */
export function LoadingPage(props: LoadingScreenProps) {
  return (
    <main className="flex-grow pt-[104px] pb-16 px-margin-mobile md:px-margin-desktop flex items-start md:items-center justify-center min-h-[70vh]">
      <LoadingScreen headingLevel={1} {...props} />
    </main>
  );
}

function clamp(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
