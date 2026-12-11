"use client";

import Link from "next/link";
import { useEffect } from "react";

// Shown when a page throws (database down, AI service failing, a bug).
// The root layout still renders, so the navbar stays.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex-grow flex items-center justify-center px-margin-mobile md:px-margin-desktop pt-[104px] pb-24">
      <div className="glass-panel rounded-2xl w-full max-w-lg p-8 md:p-12 flex flex-col items-center text-center gap-5">
        <span aria-hidden className="w-12 h-12 rounded-xl bg-error-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[24px] text-error">error</span>
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[30px] md:text-[34px] leading-tight tracking-[-0.03em] text-ink">
            Something went wrong
          </h1>
          <p className="text-body-md text-on-surface-variant">
            This page couldn&rsquo;t load. It&rsquo;s usually a brief problem on our side, so
            try again in a moment. Your saved work is safe.
          </p>
          {error.digest ? (
            <p className="text-body-sm text-on-surface-variant">
              Error reference: <span className="font-mono">{error.digest}</span>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={reset}
            className="h-12 inline-flex items-center justify-center gap-2 px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow hover:bg-primary-fixed transition-colors"
          >
            <span aria-hidden className="material-symbols-outlined text-[20px]">refresh</span>
            Try again
          </button>
          <Link
            href="/dashboard"
            className="h-12 inline-flex items-center justify-center px-6 rounded-lg border border-outline-variant bg-white text-ink font-medium hover:bg-surface-container transition-colors"
          >
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
