import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Shared layout for /privacy and /terms: title, contents list, sections. */
export default function LegalPage({
  title,
  intro,
  sections,
  other,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  /** The other legal page, linked at the top. */
  other: { href: string; label: string };
}) {
  return (
    <>
      <Navbar />
      <main className="flex-grow pt-[104px] pb-20 px-margin-mobile md:px-margin-desktop">
        <div className="max-w-container-max mx-auto grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-10 lg:gap-16 pt-10">
          <header className="lg:col-span-2 flex flex-col gap-3 max-w-3xl">
            <p className="text-body-sm font-medium text-primary-fixed">Legal</p>
            <h1 className="font-display text-[34px] md:text-[44px] leading-tight tracking-[-0.03em] text-ink">
              {title}
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              Last updated {LEGAL_UPDATED} ·{" "}
              <Link href={other.href} className="font-medium text-primary-fixed underline-offset-4 hover:underline">
                {other.label}
              </Link>
            </p>
            <div className="text-body-md text-on-surface-variant flex flex-col gap-3 mt-2">{intro}</div>
          </header>

          {/* Contents: sticky beside the text on wide screens. */}
          <nav aria-label="On this page" className="lg:sticky lg:top-[112px] self-start">
            <p className="text-body-sm font-medium text-ink mb-2">On this page</p>
            <ol className="flex flex-col gap-0.5 border-l border-outline-variant">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="block -ml-px border-l-2 border-transparent pl-3 py-1.5 text-body-sm text-on-surface-variant hover:text-primary-fixed hover:border-surface-tint transition-colors"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-10 max-w-3xl min-w-0">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-[120px] flex flex-col gap-3">
                <h2 id={`${s.id}-title`} className="font-display text-[22px] leading-tight tracking-[-0.01em] text-ink">
                  {i + 1}. {s.title}
                </h2>
                <div className="legal-prose text-body-md text-on-surface-variant flex flex-col gap-3">{s.body}</div>
              </section>
            ))}

            <aside className="rounded-xl bg-mint border border-mint-line p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <p className="text-body-md text-ink">Questions about this page?</p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="h-11 inline-flex items-center gap-2 px-4 rounded-lg bg-white border border-mint-line text-body-sm font-medium text-primary-container hover:border-surface-tint transition-colors w-fit"
              >
                <span aria-hidden className="material-symbols-outlined text-[18px]">mail</span>
                {CONTACT_EMAIL}
              </a>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

/** Inline mail link used inside legal text. */
export function MailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-primary-fixed underline underline-offset-4">
      {CONTACT_EMAIL}
    </a>
  );
}
