import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  ShieldCheck,
  MapPin,
  PhoneCall,
  ArrowLeft,
  CheckCircle2,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Dhenugiri Estates — CMC Layout, Chikkaballapur (562101). Local real estate advisory and site, farmland, and rental property management across Chikkaballapur district and Devanahalli.",
};

const AREAS_COVERED = [
  "Bagepalli",
  "Chelur",
  "Chikkaballapur",
  "Chinthamani",
  "Devanahalli",
  "Gouribidanoor",
  "Gudibande",
  "Sidlaghatta",
];

export default function AboutPage() {
  const whatsappLink = buildWhatsAppUrl(
    "Namaskara! I would like to connect with your Chikkaballapur office."
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Partnership Firm • NIC Code 68200</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            About Dhenugiri <span className="text-amber-400">Estates</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Headquartered at CMC Layout, Chikkaballapur (Karnataka – 562101), we
            connect property owners, local agents, and buyers across
            agricultural land, residential plots, commercial spaces, and budget
            rentals (1 RK, 1 BHK, and independent houses), backed by ongoing
            property management for out-of-town owners.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">How We Work</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Rather than competing with offline agents, we partner with local
            taluk brokers while running preliminary document checks and
            structured geo-tagged photo/video reporting for Bengaluru and NRI
            owners.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              "Geo-tagged photos, walkthroughs, and local units (Acres, Guntas, Sq.Ft.)",
              "Preliminary RTC / Pahani, EC, Khata, and DC conversion screening",
              "Physical site visits coordinated from our CMC Layout office",
              "Monthly site, farmland, and rental caretaking for absentee owners",
            ].map((point) => (
              <div
                key={point}
                className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-bold text-slate-900">Leadership</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-base font-bold text-slate-900">
                Manjunath A.V.
              </p>
              <p className="text-xs font-semibold text-amber-700">
                Active Managing Partner • B.E. (Information Science)
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Over 20 years of local experience in Chikkaballapur across IT
                services, Government department contract faculty roles, and
                active real estate brokerage. Leads full-time operations,
                preliminary document checks, broker partnerships, and site
                inspections from CMC Layout.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-base font-bold text-slate-900">T.N. Vinay</p>
              <p className="text-xs font-semibold text-amber-700">
                Non-Executive Technical Partner • B.E. (Information Science)
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                20 years of IT experience in web application architecture, cloud
                deployment, and database design. Participates strictly in a
                non-executive, capital-contributing, and technical advisory
                capacity.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-amber-600" />
            <h2 className="text-xl font-bold text-slate-900">Areas We Serve</h2>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {AREAS_COVERED.map((area) => (
              <div
                key={area}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-sm font-semibold text-slate-800"
              >
                {area}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row">
          <div>
            <h3 className="text-lg font-bold">
              CMC Layout, Chikkaballapur, Karnataka – 562101
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              Message us directly on WhatsApp for listings or property care.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse Listings
            </Link>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <PhoneCall className="h-4 w-4" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
