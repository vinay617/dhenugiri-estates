"use client";

import { useEffect, useState } from "react";
import { supabase, Property } from "@/lib/supabase";
import { MapPin, Maximize2, CheckCircle2, PhoneCall } from "lucide-react";

const CATEGORIES = [
  "All",
  "Plots / Sites",
  "Residential Houses / Rentals",
  "Agricultural Land",
  "Commercial Spaces",
];

export default function HomePage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210";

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

  const filtered =
    selectedCategory === "All"
      ? properties
      : properties.filter((p) => p.category === selectedCategory);

  function getWhatsAppLink(property: Property) {
    const text = `Namaskara Dhenugiri Estates! I am interested in:\n*${property.title}*\nLocation: ${property.location}\nPrice: ${property.price}\nPlease share more details.`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-emerald-900 text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              Dhenugiri Estates
            </h1>
            <p className="text-xs text-emerald-200">
              Verified Plots, Farmland &amp; Rentals • Chikkaballapur
            </p>
          </div>
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
          >
            <PhoneCall className="h-4 w-4" />
            <span>WhatsApp Us</span>
          </a>
        </div>
      </header>

      {/* Category Filter Pills */}
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                selectedCategory === cat
                  ? "bg-emerald-800 text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Property Grid */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        {loading ? (
          <p className="py-12 text-center text-slate-500">Loading verified properties...</p>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-slate-500">
            No properties listed under this category yet.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Cover Image */}
                <div className="relative h-52 w-full bg-slate-200">
                  {item.image_urls?.[0] ? (
                    <img
                      src={item.image_urls[0]}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No Photo Available
                    </div>
                  )}
                  <span
                    className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold uppercase text-white ${
                      item.status === "Sold" ? "bg-red-600" : "bg-emerald-700"
                    }`}
                  >
                    {item.status === "Sold" ? "Sold Out" : `For ${item.listing_type}`}
                  </span>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
                    <span>{item.category}</span>
                    <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.khata_status}
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1 text-xl font-extrabold text-emerald-800">{item.price}</p>

                  <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Maximize2 className="h-4 w-4 text-slate-400" />
                      <span>{item.dimensions}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <span>{item.location}</span>
                    </div>
                  </div>

                  {item.description && (
                    <p className="mt-3 line-clamp-2 text-xs text-slate-500">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-auto pt-4">
                    <a
                      href={getWhatsAppLink(item)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block w-full rounded-lg py-2.5 text-center text-sm font-semibold text-white transition ${
                        item.status === "Sold"
                          ? "pointer-events-none bg-slate-400"
                          : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {item.status === "Sold" ? "Property Sold" : "Inquire on WhatsApp"}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
