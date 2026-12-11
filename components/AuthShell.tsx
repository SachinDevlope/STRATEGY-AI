import Logo from "@/components/Logo";
import { IconTile } from "@/components/landing/ui";

// What the product does; no quotes or numbers we can't back up.
const FEATURES = [
  {
    icon: "description",
    title: "ATS-friendly resumes",
    body: "A one-page PDF you can tailor to any job description.",
  },
  {
    icon: "target",
    title: "Resume analyzer",
    body: "Match score, skill gaps and a day-wise prep plan.",
  },
  {
    icon: "mic",
    title: "Live AI mock interviews",
    body: "Role-specific questions, follow-ups and an honest scorecard.",
  },
  {
    icon: "auto_awesome",
    title: "STAR story builder",
    body: "Structured answers for behavioural rounds.",
  },
];

/** Split layout shared by /login and /signup. */
export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 min-h-screen">
      {/* Form side */}
      <div className="flex items-center justify-center px-margin-mobile md:px-margin-desktop py-12 md:py-16">
        <div className="w-full max-w-[420px] flex flex-col gap-8">
          <Logo />

          <div className="flex flex-col gap-2">
            <p className="text-body-sm font-medium text-primary-fixed">{eyebrow}</p>
            <h1 className="font-display text-[32px] leading-tight tracking-[-0.03em] text-ink">{title}</h1>
            <p className="text-body-md text-on-surface-variant">{subtitle}</p>
          </div>

          {children}

          <p className="text-body-sm text-on-surface-variant">{footer}</p>
        </div>
      </div>

      {/* Product side */}
      <div className="hidden lg:flex flex-col justify-center gap-8 bg-mint border-l border-mint-line px-14 xl:px-20 py-16">
        <div className="max-w-md">
          <p className="text-body-sm font-medium text-primary-fixed">One toolkit, start to offer</p>
          <h2 className="mt-2 font-display text-[34px] leading-[1.1] tracking-[-0.03em] text-ink">
            Walk into every interview <span className="text-surface-tint">prepared</span>.
          </h2>
        </div>
        <ul className="flex flex-col gap-3 max-w-md">
          {FEATURES.map((f) => (
            <li key={f.title} className="glass-panel rounded-xl p-4 flex gap-3.5">
              <IconTile icon={f.icon} />
              <span>
                <span className="block font-medium text-ink">{f.title}</span>
                <span className="text-body-sm text-on-surface-variant">{f.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
