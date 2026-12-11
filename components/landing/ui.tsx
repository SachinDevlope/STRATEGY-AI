import Link from "next/link";

type Variant = "primary" | "secondary" | "light";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary-container text-white",
  secondary: "bg-white text-ink border border-outline-variant",
  light: "bg-white text-primary-container",
};

/** Pill-shaped call to action; primary ones end in a teal arrow chip. */
export function ArrowLink({
  href,
  children,
  variant = "primary",
  icon,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  /** Trailing Material icon for buttons without the arrow chip. */
  icon?: string;
  className?: string;
}) {
  const chip = variant !== "secondary";
  return (
    <Link
      href={href}
      className={`btn-glow inline-flex items-center gap-3 h-12 rounded-lg text-[15px] font-medium whitespace-nowrap ${
        chip ? "pl-5 pr-1.5" : "px-5"
      } ${VARIANTS[variant]} ${className}`}
    >
      {children}
      {chip ? (
        <span
          aria-hidden
          className="w-9 h-9 rounded-md bg-surface-tint text-white flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[18px]">north_east</span>
        </span>
      ) : (
        icon && (
          <span aria-hidden className="material-symbols-outlined text-[18px] text-surface-tint">
            {icon}
          </span>
        )
      )}
    </Link>
  );
}

/** The two-part label above each section heading. */
export function BadgePair({
  label,
  note,
  icon,
  onWhite = false,
}: {
  label: string;
  note: string;
  icon?: string;
  /** Use a tinted note on white sections. */
  onWhite?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 p-1 rounded-[11px] border border-[#E2ECEB] ${
        onWhite ? "bg-background" : "bg-white"
      }`}
    >
      <span className="inline-flex items-center gap-1.5 h-[30px] px-3 rounded-lg bg-secondary text-white text-[13px] font-medium">
        {icon && (
          <span aria-hidden className="material-symbols-outlined text-[15px]">
            {icon}
          </span>
        )}
        {label}
      </span>
      <span className="inline-flex items-center h-[30px] px-2.5 text-[13px] font-medium text-ink">
        {note}
      </span>
    </div>
  );
}

/** Mint tile holding a teal icon. */
export function IconTile({ icon, className = "" }: { icon: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`w-10 h-10 shrink-0 rounded-[10px] bg-mint flex items-center justify-center ${className}`}
    >
      <span className="material-symbols-outlined text-[20px] text-primary">{icon}</span>
    </span>
  );
}

/** Animated voice bars. */
export function VoiceBars({ heights, className = "" }: { heights: number[]; className?: string }) {
  return (
    <span aria-hidden className={`flex items-center gap-[3px] ${className}`}>
      {heights.map((h, i) => (
        <span
          key={i}
          className="voice-wave-bar w-[3px] rounded-full bg-teal-glow"
          style={{ height: h, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}
