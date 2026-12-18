import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  Handshake,
  Trees,
  Home,
  Megaphone,
  FileCheck2,
  Sparkles,
  PhoneCall,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Services & Plans",
  description:
    "Co-broking, vacant site & farmland caretaking AMCs, end-to-end rental management, featured developer listings, and verified buyer site tours in Chikkaballapur.",
};

const SERVICES = [
  {
    title: "Co-Broking & Deal Closures",
    price: "1% – 2% commission",
    description:
      "Land, residential plot, and commercial sales across Chikkaballapur district and Devanahalli, including 50:50 co-broking with partnered local agents.",
    icon: Handshake,
  },
  {
    title: "Vacant Site & Farmland Care",
    price: "₹1,500–₹3,500/mo (sites) • ₹4,000–₹10,000/mo (farmland)",
    description:
      "Monthly geo-tagged photo/video inspections, boundary and fencing upkeep, encroachment vigilance, weed clearing, and plantation supervision.",
    icon: Trees,
  },
  {
    title: "End-to-End Rental Management",
    price: "8%–10% of rent or ₹1,500–₹4,000/mo",
    description:
      "Tenant sourcing, police/background verification, rental agreements, monthly rent remittance, plumbing/electrical coordination, and move-in/out checks.",
    icon: Home,
  },
  {
    title: "Featured Developer Listings",
    price: "₹1,500 – ₹5,000/month",
    description:
      "Homepage prominence packages for local layout developers, builders, and commercial property owners.",
    icon: Megaphone,
  },
  {
    title: "Verified Buyer Dossiers & Tours",
    price: "₹2,000 – ₹5,000 flat fee",
    description:
      "Curated site tours and preliminary RTC / Pahani, EC, and Khata document screening for out-of-town Bengaluru and NRI buyers.",
    icon: FileCheck2,
  },
  {
    title: "Rental Listing Boosts",
    price: "Free basic • ₹300 – ₹500 boost",
    description:
      "Free basic listings for 1 RK, 1 BHK, 2 BHK, and independent houses, with optional Urgent / Verified boosts for self-managing landlords.",
    icon: Sparkles,
  },
];

export default function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Services &amp; <span className="text-amber-400">Plans</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            From buying and selling land to monthly site, farmland, and rental
            caretaking operated from CMC Layout, Chikkaballapur.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            const link = buildWhatsAppUrl(
              `Namaskara! I would like details about: ${service.title} (${service.price})`
            );

            return (
              <div
                key={service.title}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                  {service.title}
                </h2>
                <p className="mt-1 text-xs font-bold text-amber-700">
                  {service.price}
                </p>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
