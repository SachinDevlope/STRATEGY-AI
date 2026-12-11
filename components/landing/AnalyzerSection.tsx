import Image from "next/image";
import { ArrowLink, BadgePair, IconTile } from "@/components/landing/ui";

const POINTS = [
  {
    icon: "target",
    title: "Match score and keyword report",
    body: "See which JD keywords your resume hits and misses.",
  },
  { icon: "build", title: "Skill gaps and resume fixes", body: "Concrete edits, not generic advice." },
  { icon: "calendar_month", title: "Day-wise prep plan", body: "What to study each day until the interview." },
];

export default function AnalyzerSection() {
  return (
    <section id="analyzer" className="bg-white border-y border-[#E2ECEB]">
      <div className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-20 md:py-24 flex flex-wrap gap-12 lg:gap-16 items-center">
        <div className="flex-[1_1_440px] min-w-0">
          <BadgePair label="Resume analyzer" note="Built for real JDs" onWhite />
          <h2 className="mt-5 font-display text-headline-lg-mobile md:text-headline-xl text-ink">
            From Resume to <span className="text-surface-tint">Clear Insights</span>
          </h2>
          <p className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-on-surface-variant">
            Upload your resume with a job description. Get a match score, the
            skills you are missing, the questions you are likely to face and a
            plan to close the gap.
          </p>
          <ul className="mt-8 flex flex-col gap-5">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-3.5">
                <IconTile icon={p.icon} />
                <div>
                  <div className="font-semibold text-ink">{p.title}</div>
                  <div className="text-body-sm text-on-surface-variant">{p.body}</div>
                </div>
              </li>
            ))}
          </ul>
          <ArrowLink href="/dashboard/resume/analyze" className="mt-9">
            Analyze my resume
          </ArrowLink>
        </div>

        <div className="flex-[1_1_440px] min-w-0 bg-teal-band stripe-band rounded-2xl p-6 md:p-10 flex flex-col gap-4">
          <Image
            src="/landing/resume-review.jpg"
            alt="Interviewer reading a printed resume across the table from a candidate"
            width={1200}
            height={760}
            sizes="(min-width: 1024px) 520px, 100vw"
            className="w-full h-[220px] object-cover rounded-xl"
          />
          <div className="glass-panel rounded-xl p-6 -mt-14 mx-4 flex items-center gap-6 shadow-[0_16px_40px_rgba(12,43,46,0.16)]">
            <div
              aria-hidden
              className="w-[104px] h-[104px] shrink-0 rounded-full flex items-center justify-center bg-[conic-gradient(#14B8A6_0_82%,#E2ECEB_82%_100%)]"
            >
              <div className="w-[82px] h-[82px] rounded-full bg-white flex items-center justify-center font-display text-[26px] text-ink">
                82%
              </div>
            </div>
            <div>
              <div className="text-label-caps text-[#5B7073]">JD match · sample</div>
              <div className="font-display text-[22px] text-ink">Product Analyst</div>
              <div className="text-[13px] text-on-surface-variant">
                Strong on SQL and A/B testing. Missing: Tableau, stakeholder reporting.
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-panel rounded-xl p-[18px]">
              <div className="text-[12px] text-on-surface-variant">Skill gaps</div>
              <div className="font-display text-[32px] text-ink">3</div>
              <div className="text-[12px] text-primary">With fixes for each</div>
            </div>
            <div className="glass-panel rounded-xl p-[18px]">
              <div className="text-[12px] text-on-surface-variant">Likely questions</div>
              <div className="font-display text-[32px] text-ink">12</div>
              <div className="text-[12px] text-primary">Practice them live</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
