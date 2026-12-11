"use client";

import { useEffect } from "react";

// Last resort when the root layout itself fails. It replaces the whole
// document, so Tailwind, fonts and the navbar may be missing: inline styles only.
export default function GlobalError({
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
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
          background: "#F6F9F9",
          color: "#0C2B2E",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
        }}
      >
        <main
          style={{
            maxWidth: 440,
            width: "100%",
            background: "#FFFFFF",
            border: "1px solid #E2ECEB",
            borderRadius: 24,
            padding: 40,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em", margin: "0 0 8px" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#4A5F62", lineHeight: 1.5, margin: "0 0 24px" }}>
            Strategy-AI couldn&rsquo;t load. Try again in a moment; your saved work is safe.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              height: 48,
              padding: "0 24px",
              borderRadius: 8,
              border: 0,
              background: "#0A4A4F",
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error.digest ? (
            <p style={{ color: "#4A5F62", fontSize: 13, margin: "16px 0 0" }}>
              Error reference: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
