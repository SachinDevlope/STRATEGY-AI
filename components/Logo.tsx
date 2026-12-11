import Link from "next/link";
import { BRAND_ICON, BRAND_NAME } from "@/lib/brand";

// The one logo, used everywhere so it never drifts.
function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <span className="material-symbols-outlined text-teal-glow text-[20px]">{BRAND_ICON}</span>
    </span>
  );
}

/** Logo as a link home. `className` styles the wordmark and layout. */
export default function Logo({
  className = "font-display text-[18px] sm:text-[20px] font-semibold tracking-tight text-ink",
  iconClassName = "",
}: {
  className?: string;
  iconClassName?: string;
}) {
  const [first, ...rest] = BRAND_NAME.split("-");
  return (
    <Link href="/" className={`flex items-center gap-2.5 w-fit whitespace-nowrap ${className}`}>
      <LogoMark className={iconClassName} />
      <span>
        {first}
        {rest.length > 0 && <span className="text-surface-tint">-{rest.join("-")}</span>}
      </span>
    </Link>
  );
}
