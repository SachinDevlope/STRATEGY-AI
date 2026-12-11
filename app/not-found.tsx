import Link from "next/link";
import { IconTile } from "@/components/landing/ui";

// Needed: the default 404 fails to build with a root loading.tsx.
export default function NotFound() {
  return (
    <main className="flex-grow flex items-center justify-center px-margin-mobile md:px-margin-desktop py-24">
      <div className="glass-panel rounded-2xl w-full max-w-lg p-8 md:p-12 flex flex-col items-center text-center gap-5">
        <IconTile icon="travel_explore" />
        <div className="flex flex-col gap-2">
          <p className="text-body-sm font-medium text-primary-fixed">Page not found</p>
          <h1 className="font-display text-[30px] md:text-[36px] leading-tight tracking-[-0.03em] text-ink">
            We couldn&rsquo;t find that page
          </h1>
          <p className="text-body-md text-on-surface-variant">
            The link may be out of date, or the item you&rsquo;re looking for belongs to another
            account.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link
            href="/dashboard"
            className="h-12 inline-flex items-center justify-center px-6 rounded-lg bg-primary text-on-primary font-medium btn-glow hover:bg-primary-fixed transition-colors"
          >
            Go to dashboard
          </Link>
          <Link
            href="/"
            className="h-12 inline-flex items-center justify-center px-6 rounded-lg border border-outline-variant bg-white text-ink font-medium hover:bg-surface-container transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
