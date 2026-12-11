import { afterEach, describe, expect, it, vi } from "vitest";
import { safeCallbackUrl } from "@/lib/safe-redirect";

describe("safeCallbackUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps same-site paths, with their query and hash", () => {
    expect(safeCallbackUrl("/dashboard/star")).toBe("/dashboard/star");
    expect(safeCallbackUrl("/dashboard/star?from=abc#top")).toBe("/dashboard/star?from=abc#top");
  });

  it("falls back when the value is missing or not a string", () => {
    expect(safeCallbackUrl(undefined)).toBe("/dashboard");
    expect(safeCallbackUrl(null)).toBe("/dashboard");
    expect(safeCallbackUrl("")).toBe("/dashboard");
    expect(safeCallbackUrl(42)).toBe("/dashboard");
    expect(safeCallbackUrl(["/dashboard/star"])).toBe("/dashboard");
  });

  it("uses a custom fallback", () => {
    expect(safeCallbackUrl("https://evil.example", "/")).toBe("/");
  });

  it("rejects other sites", () => {
    expect(safeCallbackUrl("https://evil.example/dashboard")).toBe("/dashboard");
    expect(safeCallbackUrl("http://evil.example")).toBe("/dashboard");
  });

  it("rejects protocol-relative and backslash tricks", () => {
    expect(safeCallbackUrl("//evil.example")).toBe("/dashboard");
    expect(safeCallbackUrl("//evil.example/dashboard")).toBe("/dashboard");
    expect(safeCallbackUrl("/\\evil.example")).toBe("/dashboard");
    expect(safeCallbackUrl("\\\\evil.example")).toBe("/dashboard");
  });

  it("rejects non-http schemes", () => {
    expect(safeCallbackUrl("javascript:alert(1)")).toBe("/dashboard");
    expect(safeCallbackUrl("data:text/html,<script>alert(1)</script>")).toBe("/dashboard");
  });

  it("turns an absolute URL on this site into a path", () => {
    vi.stubEnv("AUTH_URL", "https://strategy-ai.example");
    expect(safeCallbackUrl("https://strategy-ai.example/dashboard/interview?x=1")).toBe(
      "/dashboard/interview?x=1"
    );
  });

  it("accepts localhost URLs during development", () => {
    expect(safeCallbackUrl("http://localhost:3000/dashboard/star")).toBe("/dashboard/star");
  });
});
