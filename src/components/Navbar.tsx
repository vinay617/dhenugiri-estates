"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PhoneCall } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Listings" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-900/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3"
          aria-label="Dhenugiri Estates home"
        >
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-1 ring-amber-400/30">
            <img
              src="/assets/dhenugiri-logo.jpg"
              alt="Dhenugiri logo"
              width={40}
              height={40}
              className="block h-full w-full scale-125 object-cover object-center"
              decoding="async"
            />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-bold tracking-tight sm:text-xl">
              Dhenugiri <span className="text-amber-400">Estates</span>
            </span>
            <span className="block truncate text-[10px] font-medium tracking-wide text-slate-400 sm:text-[11px]">
              CMC LAYOUT, CHIKKABALLAPUR – 562101
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-semibold md:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  isActive
                    ? "text-amber-400"
                    : "text-slate-300 transition hover:text-white"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 sm:px-5 sm:py-2.5 sm:text-sm"
        >
          <PhoneCall className="h-4 w-4" />
          <span>WhatsApp Us</span>
        </a>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-slate-800/80 px-2 py-2 text-xs font-semibold md:hidden"
      >
        {NAV_LINKS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                isActive
                  ? "rounded-lg bg-amber-500/15 px-3 py-1 text-amber-400"
                  : "px-3 py-1 text-slate-300 hover:text-white"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
