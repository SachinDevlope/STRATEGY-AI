import { createTransport, type Transporter } from "nodemailer";
import { BRAND_NAME as BRAND } from "@/lib/brand";

/**
 * Outgoing email through Gmail SMTP. Needs EMAIL_SERVER_USER (the Gmail
 * address) and EMAIL_SERVER_PASSWORD (a Google app password, not the account
 * password). Without them, email sign-in is hidden and nothing is sent.
 */

export function emailConfigured(): boolean {
  return Boolean(process.env.EMAIL_SERVER_USER && process.env.EMAIL_SERVER_PASSWORD);
}

export function emailServer() {
  return {
    host: process.env.EMAIL_SERVER_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_SERVER_PORT) || 465,
    secure: (Number(process.env.EMAIL_SERVER_PORT) || 465) === 465,
    auth: {
      user: process.env.EMAIL_SERVER_USER ?? "",
      pass: process.env.EMAIL_SERVER_PASSWORD ?? "",
    },
  };
}

export function emailFrom(): string {
  return process.env.EMAIL_FROM || `${BRAND} <${process.env.EMAIL_SERVER_USER ?? ""}>`;
}

let transport: Transporter | undefined;

function transporter(): Transporter {
  transport ??= createTransport(emailServer());
  return transport;
}

/** Minutes a sign-in link stays valid. */
export const SIGN_IN_LINK_MINUTES = 15;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

/** The sign-in link email. Plain layout with inline styles, which every mail client supports. */
export function signInEmail(url: string) {
  const subject = `Your ${BRAND} sign-in link`;
  const text = [
    `Sign in to ${BRAND}:`,
    url,
    "",
    `The link works once and expires in ${SIGN_IN_LINK_MINUTES} minutes.`,
    "If you didn't ask for it, ignore this email; nobody can sign in without the link.",
  ].join("\n");

  const href = escapeHtml(url);
  const html = `<!doctype html>
<html><body style="margin:0;background:#F4FAF9;font-family:Arial,Helvetica,sans-serif;color:#0C2B2E">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #E2ECEB;border-radius:16px;padding:32px">
        <tr><td style="font-size:20px;font-weight:bold;color:#0A4A4F">${escapeHtml(BRAND)}</td></tr>
        <tr><td style="padding-top:20px;font-size:16px;line-height:24px">Click the button to sign in. The link works once and expires in ${SIGN_IN_LINK_MINUTES} minutes.</td></tr>
        <tr><td style="padding:24px 0">
          <a href="${href}" style="display:inline-block;background:#0A4A4F;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:14px 24px;border-radius:10px">Sign in to ${escapeHtml(BRAND)}</a>
        </td></tr>
        <tr><td style="font-size:13px;line-height:20px;color:#4A6366">If the button doesn't work, paste this link into your browser:<br><a href="${href}" style="color:#0A4A4F;word-break:break-all">${href}</a></td></tr>
        <tr><td style="padding-top:20px;font-size:13px;line-height:20px;color:#4A6366">If you didn't ask for this email, ignore it. Nobody can sign in without the link.</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { subject, text, html };
}

export async function sendSignInEmail(to: string, url: string) {
  const { subject, text, html } = signInEmail(url);
  const result = await transporter().sendMail({ to, from: emailFrom(), subject, text, html });
  const failed = [...(result.rejected ?? []), ...(result.pending ?? [])].filter(Boolean);
  if (failed.length) throw new Error(`The sign-in email was not accepted for ${failed.length} recipient(s).`);
}
