"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

const publicNav = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/search", label: "Search" },
  { href: "/contact", label: "Contact" },
];

/** Logged-in service seeker (no registered services): Home, How it works, Search, Contact, Join as Worker. */
const seekerLoggedInNav = [
  ...publicNav,
  { href: "/join", label: "Join as Worker" },
];

/**
 * Logged-in service provider (≥1 priced service on worker profile): Home, Search, Dashboard, Contact.
 */
const providerLoggedInNav = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/contact", label: "Contact" },
];

const headerAuthCtaClass =
  "inline-flex h-9 items-center justify-center rounded-md bg-[#1e40af] px-4 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95";

const logoutBtnClass =
  "inline-flex h-9 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:pointer-events-none disabled:opacity-60";

function WrenchIcon(props) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>Wrench</title>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  );
}

/**
 * @param {{
 *   user?: { email: string, name: string } | null;
 *   isServiceProvider?: boolean;
 * }} props
 */
export function SiteHeader({ user = null, isServiceProvider = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  /** RSC → client prop must stay truthy/falsey-safe (avoid `=== true` if a layer coerces type). */
  const hasWorkerProfile = Boolean(isServiceProvider);

  const navLinks = user
    ? hasWorkerProfile
      ? providerLoggedInNav
      : seekerLoggedInNav
    : publicNav;

  function navItemClass(href) {
    const active =
      pathname === href ||
      (href === "/dashboard" &&
        (pathname === "/dashboard" || pathname?.startsWith("/dashboard/")));
    return cn(
      "text-sm font-medium transition-colors",
      active
        ? "text-[#1e40af] underline decoration-2 underline-offset-4"
        : "text-[#334155] hover:text-[#0f172a]",
    );
  }

  function navItemClassMobile(href) {
    const active =
      pathname === href ||
      (href === "/dashboard" &&
        (pathname === "/dashboard" || pathname?.startsWith("/dashboard/")));
    return cn(
      "rounded-md px-3 py-2.5 text-sm font-medium",
      active
        ? "bg-[#eff6ff] text-[#1e40af]"
        : "text-[#334155] hover:bg-[#f8fafc] hover:text-[#0f172a]",
    );
  }

  async function logout() {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!res.ok) return;
      setOpen(false);
      const onHome = pathname === "/";
      if (!onHome) {
        router.replace("/");
      }
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white shadow-sm">
      <Container className="flex h-14 items-center justify-between sm:h-16">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#0f172a]"
          onClick={() => setOpen(false)}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e40af] text-white">
            <WrenchIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight sm:text-xl">
            <span className="text-[#0f172a]">Worker</span>
            <span className="text-[#f97316]">Book</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex lg:gap-7">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={navItemClass(item.href)}
              aria-current={
                pathname === item.href ||
                (item.href === "/dashboard" &&
                  (pathname === "/dashboard" ||
                    pathname?.startsWith("/dashboard/")))
                  ? "page"
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
          {!user
            ? <Link href="/login" className={headerAuthCtaClass}>
                Log in
              </Link>
            : null}
          {user
            ? <button
                type="button"
                className={logoutBtnClass}
                onClick={logout}
                disabled={loggingOut}
              >
                {loggingOut ? "Signing out…" : "Log out"}
              </button>
            : null}
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#0f172a] hover:bg-[#f1f5f9] md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open
            ? <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <title>Close</title>
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            : <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <title>Menu</title>
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>}
        </button>
      </Container>

      <div
        id="mobile-nav"
        className={cn(
          "border-t border-border/80 bg-white md:hidden",
          open ? "block" : "hidden",
        )}
      >
        <Container className="flex flex-col gap-1 py-4">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={navItemClassMobile(item.href)}
              aria-current={
                pathname === item.href ||
                (item.href === "/dashboard" &&
                  (pathname === "/dashboard" ||
                    pathname?.startsWith("/dashboard/")))
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {!user
            ? <Link
                href="/login"
                className={cn(headerAuthCtaClass, "mx-3 mt-2 justify-center")}
                onClick={() => setOpen(false)}
              >
                Log in
              </Link>
            : null}
          {user
            ? <button
                type="button"
                className={cn(
                  logoutBtnClass,
                  "mx-3 mt-2 h-11 w-auto min-w-0 justify-center px-4",
                )}
                onClick={logout}
                disabled={loggingOut}
              >
                {loggingOut ? "Signing out…" : "Log out"}
              </button>
            : null}
        </Container>
      </div>
    </header>
  );
}
