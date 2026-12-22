"use client";

import { useEffect, useState } from "react";
import { supabase, Property } from "@/lib/supabase";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  MapPin,
  Maximize2,
  CheckCircle2,
  PhoneCall,
  Search,
  ShieldCheck,
  Home,
  BadgeCheck,
} from "lucide-react";

const CATEGORIES = [
  "All",
  "Plots / Sites",
  "Residential Houses / Rentals",
  "Agricultural Land",
  "Commercial Spaces",
];

const LISTING_TYPES = ["All", "Sale", "Rent"];

const TALUKS = [
  "All Areas",
  "Bagepalli",
  "Chelur",
  "Chikkaballapur",
  "Chinthamani",
  "Devanahalli",
  "Gouribidanoor",
  "Gudibande",
  "Sidlaghatta",
];

function isPropertyVerified(property: Property): boolean {
  return (
    /\[Verified by Agent\]/i.test(property.description || "") ||
    /\bverified(\s+by\s+agent)?\b/i.test(property.khata_status || "")
  );
}

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedTaluk, setSelectedTaluk] = useState("All Areas");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    setLoading(true);
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setProperties(data);
    setLoading(false);
  }

  const filtered = properties.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchesType =
      selectedType === "All" || p.listing_type === selectedType;
    const matchesTaluk =
      selectedTaluk === "All Areas" || p.taluk === selectedTaluk;
    const matchesVerified = !onlyVerified || isPropertyVerified(p);
    const matchesSearch =
      searchQuery.trim() === "" ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.taluk && p.taluk.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.khata_status.toLowerCase().includes(searchQuery.toLowerCase());

    return (
      matchesCategory &&
      matchesType &&
      matchesTaluk &&
      matchesVerified &&
      matchesSearch
    );
  });

  function getWhatsAppLink(property: Property) {
    const areaText = property.taluk
      ? `${property.location}, ${property.taluk}`
      : property.location;
    const text = `Namaskara Dhenugiri Estates! I am interested in:\n*${property.title}*\nLocation: ${areaText}\nPrice: ${property.price}\nPlease share more details.`;
    return buildWhatsAppUrl(text);
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-slate-50 text-slate-900 selection:bg-amber-200 selection:text-slate-900">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 pb-20 pt-10 text-white sm:pb-24 sm:pt-14">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-slate-900 to-slate-950" />
        <div className="relative mx-auto max-w-6xl px-4 text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Document &amp; Khata Verified Listings</span>
          </div>

          <h2 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Buy, Sell &amp; Rent Trusted Properties in{" "}
            <span className="text-amber-400">Chikkaballapur</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Explore clear-title residential sites, agricultural farmland,
            commercial spaces, and rental homes directly with transparent
            pricing.
          </p>
        </div>
      </section>

      {/* Floating Search & Filter Bar */}
      <div className="relative z-20 mx-auto -mt-12 w-full max-w-6xl px-4">
        <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xl shadow-slate-900/5 sm:p-5">
          <div className="flex w-full min-w-0 flex-col gap-3 md:flex-row md:items-center">
            {/* Search Input */}
            <div className="relative w-full min-w-0 md:flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search location, site, or Khata..."
                className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            {/* Taluk / Town Dropdown Filter */}
            <select
              value={selectedTaluk}
              onChange={(e) => setSelectedTaluk(e.target.value)}
              aria-label="Filter by Taluk or Area"
              className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 md:w-48 md:shrink-0"
            >
              {TALUKS.map((taluk) => (
                <option key={taluk} value={taluk}>
                  {taluk}
                </option>
              ))}
            </select>

            {/* Sale / Rent Toggle */}
            <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 md:flex md:w-auto md:shrink-0 md:items-center md:gap-1.5">
              {LISTING_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`min-w-0 truncate rounded-lg px-2 py-2 text-[11px] font-bold uppercase tracking-wide transition sm:px-4 sm:text-xs ${
                    selectedType === type
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {type === "All" ? "All" : `For ${type}`}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips & Verified Filter */}
          <div className="mt-4 flex w-full max-w-full items-center gap-2 overflow-x-auto border-t border-slate-100 pb-1 pt-3.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                  selectedCategory === cat
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}

            <span className="h-4 w-px shrink-0 bg-slate-200" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setOnlyVerified((prev) => !prev)}
              aria-pressed={onlyVerified}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
                onlyVerified
                  ? "border-red-600 bg-red-600 text-white shadow-sm"
                  : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
              }`}
            >
              <BadgeCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Verified Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Property Grid */}
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
              {onlyVerified ? "Verified " : ""}
              {selectedCategory === "All"
                ? onlyVerified
                  ? "Properties"
                  : "Featured Properties"
                : selectedCategory}
              {selectedTaluk !== "All Areas" ? ` in ${selectedTaluk}` : ""}
            </h3>
            <p className="text-xs text-slate-500">
              Showing {filtered.length}{" "}
              {filtered.length === 1 ? "property" : "properties"}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-48 w-full rounded-xl bg-slate-200" />
                <div className="mt-4 h-4 w-1/3 rounded bg-slate-200" />
                <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
                <div className="mt-3 h-6 w-1/2 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Home className="mx-auto h-10 w-10 text-slate-300" />
            <h4 className="mt-3 text-base font-bold text-slate-900">
              No matching properties found
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search filter or switching taluks/categories.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSelectedType("All");
                setSelectedTaluk("All Areas");
                setOnlyVerified(false);
                setSearchQuery("");
              }}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isSold = item.status === "Sold";
              const isRent = item.listing_type === "Rent";
              const isVerified = isPropertyVerified(item);
              const cleanDescription = (item.description || "")
                .replace(/\s*\[Verified by Agent\]\s*/gi, " ")
                .trim();

              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-200">
                    {item.image_urls?.[0] ? (
                      <img
                        src={item.image_urls[0]}
                        alt={item.title}
                        className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                          isSold ? "grayscale-[40%]" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-400">
                        No Photo Available
                      </div>
                    )}

                    <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent" />

                    <span
                      className={`absolute left-3.5 top-3.5 rounded-lg px-3 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm ${
                        isSold
                          ? "bg-red-600 text-white"
                          : isRent
                          ? "bg-amber-500 text-slate-950"
                          : "bg-slate-900 text-white"
                      }`}
                    >
                      {isSold ? "Sold Out" : `For ${item.listing_type}`}
                    </span>

                    {isVerified && (
                      <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        <span>Verified</span>
                      </span>
                    )}

                    <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm backdrop-blur-sm">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {item.khata_status}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                      {item.category}
                    </span>

                    <h4 className="mt-1 line-clamp-1 text-lg font-bold text-slate-900">
                      {item.title}
                    </h4>

                    <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950">
                      {item.price}
                    </p>

                    <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                      <div className="flex items-center gap-2.5">
                        <Maximize2 className="h-4 w-4 shrink-0 text-amber-600" />
                        <span className="font-medium">{item.dimensions}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 shrink-0 text-amber-600" />
                        <span className="line-clamp-1 font-medium">
                          {item.location}
                          {item.taluk ? `, ${item.taluk}` : ""}
                        </span>
                      </div>
                    </div>

                    {cleanDescription && (
                      <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                        {cleanDescription}
                      </p>
                    )}

                    <div className="mt-auto pt-5">
                      <a
                        href={getWhatsAppLink(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
                          isSold
                            ? "pointer-events-none bg-slate-200 text-slate-500"
                            : "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 hover:shadow"
                        }`}
                      >
                        {!isSold && <PhoneCall className="h-4 w-4" />}
                        <span>
                          {isSold ? "Property Sold" : "Inquire on WhatsApp"}
                        </span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
