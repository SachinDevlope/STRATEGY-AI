import { describe, expect, it } from "vitest";
import { signInEmail, SIGN_IN_LINK_MINUTES } from "@/lib/email";

describe("signInEmail", () => {
  const url = "https://strategy-ai-lac.vercel.app/api/auth/callback/nodemailer?token=abc&email=a%40b.com";

  it("puts the link in both the text and the HTML version", () => {
    const mail = signInEmail(url);
    expect(mail.text).toContain(url);
    // & is escaped in HTML attributes and text.
    expect(mail.html).toContain(url.replace(/&/g, "&#38;"));
    expect(mail.text).toContain(`${SIGN_IN_LINK_MINUTES} minutes`);
  });

  it("escapes markup in the URL so it can't break out of the attribute", () => {
    const mail = signInEmail('https://x.test/?a="><script>alert(1)</script>');
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain('"><');
  });
});
