"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { accentTheme } from "@/lib/colors";
import PingButton from "@/components/PingButton";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/countdown", label: "Countdown" },
  { href: "/timezones", label: "Time zones" },
  { href: "/journal", label: "Journal" },
  { href: "/connect", label: "Connect" },
  { href: "/trip", label: "Trip" },
];

export default function Nav({
  name,
  accentColor,
}: {
  name: string;
  accentColor: string | null | undefined;
}) {
  const pathname = usePathname();
  const theme = accentTheme(accentColor);

  return (
    <header className="sticky top-0 z-20 border-b border-amber-200/60 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-serif text-lg font-medium text-ink">
          <span aria-hidden>🕯️</span>
          <span>Us, Apart</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm transition ${
                  active
                    ? "bg-amber-200/70 text-ink"
                    : "text-ink-soft hover:bg-amber-100/70 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <PingButton />
          <Link
            href="/settings"
            className="flex items-center gap-2 rounded-full border border-amber-200 bg-white/60 py-1 pl-1 pr-3 text-sm text-ink transition hover:bg-amber-50"
            title="Settings"
          >
            <span className={`h-6 w-6 rounded-full ${theme.dot} ring-2 ring-white`} aria-hidden />
            <span className="hidden max-w-[8rem] truncate sm:inline">{name}</span>
          </Link>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="btn-ghost" type="button">
            Sign out
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-amber-200/50 px-4 py-1.5 sm:hidden">
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition ${
                active ? "bg-amber-200/70 text-ink" : "text-ink-soft hover:bg-amber-100/70"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
