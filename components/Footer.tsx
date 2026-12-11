import Link from "next/link";
import Logo from "@/components/Logo";
import { LEGAL_LINKS } from "@/lib/legal";
import { APP_LINKS, SECTION_LINKS } from "@/lib/nav";

export default function Footer() {
  return (
    <footer className="bg-white w-full border-t border-[#E2ECEB] mt-auto">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-10 grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-10">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="text-body-sm text-on-surface-variant max-w-sm">
            Resume builder, resume analyzer, live AI mock interviews and a STAR
            story builder, in one toolkit that&apos;s free to start.
          </p>
          <p className="text-body-sm text-[#5B7073] flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} Strategy-AI</span>
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-on-surface-variant underline-offset-4 hover:text-primary-fixed hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </p>
        </div>

        <FooterColumn heading="Product" links={APP_LINKS} />
        <FooterColumn heading="Explore" links={SECTION_LINKS} />
      </div>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
}: {
  heading: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-body-md text-label-caps text-on-surface-variant">
        {heading}
      </h2>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="text-body-sm text-ink hover:text-primary-fixed transition-colors w-fit"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
