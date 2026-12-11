import { ArrowLink } from "@/components/landing/ui";

export default function FinalCta() {
  return (
    <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pb-20 md:pb-24">
      <div className="bg-primary-container stripe-band rounded-3xl px-6 py-14 md:px-12 md:py-[72px] text-center">
        <h2 className="max-w-[680px] mx-auto font-display text-headline-lg-mobile md:text-headline-xl text-white">
          Your next interview is closer than you think.{" "}
          <span className="text-teal-glow">Prepare for it today.</span>
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ArrowLink href="/signup" variant="light">
            Start free
          </ArrowLink>
          <ArrowLink
            href="/dashboard/resume/new"
            variant="secondary"
            className="!bg-transparent !text-white !border-white/30"
          >
            Build my resume
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}
