import Image from "next/image";
import { ArrowLink, BadgePair } from "@/components/landing/ui";

// Unsplash License photos; sources in design/images/CREDITS.md.
const AVATARS = [1, 2, 3, 4, 5].map((n) => `/landing/avatar-${n}.jpg`);

export default function Hero() {
  return (
    <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pt-12 md:pt-20 pb-16 md:pb-20 text-center flex flex-col items-center">
      <BadgePair
        icon="trending_up"
        label="AI career toolkit"
        note="Resume, interview and STAR prep in one place"
      />

      <h1 className="mt-7 max-w-[880px] font-display font-medium text-[40px] leading-[1.06] tracking-[-0.03em] sm:text-[54px] lg:text-display-xl text-ink">
        Walk Into Every Interview with{" "}
        <span className="text-surface-tint">AI-Powered</span> Preparation
      </h1>

      <p className="mt-6 max-w-[600px] text-[17px] md:text-[18px] leading-relaxed text-on-surface-variant">
        Build an ATS-friendly resume, tailor it to any job description, and
        rehearse with a live AI interviewer that asks role-specific questions
        and follows up in real time.
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <ArrowLink href="/signup">Start free</ArrowLink>
        <ArrowLink href="/dashboard/interview" variant="secondary" icon="play_arrow">
          Try a mock interview
        </ArrowLink>
      </div>

      <div className="mt-9 flex flex-col items-center gap-2.5">
        <div className="flex">
          {AVATARS.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              width={44}
              height={44}
              className={`w-11 h-11 rounded-full object-cover border-[3px] border-background ${
                i > 0 ? "-ml-3" : ""
              }`}
            />
          ))}
        </div>
        <p className="text-body-sm text-on-surface-variant">
          Sign in with Google or email. Free to start, no card needed.
        </p>
      </div>
    </section>
  );
}
