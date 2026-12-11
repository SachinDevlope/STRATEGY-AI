"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BadgePair } from "@/components/landing/ui";

const ITEMS = [
  {
    title: "Live voice interviews",
    body: "Speak your answers out loud and hear the next question right away.",
    link: { href: "/dashboard/interview", label: "Open mock interview" },
  },
  {
    title: "ATS-ready resumes",
    body: "A step-by-step wizard turns your answers into a one-page A4 PDF, tailored to any job description.",
    link: { href: "/dashboard/resume/new", label: "Build a resume" },
  },
  {
    title: "STAR story builder",
    body: "Turn rough notes into a Situation, Task, Action, Result answer with a spoken script and score.",
    link: { href: "/dashboard/star", label: "Build a STAR story" },
  },
  {
    title: "Everything in one dashboard",
    body: "Resumes with PDF download, analyses, interviews and stories in one place.",
    link: { href: "/dashboard", label: "Go to dashboard" },
  },
];

const PANEL = "bg-mint rounded-2xl p-6 md:p-7 flex flex-col gap-3.5 text-body-sm";
const CARD = "glass-panel rounded-xl";

function ChatPanel() {
  const router = useRouter();
  return (
    <div className={PANEL}>
      <div className={`${CARD} px-4 py-3.5 max-w-[360px] rounded-bl-sm`}>
        <div className="text-[12px] font-semibold text-primary">AI interviewer</div>
        Tell me about a time you used data to change a product decision.
      </div>
      <div className="self-end max-w-[360px] px-4 py-3.5 rounded-xl rounded-br-sm bg-primary-container text-mint">
        <div className="text-[12px] font-semibold text-teal-glow">You</div>
        In my internship I noticed checkout drop-off spiked on mobile, so I ran a funnel analysis…
      </div>
      <div className={`${CARD} px-4 py-3.5 max-w-[360px] rounded-bl-sm`}>
        <div className="text-[12px] font-semibold text-primary">AI interviewer</div>
        Good start. What did the drop-off fall to after the change, and what was your part in shipping it?
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/dashboard/interview");
        }}
        className="flex items-center gap-2.5 bg-white border border-mint-line rounded-xl py-1.5 pl-4 pr-1.5"
      >
        <label htmlFor="try-answer" className="sr-only">
          Your answer
        </label>
        <input
          id="try-answer"
          type="text"
          placeholder="Type your answer, then press Enter…"
          className="flex-1 min-w-0 bg-transparent border-0 text-ink placeholder:text-[#5B7073] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Continue this interview in Strategy-AI"
          className="btn-glow w-9 h-9 rounded-md bg-primary-container flex items-center justify-center"
        >
          <span aria-hidden className="material-symbols-outlined text-[18px] text-teal-glow">mic</span>
        </button>
      </form>
      <p className="text-[12px] text-[#5B7073]">Sending opens a real mock interview.</p>
    </div>
  );
}

function ResumePanel() {
  return (
    <div className={PANEL}>
      <div className={`${CARD} p-6 text-[13px] text-on-surface-variant`}>
        <div className="font-display text-[20px] text-ink">[Your Name]</div>
        <div className="text-[#5B7073]">Product Analyst · [city] · [email]</div>
        <div className="h-px bg-[#E2ECEB] my-3.5" />
        <div className="text-label-caps text-[#5B7073]">Experience</div>
        <div className="mt-1.5 font-medium text-ink">Analytics Intern · [Company]</div>
        <div>Ran a funnel analysis on mobile checkout and proposed a fix the team shipped.</div>
        <div className="mt-4 text-label-caps text-[#5B7073]">JD keywords</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {["SQL", "A/B testing", "Python"].map((k) => (
            <span key={k} className="h-[26px] px-2.5 rounded-md bg-mint text-primary text-[12px] font-medium flex items-center">
              {k} ✓
            </span>
          ))}
          <span className="h-[26px] px-2.5 rounded-md bg-[#FFF4E5] text-[#8A4B00] text-[12px] font-medium flex items-center">
            Tableau: missing
          </span>
        </div>
      </div>
    </div>
  );
}

const STAR = [
  ["S", "Situation", "Mobile checkout drop-off spiked after a redesign."],
  ["T", "Task", "Find the cause and recommend a fix within two weeks."],
  ["A", "Action", "Ran a funnel analysis, found a hidden payment step, tested a shorter flow."],
  ["R", "Result", "[Add the measured result: the builder asks for it.]"],
];

function StarPanel() {
  return (
    <div className={`${PANEL} gap-2.5`}>
      {STAR.map(([letter, title, body]) => (
        <div key={letter} className={`${CARD} px-4 py-3.5 flex gap-3.5`}>
          <b aria-hidden className="w-5 font-display text-[22px] text-surface-tint">{letter}</b>
          <div>
            <div className="font-semibold text-ink">{title}</div>
            <span className="text-on-surface-variant">{body}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const DASH_LINKS = [
  ["Resumes", "Download any version as PDF", "/dashboard/resume/new"],
  ["Analyses", "Match scores and prep plans", "/dashboard/resume/analyze"],
  ["Mock interviews", "Scorecards from every session", "/dashboard/interview"],
  ["STAR stories", "Scripts ready to rehearse", "/dashboard/star"],
];

function DashboardPanel() {
  return (
    <div className={`${PANEL} gap-2.5`}>
      {DASH_LINKS.map(([title, body, href]) => (
        <Link key={title} href={href} className={`${CARD} glass-panel-glow p-4 flex justify-between items-center`}>
          <span>
            <span className="block font-semibold text-ink">{title}</span>
            <span className="text-[#5B7073]">{body}</span>
          </span>
          <span aria-hidden className="material-symbols-outlined text-primary">arrow_forward</span>
        </Link>
      ))}
    </div>
  );
}

const PANELS = [ChatPanel, ResumePanel, StarPanel, DashboardPanel];

export default function WhySection() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const Panel = PANELS[active];

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowDown" ? 1 : ITEMS.length - 1)) % ITEMS.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section
      id="why"
      className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-20 md:py-28"
    >
      <BadgePair label="Why Strategy-AI" note="One toolkit, start to offer" />
      <h2 className="mt-5 max-w-[560px] font-display text-headline-lg-mobile md:text-headline-xl text-ink">
        Why Candidates Choose <span className="text-surface-tint">Strategy-AI</span>
      </h2>

      <div className="mt-12 flex flex-wrap gap-12 lg:gap-16 items-start">
        <div role="tablist" aria-label="Strategy-AI tools" aria-orientation="vertical" className="flex-[1_1_420px] min-w-0">
          {ITEMS.map((item, i) => {
            const selected = i === active;
            return (
              <div key={item.title} className={`py-5 ${i < ITEMS.length - 1 ? "border-b border-[#E2ECEB]" : ""}`}>
                <button
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`why-tab-${i}`}
                  aria-selected={selected}
                  aria-controls="why-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`w-full text-left font-display text-[22px] tracking-[-0.01em] transition-colors ${
                    selected ? "text-ink" : "text-outline hover:text-ink"
                  }`}
                >
                  <span className={selected ? "text-surface-tint" : ""}>{String(i + 1).padStart(2, "0")}.</span>{" "}
                  {item.title}
                </button>
                {selected && (
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    {item.body}{" "}
                    <Link href={item.link.href} className="font-medium text-primary hover:underline">
                      {item.link.label} →
                    </Link>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div id="why-panel" role="tabpanel" aria-labelledby={`why-tab-${active}`} className="flex-[1_1_420px] min-w-0">
          <Panel />
        </div>
      </div>
    </section>
  );
}
