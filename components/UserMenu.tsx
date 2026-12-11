"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOutAction } from "@/app/actions/auth";
import UserBadge from "@/components/UserBadge";
import { APP_LINKS } from "@/lib/nav";

/** Signed-in nav: all links live behind the profile button. */
export default function UserMenu({
  name,
  email,
  image,
}: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  // Close the menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent | TouchEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Account menu"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="h-11 flex items-center gap-2 pl-1.5 pr-2.5 rounded-full border border-outline-variant bg-white hover:bg-surface-container hover:border-mint-line transition-colors"
      >
        <UserBadge name={name} email={email} image={image} />
        <span
          aria-hidden
          className={`material-symbols-outlined text-[18px] text-on-surface-variant transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-outline-variant bg-white shadow-[0_12px_32px_rgba(12,43,46,0.12)] overflow-hidden flex flex-col py-1.5"
        >
          <span className="px-4 pt-2 pb-2.5 border-b border-outline-variant mb-1.5 flex flex-col min-w-0">
            {name ? <span className="text-body-sm font-medium text-ink truncate">{name}</span> : null}
            {email ? <span className="text-body-sm text-on-surface-variant truncate">{email}</span> : null}
          </span>

          <MenuLink href="/dashboard" icon="space_dashboard" label="Dashboard" current={pathname === "/dashboard"} />

          {APP_LINKS.map((link) => (
            <MenuLink
              key={link.href}
              href={link.href}
              icon={link.icon}
              label={link.label}
              current={pathname.startsWith(link.href)}
            />
          ))}

          <MenuLink
            href="/dashboard/account"
            icon="manage_accounts"
            label="Account & plan"
            current={pathname.startsWith("/dashboard/account")}
          />

          <form action={signOutAction} className="border-t border-outline-variant mt-1.5 pt-1.5">
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-4 min-h-11 text-body-md text-on-surface-variant hover:bg-surface-container hover:text-primary-fixed transition-colors"
            >
              <span aria-hidden className="material-symbols-outlined text-[18px]">
                logout
              </span>
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon,
  label,
  current,
}: {
  href: string;
  icon: string;
  label: string;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`flex items-center gap-3 px-4 min-h-11 text-body-md transition-colors ${
        current
          ? "bg-mint text-primary-container font-medium"
          : "text-on-surface-variant hover:bg-surface-container hover:text-primary-fixed"
      }`}
    >
      <span aria-hidden className="material-symbols-outlined text-[18px]">
        {icon}
      </span>
      {label}
    </Link>
  );
}
