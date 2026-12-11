import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Account deleted — Strategy-AI",
  robots: { index: false },
};

/** Where people land after deleting their account. */
export default function GoodbyePage() {
  return (
    <>
      <Navbar />
      <main className="flex-grow pt-[104px]">
        <div role="status" className="px-margin-mobile md:px-margin-desktop max-w-xl mx-auto py-20 flex flex-col items-start gap-4">
          <span aria-hidden className="w-12 h-12 rounded-xl bg-mint flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px] text-primary-fixed">check_circle</span>
          </span>
          <h1 className="font-display text-[32px] leading-tight tracking-[-0.03em] text-ink">
            Your account is deleted
          </h1>
          <p className="text-body-md text-on-surface-variant">
            Your account and everything in it are gone. Thanks for practising with us, and
            good luck with your interviews.
          </p>
          <Link href="/" className="font-medium text-primary-fixed hover:underline">
            Back to the home page
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
