import Link from "next/link";
import { auth } from "@/auth";
import NavLinks from "@/components/NavLinks";
import Logo from "@/components/Logo";
import UserMenu from "@/components/UserMenu";

export default async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    // Floating white bar; pages keep their 104px top offset under it.
    <nav aria-label="Main" className="fixed top-0 inset-x-0 z-50 px-margin-mobile md:px-margin-desktop pt-4">
      <div className="max-w-container-max mx-auto h-16 flex justify-between items-center gap-2 sm:gap-4 pl-3 pr-2 sm:pl-4 sm:pr-2.5 bg-white/95 backdrop-blur-md border border-[#E2ECEB] rounded-xl shadow-[0_4px_20px_rgba(12,43,46,0.05)]">
        <Logo />

        {/* Signed in: section links live in the profile menu instead. */}
        {user ? <span /> : <NavLinks />}

        <div className="flex items-center gap-1 sm:gap-3 md:gap-4">
          {user ? (
            <UserMenu name={user.name} email={user.email} image={user.image} />
          ) : (
            <>
              <Link
                href="/login"
                className="h-11 inline-flex items-center px-2 sm:px-3 rounded-lg text-body-sm font-medium whitespace-nowrap text-ink hover:text-primary-fixed hover:bg-surface-container transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="btn-glow inline-flex items-center gap-3 h-11 px-4 sm:pl-4 sm:pr-1.5 rounded-lg bg-primary-container text-white text-body-sm font-medium whitespace-nowrap"
              >
                Start free
                <span
                  aria-hidden
                  className="hidden sm:flex w-8 h-8 rounded-md bg-surface-tint items-center justify-center"
                >
                  <span className="material-symbols-outlined text-[18px]">north_east</span>
                </span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
