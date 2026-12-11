// Facts the Privacy Policy and Terms rely on. Change them here, not in the pages,
// and bump LEGAL_UPDATED whenever the wording of either page changes.

/** Where users send privacy requests, deletion requests and grievances. */
export const CONTACT_EMAIL = "sachin.devlope@gmail.com";

/**
 * Who runs Strategy-AI. Strategy-AI is run by an individual; add the full name
 * here to show it on both pages (leave empty to omit it).
 */
export const OPERATOR_NAME = "";

/** Minimum age to use the service. Under 18 also needs a parent's consent. */
export const MIN_AGE = 16;

/** Shown as "Last updated" on both pages. */
export const LEGAL_UPDATED = "11 December 2026";

/** How long we take to act on a privacy request. */
export const RESPONSE_DAYS = 30;

export const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
] as const;

/** "Strategy-AI (run by Jane Doe)" or just "Strategy-AI". */
export function operatorLabel(): string {
  return OPERATOR_NAME ? `Strategy-AI (run by ${OPERATOR_NAME})` : "Strategy-AI";
}
