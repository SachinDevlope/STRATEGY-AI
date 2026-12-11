import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { MailLink, type LegalSection } from "@/components/LegalPage";
import { MIN_AGE, RESPONSE_DAYS, operatorLabel } from "@/lib/legal";
import { RETENTION } from "@/lib/retention";

export const metadata: Metadata = {
  title: "Privacy Policy — Strategy-AI",
  description: "What Strategy-AI collects, why, who it is shared with, and how to delete it.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <p>We only collect what the tools need to work:</p>
        <ul>
          <li>
            <strong>Account details.</strong> Your name and email address. If you sign up with
            email, a password, which we store only as a one-way hash (bcrypt), never as plain
            text. If you sign in with Google, the name, email address and profile photo Google
            shares with us. If you ask for an email sign-in link, a single-use token that expires
            after 15 minutes.
          </li>
          <li>
            <strong>Resume builder.</strong> The answers you type, any job description you paste,
            your saved draft and the resumes we generate from them.
          </li>
          <li>
            <strong>Resume analyzer.</strong> The resume PDF you upload (or the text you paste),
            the job descriptions you add, and the analysis reports.
          </li>
          <li>
            <strong>Mock interviews.</strong> The role and settings you choose, every question and
            answer in the transcript, and your scorecard.
          </li>
          <li>
            <strong>STAR stories.</strong> Your notes, the question and role, and the generated
            story.
          </li>
          <li>
            <strong>Security records.</strong> Your IP address and the email address used to log
            in, kept briefly to limit repeated sign-in and sign-up attempts.
          </li>
          <li>
            <strong>Usage records.</strong> Which tool you used and when, plus the size and
            estimated cost of each AI request. These hold no resume text, answers or stories. We
            use them to apply daily limits and to keep AI costs under control.
          </li>
          <li>
            <strong>Pro waitlist.</strong> If you join it, your email address, so we can tell you
            when Pro launches.
          </li>
        </ul>
        <p>
          Resumes often contain personal details such as phone numbers, addresses and work
          history. Only include what you are comfortable storing with us.
        </p>
      </>
    ),
  },
  {
    id: "voice",
    title: "Voice answers",
    body: (
      <>
        <p>Speaking an answer in a mock interview is optional. When you press Speak:</p>
        <ul>
          <li>
            In browsers with built-in speech recognition (such as Chrome and Edge), your browser
            turns speech into text. The browser maker may process the audio under its own privacy
            policy.
          </li>
          <li>
            In other browsers, short clips of your recording are sent to our AI provider, Groq, to
            be transcribed.
          </li>
        </ul>
        <p>
          We keep the resulting text as part of your interview transcript. We do not store the
          audio recordings themselves.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To run the tools you ask for: build resumes, analyse them, run interviews and write STAR stories.</li>
          <li>To keep your work saved in your account so you can come back to it.</li>
          <li>To keep the service secure and fair, for example by limiting repeated attempts and heavy use.</li>
          <li>To reply when you contact us.</li>
        </ul>
        <p>
          We do not sell your data, show you ads, or use advertising or analytics trackers. We do
          not use your resumes, answers or stories to train our own AI models.
        </p>
        <p>
          The legal basis for this processing is your consent, which you give by creating an
          account and using the tools. You can withdraw it at any time by deleting your data or
          account (see section 7).
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>
          We use a small number of service providers to run Strategy-AI. They process data on
          our behalf and only to provide their service:
        </p>
        <ul>
          <li>
            <strong>Groq</strong>: generates resumes, analyses, interview questions, scorecards
            and STAR stories, and transcribes voice clips. The text needed for each task (for
            example your answers and the job description) is sent to Groq to produce the result.
          </li>
          <li>
            <strong>MongoDB Atlas</strong>: the database that stores your account and saved work.
          </li>
          <li>
            <strong>Vercel</strong>: hosts the website and stores uploaded resume PDFs in private
            storage that only your account can open.
          </li>
          <li>
            <strong>Google</strong>: provides &ldquo;Sign in with Google&rdquo; if you choose it,
            sends our sign-in link emails through Gmail, and serves the icon font used on the site,
            which means Google receives your IP address when pages load.
          </li>
        </ul>
        <p>
          We may also disclose information if the law requires it, for example in response to a
          valid order from a court or government authority.
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Where your data is stored",
    body: (
      <p>
        Our service providers run servers in several countries, so your data may be stored and
        processed outside India, including in the United States. We use providers that protect
        data in transit with encryption (HTTPS) and keep it under access controls.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <>
        <p>We keep data only as long as it is useful to you, then delete it automatically:</p>
        <ul>
          <li>
            <strong>Uploaded resume PDFs:</strong> deleted {RETENTION.uploadedPdfDays} days after
            upload. The analysis report stays in your account. An upload that never finished
            being analysed is deleted within {RETENTION.orphanUploadHours} hours.
          </li>
          <li>
            <strong>Unfinished resume-builder answers:</strong> deleted after{" "}
            {RETENTION.draftDays} days without changes.
          </li>
          <li>
            <strong>Usage records:</strong> deleted after {RETENTION.usageDays} days. Daily-limit
            counters are deleted after {RETENTION.dailyCounterDays} days.
          </li>
          <li>
            <strong>Security records</strong> (IP addresses and login attempts): deleted within
            about an hour. Unused sign-in links are deleted after they expire.
          </li>
          <li>
            <strong>Your account and the rest of your saved work</strong> (resumes, analysis
            reports, job descriptions, interviews and stories): kept until you delete your
            account.
          </li>
          <li>
            <strong>Deleting your account</strong> removes all of the above from our live systems
            straight away. Copies in our providers&rsquo; backups may last a little longer before
            they are overwritten.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights and choices",
    body: (
      <>
        <p>
          Under India&rsquo;s Digital Personal Data Protection Act, 2023, and similar laws, you
          can:
        </p>
        <ul>
          <li>Ask for a summary of the personal data we hold about you.</li>
          <li>Ask us to correct or update it.</li>
          <li>Ask us to delete it, or delete your whole account.</li>
          <li>Withdraw your consent at any time. This stops future processing.</li>
          <li>Nominate someone to exercise these rights for you if you die or become unable to.</li>
          <li>Raise a complaint with us, and if we do not resolve it, with the Data Protection Board of India.</li>
        </ul>
        <p>
          You can do the most common requests yourself on the{" "}
          <Link href="/dashboard/account" className="font-medium text-primary-fixed underline underline-offset-4">
            Account page
          </Link>
          : download a copy of all your data, or delete your account and everything in it. You
          can also delete STAR stories inside the app. For anything else, email <MailLink /> from
          the address on your account. We will reply within {RESPONSE_DAYS} days.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    body: (
      <>
        <p>We only use what is needed for the site to work:</p>
        <ul>
          <li>
            <strong>Sign-in cookies</strong> keep you logged in and protect sign-in forms against
            forgery. They are removed when you log out or when the session expires.
          </li>
          <li>
            <strong>Local storage</strong> in your browser remembers whether you turned on
            &ldquo;Read questions aloud&rdquo; in mock interviews.
          </li>
        </ul>
        <p>We do not use advertising, tracking or third-party analytics cookies.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        Passwords are hashed, every page and API is served over HTTPS, uploaded PDFs are kept in
        private storage, and every record is tied to your account so other users cannot open it.
        No system is perfectly secure, though. If we learn of a breach that affects your data, we
        will tell you and the authorities as the law requires.
      </p>
    ),
  },
  {
    id: "children",
    title: "Age limit",
    body: (
      <p>
        Strategy-AI is for people aged {MIN_AGE} and over. If you are under 18, you may only use
        it with the consent of a parent or legal guardian, who agrees to this policy on your
        behalf. If you believe someone under {MIN_AGE}, or a minor without consent, has given us
        personal data, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, we will update the date at the top of this page. If a change
        materially affects how we use your data, we will tell you by email or with a notice in the
        app before it takes effect.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <p>
        {operatorLabel()} is responsible for your data. For questions, requests or complaints
        about privacy, email <MailLink />. This address is also our grievance contact under the
        Digital Personal Data Protection Act, 2023.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      other={{ href: "/terms", label: "Terms of Use" }}
      intro={
        <>
          <p>
            This policy explains what {operatorLabel()} collects when you use the website and
            its tools, why, who it is shared with, and how you can see or delete it. By creating
            an account or using the tools, you agree to it.
          </p>
          <p>
            Please also read our{" "}
            <Link href="/terms" className="font-medium text-primary-fixed underline underline-offset-4">
              Terms of Use
            </Link>
            .
          </p>
        </>
      }
      sections={SECTIONS}
    />
  );
}
