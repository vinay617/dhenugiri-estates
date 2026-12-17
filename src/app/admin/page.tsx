"use client";
import { useEffect, useState } from "react";
import { supabase, Property } from "@/lib/supabase";
import imageCompression from "browser-image-compression";
import { Upload, LogOut, Trash2, CheckCircle } from "lucide-react";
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
 const [location, setLocation] = useState("");
 const [khataStatus, setKhataStatus] = useState("A-Khata");
 const [description, setDescription] = useState("");
 const [files, setFiles] = useState<FileList | null>(null);
 const [uploading, setUploading] = useState(false);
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
 const { data, error } = await supabase.auth.signInWithPassword({ email, password });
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
const fileName = `${Date.now()}-${i}-${compressedFile.name.replace(/\s+/g, "-")}`;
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
setLocation("");
setDescription("");
setFiles(null);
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
await supabase.from("properties").update({ status: nextStatus }).eq("id", item.id);
loadProperties();
}
async function deleteProperty(id: string) {
if (!confirm("Delete this property permanently?")) return;
await supabase.from("properties").delete().eq("id", id);
loadProperties();
}
if (!session) {
return (
<div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
<form
onSubmit={handleLogin}
className="w-full max-w-sm rounded-xl bg-white p-6 shadow-md"
>
<h1 className="text-xl font-bold text-slate-900">Dhenugiri Admin Login</h1>
<p className="mt-1 text-xs text-slate-500">Sign in to upload &amp; manage properties</p>
{authError && (
<p className="mt-3 rounded bg-red-50 p-2 text-xs text-red-600">{authError}</p>
)}
<div className="mt-4 space-y-3">
<input
type="email"
required
placeholder="Admin Email"
value={email}
onChange={(e) => setEmail(e.target.value)}
className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm textslate-900"
/>
<input
type="password"
required
placeholder="Password"
value={password}
onChange={(e) => setPassword(e.target.value)}
className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm textslate-900"
/>
<button
type="submit"
className="w-full rounded-lg bg-emerald-800 py-2.5 text-sm font-semibold text-white 
hover:bg-emerald-700"
>
Sign In
</button>
</div>
 </form>
 </div>
 );
 }
 return (
 <div className="min-h-screen bg-slate-50 pb-12 text-slate-900">
 <header className="bg-emerald-900 px-4 py-4 text-white">
 <div className="mx-auto flex max-w-3xl items-center justify-between">
 <h1 className="text-lg font-bold">Admin Property Manager</h1>
 <button
 onClick={handleLogout}
 className="flex items-center gap-1 rounded bg-emerald-800 px-3 py-1.5 text-xs fontmedium hover:bg-emerald-700"
 >
 <LogOut className="h-3.5 w-3.5" /> Logout
 </button>
 </div>
 </header>
 <main className="mx-auto max-w-3xl px-4 pt-6">
 <form
 onSubmit={handleAddProperty}
 className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
 >
 <h2 className="text-base font-bold text-slate-800">Add New Property</h2>
 <div className="grid gap-3 sm:grid-cols-2">
 <input
 required
 placeholder="Property Title (e.g., 30x40 Site near Nandi Road)"
 value={title}
 onChange={(e) => setTitle(e.target.value)}
 className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
 />
 <select
 value={category}
 onChange={(e) => setCategory(e.target.value)}
 className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
 >
 <option>Plots / Sites</option>
 <option>Residential Houses / Rentals</option>
 <option>Agricultural Land</option>
 <option>Commercial Spaces</option>
 </select>
 </div>
 <div className="grid gap-3 sm:grid-cols-3">
 <select
 value={listingType}
 onChange={(e) => setListingType(e.target.value)}
 className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
 >
 <option>Sale</option>
 <option>Rent</option>
 </select>
 <input
 required
 placeholder="Price (e.g., ₹25 Lakhs or ₹8,000/mo)"
 value={price}
 onChange={(e) => setPrice(e.target.value)}
 className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
 />
 <input
  required
  placeholder="Size (e.g., 1200 Sq.Ft / 2 Acres 10 Guntas)"
  value={dimensions}
  onChange={(e) => setDimensions(e.target.value)}
  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
  />
  </div>
  <div className="grid gap-3 sm:grid-cols-2">
  <input
  required
  placeholder="Location (e.g., CMC Layout, Chikkaballapur)"
  value={location}
  onChange={(e) => setLocation(e.target.value)}
  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
  />
  <select
  value={khataStatus}
  onChange={(e) => setKhataStatus(e.target.value)}
  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
  />
  <div>
  <label className="mb-1 block text-xs font-semibold text-slate-700">
  Upload Property Photos (Auto-compressed for mobile)
  </label>
  <input
  type="file"
  accept="image/*"
  multiple
  onChange={(e) => setFiles(e.target.files)}
  className="w-full rounded-lg border border-dashed border-slate-300 p-3 text-xs"
  />
  </div>
  <button
  type="submit"
  disabled={uploading}
  className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 
 py-3 text-sm font-bold text-white hover:bg-emerald-600 disabled:bg-slate-400"
  >
  <Upload className="h-4 w-4" />
  {uploading ? "Compressing &amp; Publishing..." : "Publish Property Live"}
  </button>
  </form>
  <div className="mt-8">
  <h3 className="mb-3 text-sm font-bold text-slate-700">
  Existing Listings ({properties.length})
  </h3>
  <div className="space-y-2.5">
 {properties.map((item) => (
 <div
 key={item.id}
 className="flex items-center justify-between rounded-lg border border-slate-200 
bg-white p-3 shadow-sm"
 >
 <div>
 <p className="text-sm font-bold text-slate-900">{item.title}</p>
 <p className="text-xs text-slate-500">
 {item.price} • {item.location} •{" "}
 <span className={item.status === "Sold" ? "text-red-600 font-semibold" : 
"text-emerald-700 font-semibold"}>
 {item.status}
 </span>
 </p>
 </div>
 <div className="flex items-center gap-2">
 <button
 onClick={() => toggleStatus(item)}
 className="flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 
text-xs font-medium hover:bg-slate-100"
 >
 <CheckCircle className="h-3.5 w-3.5" />
 {item.status === "Available" ? "Mark Sold" : "Re-open"}
 </button>
 <button
 onClick={() => deleteProperty(item.id)}
 className="rounded bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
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