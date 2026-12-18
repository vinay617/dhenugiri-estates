import Link from "next/link";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { MapPin, PhoneCall } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/", label: "Listings" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services & Plans" },
  { href: "/contact", label: "Contact / List Property" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-6xl space-y-3 px-4">
        <p className="text-sm font-bold text-slate-900">
          Dhenugiri <span className="text-amber-600">Estates</span>
        </p>

        <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-amber-600" />
          <span>CMC Layout, Chikkaballapur, Karnataka – 562101</span>
        </p>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-slate-700"
        >
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition hover:text-amber-600"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={buildWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </nav>

        <p className="pt-1 text-[11px] text-slate-400">
          Plots, Agricultural Land, Homes, Commercial Spaces &amp; Property
          Management across Chikkaballapur District &amp; Devanahalli
        </p>
      </div>
    </footer>
  );
}
