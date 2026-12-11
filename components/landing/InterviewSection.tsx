import Image from "next/image";
import { ArrowLink, BadgePair, IconTile, VoiceBars } from "@/components/landing/ui";

function FeatureCard({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div className="glass-panel rounded-xl p-[22px] w-full max-w-[280px] md:w-[260px] shadow-[0_12px_32px_rgba(12,43,46,0.06)]">
      <IconTile icon={icon} />
      <h3 className="mt-3.5 font-body-md text-[16px] font-semibold tracking-normal text-ink">{title}</h3>
      <p className="text-body-sm text-on-surface-variant">{body}</p>
    </div>
  );
}

function Connector() {
  return (
    <span
      aria-hidden
      className="hidden md:block w-[72px] h-0.5 bg-[repeating-linear-gradient(90deg,#9FD8D3_0_6px,transparent_6px_12px)]"
    />
  );
}

export default function InterviewSection() {
  return (
    <section
      id="interview"
      className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto py-20 md:py-28"
    >
      <div className="flex flex-wrap justify-between items-end gap-6">
        <div className="max-w-[640px]">
          <BadgePair label="Mock interview" note="Voice or text" />
          <h2 className="mt-5 font-display text-headline-lg-mobile md:text-headline-xl text-ink">
            <span className="text-surface-tint">Human-Like</span> Interview Practice for Every Role
          </h2>
          <p className="mt-4 max-w-[520px] text-[15px] leading-relaxed text-on-surface-variant">
            The AI interviewer asks one question at a time, digs into vague
            answers, and adapts to the role and level you are aiming for.
          </p>
        </div>
        <ArrowLink href="/dashboard/interview">Start an interview</ArrowLink>
      </div>

      <div className="mt-14 md:mt-16 flex flex-col md:flex-row items-center justify-center gap-6 md:gap-0">
        <FeatureCard
          icon="forum"
          title="Follow-up questions"
          body="Probes for numbers, ownership and outcomes when an answer is thin."
        />
        <Connector />
        <div className="relative w-[300px] h-[300px] shrink-0 rounded-full bg-mint border border-mint-line flex items-center justify-center">
          <Image
            src="/landing/interview-call.jpg"
            alt="Candidate smiling while answering questions on a laptop video call"
            width={240}
            height={240}
            className="w-60 h-60 rounded-full object-cover object-[35%_30%] border-4 border-white shadow-[0_16px_40px_rgba(12,43,46,0.14)]"
          />
          <span className="absolute top-[34px] left-[22px] inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg bg-white border border-[#E2ECEB] text-[12px] font-semibold text-ink">
            <span aria-hidden className="w-2 h-2 rounded-full bg-[#E5484D]" />
            Live
          </span>
          <div className="absolute bottom-[18px] left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-primary-container text-[#B7EDE7] text-[12px] whitespace-nowrap">
            <span aria-hidden className="material-symbols-outlined text-[16px] text-teal-glow">mic</span>
            <VoiceBars heights={[8, 14, 18, 11, 15]} />
            Listening…
          </div>
        </div>
        <Connector />
        <FeatureCard
          icon="bar_chart"
          title="Scorecard at the end"
          body="Scores per answer with what to fix before the real round."
        />
      </div>
    </section>
  );
}
