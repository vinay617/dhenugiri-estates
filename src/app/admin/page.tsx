"use client";

import { useEffect, useState, useRef } from "react";
import { supabase, Property } from "@/lib/supabase";
import imageCompression from "browser-image-compression";
import {
  Upload,
  LogOut,
  Trash2,
  CheckCircle,
  Building2,
  Lock,
  PlusCircle,
} from "lucide-react";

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

export default function AdminDashboard() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Plots / Sites");
  const [listingType, setListingType] = useState("Sale");
  const [price, setPrice] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [taluk, setTaluk] = useState("Chikkaballapur");
  const [location, setLocation] = useState("");
  const [khataStatus, setKhataStatus] = useState("A-Khata");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadProperties();
    });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setAuthError(error.message);
    } else {
      setSession(data.session);
      loadProperties();
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
  }

  async function loadProperties() {
    const { data } = await supabase
      .from("properties")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setProperties(data);
  }

  async function handleAddProperty(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];

      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const compressedFile = await imageCompression(files[i], {
            maxSizeMB: 0.3,
            maxWidthOrHeight: 1280,
            useWebWorker: true,
          });

          const fileName = `${Date.now()}-${i}-${compressedFile.name.replace(
            /\s+/g,
            "-"
          )}`;
          const { error: uploadError } = await supabase.storage
            .from("property-images")
            .upload(fileName, compressedFile);

          if (uploadError) throw uploadError;

          const { data: publicUrlData } = supabase.storage
            .from("property-images")
            .getPublicUrl(fileName);

          uploadedUrls.push(publicUrlData.publicUrl);
        }
      }

      const { error: insertError } = await supabase.from("properties").insert([
        {
          title,
          category,
          listing_type: listingType,
          price,
          dimensions,
          taluk,
          location,
          khata_status: khataStatus,
          description,
          image_urls: uploadedUrls,
          status: "Available",
        },
      ]);

      if (insertError) throw insertError;

      setTitle("");
      setPrice("");
      setDimensions("");
      setTaluk("Chikkaballapur");
      setLocation("");
      setDescription("");
      setFiles(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      alert("Property published successfully!");
      loadProperties();
    } catch (err: any) {
      alert("Upload error: " + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function toggleStatus(item: Property) {
    const nextStatus = item.status === "Available" ? "Sold" : "Available";
    await supabase
      .from("properties")
      .update({ status: nextStatus })
      .eq("id", item.id);
    loadProperties();
  }

  async function deleteProperty(item: Property) {
    if (!confirm("Delete this property and all its photos permanently?")) return;

    try {
      if (item.image_urls && item.image_urls.length > 0) {
        const filePaths = item.image_urls
          .map((url) => {
            const parts = url.split("/property-images/");
            return parts.length > 1 ? decodeURIComponent(parts[1]) : null;
          })
          .filter((path): path is string => Boolean(path));

        if (filePaths.length > 0) {
          const { error: storageError } = await supabase.storage
            .from("property-images")
            .remove(filePaths);

          if (storageError) {
            console.error("Storage cleanup warning:", storageError.message);
          }
        }
      }

      const { error: dbError } = await supabase
        .from("properties")
        .delete()
        .eq("id", item.id);

      if (dbError) throw dbError;

      loadProperties();
    } catch (err: any) {
      alert("Error deleting property: " + err.message);
    }
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-2xl border border-slate-800 bg-white p-7 shadow-2xl"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-center text-xl font-bold text-slate-900">
            Dhenugiri Admin Portal
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Sign in to upload &amp; manage property listings
          </p>

          {authError && (
            <p className="mt-4 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs font-medium text-red-600">
              {authError}
            </p>
          )}

          <div className="mt-5 space-y-3.5">
            <input
              type="email"
              required
              placeholder="Admin Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
            >
              Sign In to Dashboard
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16 text-slate-900">
      <header className="sticky top-0 z-20 bg-slate-900 px-4 py-4 text-white shadow-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-amber-400" />
            <h1 className="text-base font-bold sm:text-lg">
              Dhenugiri <span className="text-amber-400">Admin</span>
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6">
        <form
          onSubmit={handleAddProperty}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <PlusCircle className="h-5 w-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">
              Publish New Property
            </h2>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <input
              required
              placeholder="Property Title (e.g., 30x40 Site near Nandi Road)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option>Plots / Sites</option>
              <option>Residential Houses / Rentals</option>
              <option>Agricultural Land</option>
              <option>Commercial Spaces</option>
            </select>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option>Sale</option>
              <option>Rent</option>
            </select>
            <input
              required
              placeholder="Price (e.g., ₹25 Lakhs or ₹8,000/mo)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <input
              required
              placeholder="Size (e.g., 1200 Sq.Ft / 2 Acres)"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <select
              value={taluk}
              onChange={(e) => setTaluk(e.target.value)}
              aria-label="Select Taluk"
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
              placeholder="Area / Village (e.g., CMC Layout, Nandi Road)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            />
            <select
              value={khataStatus}
              onChange={(e) => setKhataStatus(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option>A-Khata</option>
              <option>E-Khata</option>
              <option>B-Khata</option>
              <option>DC Converted</option>
              <option>RTC / Pahani Clear</option>
            </select>
          </div>

          <textarea
            rows={2}
            placeholder="Short details (road width, facing, water source, landmarks...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Upload Property Photos (Auto-compressed for fast loading)
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:bg-slate-300 disabled:text-slate-500"
          >
            <Upload className="h-4 w-4" />
            <span>
              {uploading
                ? "Compressing & Publishing..."
                : "Publish Property Live"}
            </span>
          </button>
        </form>

        <div className="mt-8">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Active &amp; Past Listings ({properties.length})
          </h3>
          <div className="space-y-3">
            {properties.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      {item.listing_type}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        item.status === "Sold"
                          ? "text-red-600"
                          : "text-emerald-600"
                      }`}
                    >
                      • {item.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.price} • {item.location}
                    {item.taluk ? `, ${item.taluk}` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => toggleStatus(item)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>
                      {item.status === "Available" ? "Mark Sold" : "Re-open"}
                    </span>
                  </button>
                  <button
                    onClick={() => deleteProperty(item)}
                    aria-label="Delete property"
                    className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
