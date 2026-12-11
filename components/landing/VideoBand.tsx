import Image from "next/image";
import Link from "next/link";

export default function VideoBand() {
  return (
    <section className="px-margin-mobile md:px-margin-desktop max-w-container-max mx-auto pt-20 md:pt-28">
      <Link
        href="/dashboard/interview"
        className="group relative block rounded-2xl overflow-hidden text-white"
      >
        <Image
          src="/landing/video-call.jpg"
          alt="Candidate waving hello at the start of a video interview"
          width={1800}
          height={820}
          sizes="(min-width: 1280px) 1152px, 100vw"
          className="w-full h-[300px] sm:h-[400px] lg:h-[520px] object-cover object-[55%_30%] transition-transform duration-500 group-hover:scale-[1.02]"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-transparent from-45% to-primary-container/85"
        />
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[76px] h-[76px] rounded-full bg-white/90 flex items-center justify-center shadow-[0_12px_32px_rgba(12,43,46,0.25)] transition-transform group-hover:scale-105"
        >
          <span className="material-symbols-outlined text-[34px] text-primary-container">play_arrow</span>
        </span>
        <span className="absolute inset-x-6 md:inset-x-8 bottom-6 md:bottom-7 flex flex-wrap justify-between items-end gap-3">
          <span>
            <span className="block font-display text-[24px] md:text-[28px] font-medium tracking-[-0.02em]">
              Practice the real thing, out loud
            </span>
            <span className="text-[15px] text-[#D7F3EF]">
              Voice answers, live follow-ups, a scorecard at the end.
            </span>
          </span>
          <span className="inline-flex items-center h-10 px-4 rounded-[10px] bg-white text-primary-container text-[14px] font-medium">
            Start a mock interview →
          </span>
        </span>
      </Link>
    </section>
  );
}
