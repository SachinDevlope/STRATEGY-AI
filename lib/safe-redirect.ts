/**
 * Keeps post-login redirects on this site: only same-origin paths like
 * "/dashboard/star" are allowed; anything else falls back.
 */
export function safeCallbackUrl(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || !value) return fallback;
  // Absolute URLs on our own origin arrive from Auth.js redirects.
  let path = value;
  try {
    const url = new URL(value, "http://local.invalid");
    if (url.origin !== "http://local.invalid") {
      const site = process.env.AUTH_URL ?? process.env.NEXTAUTH_URL;
      const sameOrigin =
        (site && url.origin === new URL(site).origin) ||
        url.hostname === "localhost";
      if (!sameOrigin) return fallback;
    }
    path = url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}
