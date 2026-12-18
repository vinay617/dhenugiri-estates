"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { PhoneCall, Send, CheckCircle2, MapPin } from "lucide-react";

const REQUEST_TYPES = [
  "List Property for Sale / Rent",
  "Vacant Site / Farmland Caretaking AMC",
  "End-to-End Rental Management",
  "Verified Buyer Site Tour",
  "Featured Developer Listing",
];

const CATEGORIES = [
  "Plots / Sites",
  "Residential Houses / Rentals",
  "Agricultural Land",
  "Commercial Spaces",
];

const TALUKS = [
  "Bagepalli",
  "Chelur",
  "Chikkaballapur",
  "Chinthamani",
  "Devanahalli",
  "Gouribidanoor",
  "Gudibande",
  "Sidlaghatta",
];

const KHATA_OPTIONS = [
  "A-Khata",
  "E-Khata",
  "B-Khata",
  "DC Converted",
  "RTC / Pahani Clear",
  "Not Sure / Need Check",
];

export default function ContactPage() {
  const [requestType, setRequestType] = useState(REQUEST_TYPES[0]);
  const [role, setRole] = useState("Property Owner");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [listingType, setListingType] = useState("Sale");
  const [category, setCategory] = useState("Plots / Sites");
  const [taluk, setTaluk] = useState("Chikkaballapur");
  const [location, setLocation] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [price, setPrice] = useState("");
  const [khataStatus, setKhataStatus] = useState("A-Khata");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const message = [
      "Namaskara Dhenugiri Estates! New enquiry:",
      `*Request Type:* ${requestType}`,
      `*Submitted By:* ${role}`,
      `*Name:* ${name.trim()}`,
      `*Phone:* ${phone.trim()}`,
      `*Listing Type:* For ${listingType}`,
      `*Category:* ${category}`,
      `*Taluk:* ${taluk}`,
      `*Village / Layout:* ${location.trim()}`,
      `*Size / Dimensions:* ${dimensions.trim()}`,
      `*Expected Price / Budget:* ${price.trim()}`,
      `*Document / Khata Status:* ${khataStatus}`,
      notes.trim() ? `*Extra Details:* ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <section className="bg-slate-900 py-12 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Contact &amp; List on{" "}
            <span className="text-amber-400">Dhenugiri Estates</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Submit a property for listing or request site, farmland, and rental
            management across Chikkaballapur district and Devanahalli.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              How can we help you?
            </label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              aria-label="Request Type"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium focus:border-slate-900 focus:outline-none"
            >
              {REQUEST_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              aria-label="Submitted By"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option>Property Owner</option>
              <option>Bengaluru / NRI Owner</option>
              <option>Local Agent / Broker</option>
              <option>Layout Developer</option>
              <option>Buyer / Tenant</option>
            </select>
            <input
              required
              placeholder="Your Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <input
              required
              type="tel"
              placeholder="Mobile Number (10 digits)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value)}
              aria-label="Listing Type"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option value="Sale">For Sale</option>
              <option value="Rent">For Rent / Lease</option>
            </select>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Property Category"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <select
              value={taluk}
              onChange={(e) => setTaluk(e.target.value)}
              aria-label="Taluk"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {TALUKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Village / Layout (e.g., Nandi Road, CMC Layout)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <input
              required
              placeholder="Size (e.g., 30x40 / 2 Acres)"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <input
              required
              placeholder="Price / Budget (e.g., ₹28 Lakhs)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <select
              value={khataStatus}
              onChange={(e) => setKhataStatus(e.target.value)}
              aria-label="Khata Status"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {KHATA_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            placeholder="Road width, facing direction, borewell / water source, nearby landmarks..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              After WhatsApp opens, press Send and attach 2–4 clear photos of
              the property so our team can verify and publish it.
            </span>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Send className="h-4 w-4" />
            <span>Send Details on WhatsApp</span>
          </button>
        </form>

        <div className="mt-6 space-y-2 text-center text-xs text-slate-500">
          <p className="inline-flex items-center justify-center gap-1.5 font-medium text-slate-700">
            <MapPin className="h-3.5 w-3.5 text-amber-600" />
            <span>
              Registered Office: CMC Layout, Chikkaballapur, Karnataka – 562101
            </span>
          </p>
          <p>
            Prefer a quick chat instead?{" "}
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>Chat directly on WhatsApp</span>
            </a>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
