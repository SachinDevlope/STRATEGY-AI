import Link from "next/link";

// A picture of the dashboard with sample numbers. Every control is a real
// link into the app, so clicking around the preview takes people there.

const NAV = [
  { label: "Dashboard", href: "/dashboard", active: true },
  { label: "Resumes", href: "/dashboard/resume/new" },
  { label: "Analyses", href: "/dashboard/resume/analyze" },
  { label: "Mock interviews", href: "/dashboard/interview" },
  { label: "STAR stories", href: "/dashboard/star" },
];

const RECENT = ["Product Analyst · Fintech", "Data Scientist · E-commerce", "PM Intern · SaaS"];

const STATS = [
  { label: "Resumes built", value: "6", note: "2 tailored this week" },
  { label: "Mock interviews", value: "14", note: "Last: yesterday" },
  { label: "Average score", value: "7.8", unit: "/10", note: "Up from 6.1" },
  { label: "JD match", value: "82%", note: "Product Analyst role" },
];

const SKILLS = [
  { label: "Structure", value: 84 },
  { label: "Clarity", value: 78 },
  { label: "Impact", value: 66 },
  { label: "Role fit", value: 81 },
  { label: "Confidence", value: 72 },
];

const ACTIONS = [
  { title: "Build a resume", body: "Step-by-step wizard, one-page ATS PDF.", href: "/dashboard/resume/new" },
  { title: "Analyze against a JD", body: "Match score, skill gaps, prep plan.", href: "/dashboard/resume/analyze" },
  { title: "Start a mock interview", body: "Answer by voice or text, get a scorecard.", href: "/dashboard/interview" },
];

const LABEL = "text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B7073]";

export default function DashboardPreview() {
  return (
    <section aria-label="Dashboard preview" className="bg-teal-band stripe-band py-14 md:py-20">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto">
        <div className="overflow-x-auto rounded-[20px]">
          <div className="min-w-[960px] flex bg-background rounded-[20px] border-[6px] border-white/35 overflow-hidden text-[13px] text-on-surface-variant">
            <aside className="w-[220px] shrink-0 bg-white border-r border-[#E2ECEB] p-4 pt-5 flex flex-col gap-[18px]">
              <div className="flex items-center gap-2 font-display font-semibold text-[15px] text-ink">
                <span className="w-6 h-6 rounded-md bg-primary-container" aria-hidden />
                Strategy-AI
              </div>
              <Link
                href="/dashboard/interview"
                className="btn-glow h-[38px] rounded-[9px] bg-primary-container text-white font-medium flex items-center justify-center"
              >
                + New interview
              </Link>
              <div>
                <div className={`${LABEL} mb-2`}>Workspace</div>
                <div className="flex flex-col gap-0.5">
                  {NAV.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`px-2.5 py-[7px] rounded-lg transition-colors ${
                        item.active
                          ? "bg-mint text-primary-container font-medium"
                          : "text-ink hover:bg-surface-container"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <div className={`${LABEL} mb-2`}>Recent</div>
                <div className="flex flex-col gap-0.5">
                  {RECENT.map((item) => (
                    <Link
                      key={item}
                      href="/dashboard"
                      className="px-2.5 py-[7px] rounded-lg hover:bg-surface-container"
                    >
                      {item}
                    </Link>
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex-1 p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-[12px] text-[#5B7073]">Welcome back</div>
                  <div className="font-display text-[20px] font-medium text-ink">
                    Ready for your next interview?
                  </div>
                </div>
                <Link
                  href="/dashboard/interview"
                  className="glass-panel-glow h-[30px] px-3 rounded-lg bg-white border border-[#E2ECEB] text-ink font-medium flex items-center"
                >
                  View all sessions
                </Link>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {STATS.map((s) => (
                  <div key={s.label} className="glass-panel rounded-xl px-4 py-3.5">
                    <div className="text-[12px]">{s.label}</div>
                    <div className="font-display text-[28px] text-ink">
                      {s.value}
                      {s.unit && <span className="text-[14px] text-[#5B7073]"> {s.unit}</span>}
                    </div>
                    <div className="text-[11px] text-primary">{s.note}</div>
                  </div>
                ))}
              </div>

              <div className="glass-panel rounded-xl p-4">
                <div className="flex justify-between text-[13px] font-medium text-ink mb-3.5">
                  <span>Interview skills</span>
                  <span className="text-primary">Sample data</span>
                </div>
                <div className="grid grid-cols-5 gap-4 text-[12px]">
                  {SKILLS.map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between">
                        <span>{s.label}</span>
                        <b className="text-ink">{s.value}%</b>
                      </div>
                      <div className="mt-1.5 h-1.5 rounded-full bg-[#E2ECEB] overflow-hidden">
                        <div className="h-full bg-primary-fixed-dim" style={{ width: `${s.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[13px] font-medium text-ink">Quick actions</div>
              <div className="grid grid-cols-3 gap-3 text-[12px]">
                {ACTIONS.map((a) => (
                  <Link
                    key={a.title}
                    href={a.href}
                    className="glass-panel glass-panel-glow rounded-xl px-4 py-3.5"
                  >
                    <div className="text-[13px] font-medium text-ink">{a.title} →</div>
                    {a.body}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
