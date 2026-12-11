"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SECTION_LINKS } from "@/lib/nav";

const LINKS = SECTION_LINKS;

const BASE =
  "h-9 flex items-center px-3 rounded-lg text-body-sm font-medium transition-colors duration-200";
const ACTIVE = "bg-mint text-primary-container";
const IDLE = "text-ink hover:text-primary-fixed hover:bg-surface-container";

export default function NavLinks() {
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    // Sections only exist on the landing page.
    if (pathname !== "/") {
      setActive(null);
      return;
    }

    const targets = LINKS.map((link) =>
      document.getElementById(link.section)
    ).filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) return;

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // Highlight the highest section currently in view.
        const current = LINKS.map((link) => link.section).find((id) =>
          visible.has(id)
        );
        setActive(current ?? null);
      },
      // A section is "active" once it reaches the top part of the screen.
      { rootMargin: "-104px 0px -55% 0px", threshold: 0 }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div className="hidden lg:flex items-center gap-1 whitespace-nowrap">
      {LINKS.map((link) => {
        const isActive = pathname === "/" && active === link.section;
        return (
          <Link
            key={link.label}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={`${BASE} ${isActive ? ACTIVE : IDLE}`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
