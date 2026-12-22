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
  RotateCcw,
  Eye,
  EyeOff,
  MapPin,
  Maximize2,
  Pencil,
  X,
  BadgeCheck,
} from "lucide-react";

const CUSTOM = "__custom__";

const CATEGORY_OPTIONS = [
  "Plots / Sites",
  "Residential Houses / Rentals",
  "Agricultural Land",
  "Commercial Spaces",
];

const LISTING_TYPE_OPTIONS = ["Sale", "Rent"];

const SALE_PRICE_UNITS = ["Thousands", "Lakhs", "Crore"] as const;
type SalePriceUnit = (typeof SALE_PRICE_UNITS)[number];

const FLOOR_OPTIONS = [
  "Ground Floor",
  "1st Floor",
  "2nd Floor",
  "3rd Floor",
  "4th Floor",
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

const AREAS_BY_TALUK: Record<string, string[]> = {
  Bagepalli: ["Town Center", "NH-44 Belt", "Gulur Road"],
  Chelur: ["Chelur Town", "Chintamani Road"],
  Chikkaballapur: [
    "CMC Layout",
    "Nandi Road",
    "BB Road",
    "Vapnahalli",
    "Agalgurki",
    "Kandavara",
  ],
  Chinthamani: ["Chinthamani Town", "Kaiwara Road", "Sidlaghatta Road"],
  Devanahalli: [
    "Devanahalli Town",
    "STRR Belt",
    "Vijayapura Road",
    "Airport Approach",
  ],
  Gouribidanoor: [
    "Gouribidanoor Town",
    "Vidurashwatha Road",
    "Industrial Area",
  ],
  Gudibande: ["Gudibande Town", "NH-44 Approach"],
  Sidlaghatta: ["Sidlaghatta Town", "Melur Road", "Jangamakote"],
};

const SIZE_PRESETS: Record<string, string[]> = {
  "Plots / Sites": [
    "20x30 (600 Sq.Ft.)",
    "30x40 (1200 Sq.Ft.)",
    "30x50 (1500 Sq.Ft.)",
    "40x60 (2400 Sq.Ft.)",
  ],
  "Residential Houses / Rentals": [
    "1 BHK (650 Sq.Ft.)",
    "2 BHK (1100 Sq.Ft.)",
    "3 BHK (1600 Sq.Ft.)",
    "Duplex (2400 Sq.Ft.)",
  ],
  "Commercial Spaces": [
    "500 Sq.Ft. Shop",
    "1000 Sq.Ft. Floor",
    "2400 Sq.Ft. Corner Site",
  ],
};

const RENT_PRICE_PRESETS = [
  "₹6,000/mo",
  "₹8,000/mo",
  "₹12,000/mo",
  "₹18,000/mo",
  "₹25,000/mo",
  "₹40,000/mo",
];

const FACING_OPTIONS = [
  "East Facing",
  "North Facing",
  "West Facing",
  "South Facing",
  "North-East Corner",
];

const ROAD_OPTIONS = [
  "20 ft Road",
  "30 ft Road",
  "40 ft Road",
  "60 ft Road",
  "Tar Highway Access",
];

const WATER_OPTIONS = [
  "Borewell",
  "CMC / Municipal Water",
  "Borewell + CMC Water",
  "Open Well / Canal",
  "No Water",
];

const AGENT_VERIFIED_TAG = "[Verified by Agent]";

function requiresFloorField(category: string): boolean {
  return (
    category === "Residential Houses / Rentals" ||
    category === "Commercial Spaces"
  );
}

function isAgentVerified(
  description?: string | null,
  khataStatus?: string | null
): boolean {
  return Boolean(
    (description && /\[Verified by Agent\]/i.test(description)) ||
      (khataStatus && /\bverified(\s+by\s+agent)?\b/i.test(khataStatus))
  );
}

function stripVerifiedTag(description?: string | null): string {
  if (!description) return "";
  return description
    .replace(/\s*\[Verified by Agent\]\s*/gi, " ")
    .trim();
}

function stripVerifiedFromKhata(khataStatus?: string | null): string {
  if (!khataStatus) return "E-Khata";
  const cleaned = khataStatus
    .replace(/\s*[•|,-]?\s*verified(\s+by\s+agent)?\b/gi, "")
    .trim();
  return cleaned || "E-Khata";
}

export default function AdminDashboard() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [removedImageUrls, setRemovedImageUrls] = useState<string[]>([]);

  const [categoryChoice, setCategoryChoice] = useState("Plots / Sites");
  const [customCategory, setCustomCategory] = useState("");
  const [listingTypeChoice, setListingTypeChoice] = useState("Sale");
  const [customListingType, setCustomListingType] = useState("");
  const [saleAmount, setSaleAmount] = useState("");
  const [saleUnit, setSaleUnit] = useState<SalePriceUnit>("Lakhs");
  const [priceChoice, setPriceChoice] = useState(RENT_PRICE_PRESETS[1]);
  const [customPrice, setCustomPrice] = useState("");
  const [sizeChoice, setSizeChoice] = useState(
    SIZE_PRESETS["Plots / Sites"][1]
  );
  const [customSize, setCustomSize] = useState("");
  const [floor, setFloor] = useState("");
  const [agriUnit, setAgriUnit] = useState<"Gunta" | "Acre">("Acre");
  const [agriValue, setAgriValue] = useState("");
  const [taluk, setTaluk] = useState("Chikkaballapur");
  const [locationChoice, setLocationChoice] = useState(
    AREAS_BY_TALUK["Chikkaballapur"][0]
  );
  const [customLocation, setCustomLocation] = useState("");
  const [khataStatus, setKhataStatus] = useState("E-Khata");
  const [verifiedByAgent, setVerifiedByAgent] = useState(false);
  const [facing, setFacing] = useState(FACING_OPTIONS[0]);
  const [roadChoice, setRoadChoice] = useState(ROAD_OPTIONS[1]);
  const [customRoad, setCustomRoad] = useState("");
  const [waterSource, setWaterSource] = useState(WATER_OPTIONS[2]);
  const [customTitle, setCustomTitle] = useState("");
  const [extraNote, setExtraNote] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [uploading, setUploading] = useState(false);

  const formRef = useRef<HTMLFormElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadProperties();
    });
  }, []);

  useEffect(() => {
    if (!files || files.length === 0) {
      setPreviewUrls([]);
      return;
    }
    const urls = Array.from(files).map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const isEditing = Boolean(editingId);
  const isSale = listingTypeChoice === "Sale";
  const isRent = listingTypeChoice === "Rent";
  const isAgri = categoryChoice === "Agricultural Land";
  const isCustomCategory = categoryChoice === CUSTOM;
  const needsFloor = requiresFloorField(categoryChoice);
  const activeSizeList =
    SIZE_PRESETS[categoryChoice] || SIZE_PRESETS["Plots / Sites"];

  const trimmedSaleAmount = saleAmount.trim();
  const formattedSalePrice = trimmedSaleAmount
    ? `₹${trimmedSaleAmount} ${saleUnit}`
    : "";

  const cleanRentDigits = customPrice.replace(/[^0-9.]/g, "").trim();
  const formattedCustomRent = cleanRentDigits
    ? `₹${Number(cleanRentDigits).toLocaleString("en-IN")}/mo`
    : "";

  const cleanedCustomSize = customSize
    .replace(/\s*sq\.?\s*ft\.?$/i, "")
    .trim();
  const formattedCustomSize = cleanedCustomSize
    ? `${cleanedCustomSize} Sq. Ft.`
    : "";

  const trimmedAgri = agriValue.trim();
  const formattedAgriSize = trimmedAgri
    ? `${trimmedAgri} ${Number(trimmedAgri) === 1 ? agriUnit : `${agriUnit}s`}`
    : "";

  const resolvedCategory = isCustomCategory
    ? customCategory.trim()
    : categoryChoice;
  const resolvedListingType =
    listingTypeChoice === CUSTOM ? customListingType.trim() : listingTypeChoice;
  const resolvedPrice = isSale
    ? formattedSalePrice
    : isRent
    ? priceChoice === CUSTOM
      ? formattedCustomRent
      : priceChoice
    : customPrice.trim();
  const resolvedSize = isAgri
    ? formattedAgriSize
    : isCustomCategory || sizeChoice === CUSTOM
    ? formattedCustomSize
    : sizeChoice;
  const resolvedLocation =
    locationChoice === CUSTOM ? customLocation.trim() : locationChoice;
  const resolvedRoad = roadChoice === CUSTOM ? customRoad.trim() : roadChoice;

  const shortCategory = resolvedCategory
    ? resolvedCategory.split(" / ")[0]
    : "";
  const autoTitle = [
    resolvedSize,
    shortCategory,
    resolvedLocation ? `in ${resolvedLocation}` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const specSummary = [
    needsFloor ? floor : "",
    facing,
    resolvedRoad,
    waterSource,
  ]
    .filter(Boolean)
    .join(" • ");

  const allPreviewPhotos = [...existingImageUrls, ...previewUrls];
  const previewTitle = customTitle.trim() || autoTitle || "Untitled Property";
  const previewDescription = extraNote.trim()
    ? `${specSummary}. ${extraNote.trim()}`
    : specSummary;
  const previewArea = resolvedLocation
    ? `${resolvedLocation}, ${taluk}`
    : taluk;
  const previewBadgeLabel = `FOR ${(resolvedListingType || "Sale").toUpperCase()}`;

  function resetForm() {
    setEditingId(null);
    setExistingImageUrls([]);
    setRemovedImageUrls([]);
    setCustomTitle("");
    setCustomCategory("");
    setCustomListingType("");
    setSaleAmount("");
    setSaleUnit("Lakhs");
    setPriceChoice(RENT_PRICE_PRESETS[1]);
    setCustomPrice("");
    setCustomSize("");
    setFloor("");
    setAgriUnit("Acre");
    setAgriValue("");
    setCustomLocation("");
    setCustomRoad("");
    setExtraNote("");
    setCategoryChoice("Plots / Sites");
    setListingTypeChoice("Sale");
    setSizeChoice(SIZE_PRESETS["Plots / Sites"][1]);
    setTaluk("Chikkaballapur");
    setLocationChoice(AREAS_BY_TALUK["Chikkaballapur"][0]);
    setKhataStatus("E-Khata");
    setVerifiedByAgent(false);
    setFacing(FACING_OPTIONS[0]);
    setRoadChoice(ROAD_OPTIONS[1]);
    setWaterSource(WATER_OPTIONS[2]);
    setFiles(null);
    setShowPreview(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function startEditProperty(item: Property) {
    setEditingId(item.id);
    setExistingImageUrls(item.image_urls ? [...item.image_urls] : []);
    setRemovedImageUrls([]);
    setFiles(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (CATEGORY_OPTIONS.includes(item.category)) {
      setCategoryChoice(item.category);
      setCustomCategory("");
    } else {
      setCategoryChoice(CUSTOM);
      setCustomCategory(item.category || "");
    }

    if (LISTING_TYPE_OPTIONS.includes(item.listing_type)) {
      setListingTypeChoice(item.listing_type);
      setCustomListingType("");
    } else {
      setListingTypeChoice(CUSTOM);
      setCustomListingType(item.listing_type || "");
    }

    const rawPrice = (item.price || "").trim();
    if (item.listing_type === "Sale") {
      const saleMatch = rawPrice.match(
        /^₹?\s*([0-9.]+)\s*(Thousands|Lakhs|Crore)$/i
      );
      if (saleMatch) {
        setSaleAmount(saleMatch[1]);
        const matchedUnit = SALE_PRICE_UNITS.find(
          (u) => u.toLowerCase() === saleMatch[2].toLowerCase()
        );
        setSaleUnit(matchedUnit || "Lakhs");
      } else {
        setSaleAmount(rawPrice.replace(/[^0-9.]/g, ""));
        setSaleUnit("Lakhs");
      }
      setCustomPrice("");
    } else if (item.listing_type === "Rent") {
      if (RENT_PRICE_PRESETS.includes(rawPrice)) {
        setPriceChoice(rawPrice);
        setCustomPrice("");
      } else {
        setPriceChoice(CUSTOM);
        setCustomPrice(rawPrice.replace(/[^0-9.]/g, ""));
      }
    } else {
      setPriceChoice(CUSTOM);
      setCustomPrice(rawPrice);
    }

    const rawSize = (item.dimensions || "").trim();
    if (item.category === "Agricultural Land") {
      const agriMatch = rawSize.match(/^([0-9.]+)\s*(Gunta|Acre)s?$/i);
      if (agriMatch) {
        setAgriValue(agriMatch[1]);
        setAgriUnit(
          agriMatch[2].toLowerCase() === "gunta" ? "Gunta" : "Acre"
        );
      } else {
        setAgriValue(rawSize.replace(/[^0-9.]/g, ""));
        setAgriUnit("Acre");
      }
      setCustomSize("");
    } else if (
      SIZE_PRESETS[item.category] &&
      SIZE_PRESETS[item.category].includes(rawSize)
    ) {
      setSizeChoice(rawSize);
      setCustomSize("");
    } else {
      setSizeChoice(CUSTOM);
      setCustomSize(rawSize.replace(/\s*sq\.?\s*ft\.?$/i, "").trim());
    }

    const nextTaluk = TALUKS.includes(item.taluk)
      ? item.taluk
      : "Chikkaballapur";
    setTaluk(nextTaluk);
    const talukAreas = AREAS_BY_TALUK[nextTaluk] || [];
    if (talukAreas.includes(item.location)) {
      setLocationChoice(item.location);
      setCustomLocation("");
    } else {
      setLocationChoice(CUSTOM);
      setCustomLocation(item.location || "");
    }

    setVerifiedByAgent(isAgentVerified(item.description, item.khata_status));
    setKhataStatus(stripVerifiedFromKhata(item.khata_status));
    setCustomTitle(item.title || "");

    const rawDesc = stripVerifiedTag(item.description);
    const dotSplit = rawDesc.indexOf(". ");
    const specPart = dotSplit !== -1 ? rawDesc.slice(0, dotSplit) : rawDesc;
    const notePart = dotSplit !== -1 ? rawDesc.slice(dotSplit + 2).trim() : "";
    const tokens = specPart
      .split("•")
      .map((t) => t.trim())
      .filter(Boolean);

    if (
      tokens.length === 4 &&
      FLOOR_OPTIONS.includes(tokens[0]) &&
      FACING_OPTIONS.includes(tokens[1]) &&
      WATER_OPTIONS.includes(tokens[3])
    ) {
      setFloor(tokens[0]);
      setFacing(tokens[1]);
      if (ROAD_OPTIONS.includes(tokens[2])) {
        setRoadChoice(tokens[2]);
        setCustomRoad("");
      } else {
        setRoadChoice(CUSTOM);
        setCustomRoad(tokens[2]);
      }
      setWaterSource(tokens[3]);
      setExtraNote(notePart);
    } else if (
      tokens.length === 3 &&
      FACING_OPTIONS.includes(tokens[0]) &&
      WATER_OPTIONS.includes(tokens[2])
    ) {
      setFloor("");
      setFacing(tokens[0]);
      if (ROAD_OPTIONS.includes(tokens[1])) {
        setRoadChoice(tokens[1]);
        setCustomRoad("");
      } else {
        setRoadChoice(CUSTOM);
        setCustomRoad(tokens[1]);
      }
      setWaterSource(tokens[2]);
      setExtraNote(notePart);
    } else {
      setFloor("");
      setFacing(FACING_OPTIONS[0]);
      setRoadChoice(ROAD_OPTIONS[1]);
      setCustomRoad("");
      setWaterSource(WATER_OPTIONS[2]);
      setExtraNote(rawDesc);
    }

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleRemoveExistingPhoto(urlToRemove: string) {
    setExistingImageUrls((prev) => prev.filter((u) => u !== urlToRemove));
    setRemovedImageUrls((prev) => [...prev, urlToRemove]);
  }

  function handleCategoryChange(nextCategory: string) {
    setCategoryChoice(nextCategory);
    if (!requiresFloorField(nextCategory)) {
      setFloor("");
    }
    if (nextCategory === "Agricultural Land") {
      setAgriUnit("Acre");
      setAgriValue("");
      setKhataStatus("RTC / Pahani Clear");
    } else if (nextCategory === CUSTOM) {
      setCustomCategory("");
      setCustomSize("");
    } else {
      setSizeChoice(SIZE_PRESETS[nextCategory][0]);
      setCustomSize("");
    }
  }

  function handleListingTypeChange(nextType: string) {
    setListingTypeChoice(nextType);
    if (nextType === "Sale") {
      setSaleAmount("");
      setSaleUnit("Lakhs");
      setCustomPrice("");
    } else if (nextType === "Rent") {
      setPriceChoice(RENT_PRICE_PRESETS[0]);
      setCustomPrice("");
    } else {
      setCustomListingType("");
      setPriceChoice(CUSTOM);
      setCustomPrice("");
    }
  }

  function handleTalukChange(nextTaluk: string) {
    setTaluk(nextTaluk);
    setLocationChoice(AREAS_BY_TALUK[nextTaluk][0]);
    setCustomLocation("");
  }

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

  async function handleSubmitProperty(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);

    try {
      const finalTitle = customTitle.trim() || autoTitle;
      const finalDescription = verifiedByAgent
        ? `${previewDescription} ${AGENT_VERIFIED_TAG}`.trim()
        : previewDescription;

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

      const payload = {
        title: finalTitle,
        category: resolvedCategory,
        listing_type: resolvedListingType,
        price: resolvedPrice,
        dimensions: resolvedSize,
        taluk,
        location: resolvedLocation,
        khata_status: khataStatus,
        description: finalDescription,
        image_urls: isEditing
          ? [...existingImageUrls, ...uploadedUrls]
          : uploadedUrls,
      };

      if (isEditing && editingId) {
        const { error: updateError } = await supabase
          .from("properties")
          .update(payload)
          .eq("id", editingId);

        if (updateError) throw updateError;

        if (removedImageUrls.length > 0) {
          const pathsToRemove = removedImageUrls
            .map((url) => {
              const parts = url.split("/property-images/");
              return parts.length > 1 ? decodeURIComponent(parts[1]) : null;
            })
            .filter((path): path is string => Boolean(path));

          if (pathsToRemove.length > 0) {
            const { error: storageError } = await supabase.storage
              .from("property-images")
              .remove(pathsToRemove);
            if (storageError) {
              console.error("Storage cleanup warning:", storageError.message);
            }
          }
        }

        resetForm();
        alert("Property updated successfully!");
      } else {
        const { error: insertError } = await supabase
          .from("properties")
          .insert([
            {
              ...payload,
              status: "Available",
            },
          ]);

        if (insertError) throw insertError;

        resetForm();
        alert("Property published successfully!");
      }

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

      if (editingId === item.id) {
        resetForm();
      }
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
          ref={formRef}
          onSubmit={handleSubmitProperty}
          className={`space-y-4 rounded-2xl border bg-white p-6 shadow-sm ${
            isEditing
              ? "border-amber-400 ring-2 ring-amber-400/20"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              {isEditing ? (
                <Pencil className="h-5 w-5 text-amber-500" />
              ) : (
                <PlusCircle className="h-5 w-5 text-amber-500" />
              )}
              <h2 className="text-base font-bold text-slate-900">
                {isEditing ? "Edit Property Listing" : "Publish New Property"}
              </h2>
            </div>
            <button
              type="button"
              onClick={resetForm}
              disabled={uploading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isEditing ? "Cancel Edit" : "Clear / Reset"}</span>
            </button>
          </div>

          <div
            className={`grid gap-3.5 ${
              needsFloor ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div className="space-y-2">
              <select
                value={categoryChoice}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Select Category"
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={CUSTOM}>Custom category...</option>
              </select>
              {isCustomCategory && (
                <input
                  required
                  placeholder="Enter custom category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>

            <div className="space-y-2">
              <select
                value={listingTypeChoice}
                onChange={(e) => handleListingTypeChange(e.target.value)}
                aria-label="Select Listing Type"
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                {LISTING_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value={CUSTOM}>Custom (Lease / Joint Venture)...</option>
              </select>
              {listingTypeChoice === CUSTOM && (
                <input
                  required
                  placeholder="Enter listing type (e.g., Lease)"
                  value={customListingType}
                  onChange={(e) => setCustomListingType(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>

            {needsFloor && (
              <select
                required
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                aria-label="Select Floor"
                className="w-full min-w-0 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                <option value="" disabled>
                  Select Floor *
                </option>
                {FLOOR_OPTIONS.map((fl) => (
                  <option key={fl} value={fl}>
                    {fl}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            {isSale ? (
              <div className="flex gap-2 self-start">
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  required
                  placeholder={
                    saleUnit === "Thousands"
                      ? "e.g., 850"
                      : saleUnit === "Lakhs"
                      ? "e.g., 75"
                      : "e.g., 1.5"
                  }
                  value={saleAmount}
                  onChange={(e) => setSaleAmount(e.target.value)}
                  aria-label="Enter Sale Amount"
                  className="w-full min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
                <select
                  value={saleUnit}
                  onChange={(e) => setSaleUnit(e.target.value as SalePriceUnit)}
                  aria-label="Select Sale Price Unit"
                  className="w-28 shrink-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                >
                  {SALE_PRICE_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            ) : isRent ? (
              <div className="space-y-2">
                <select
                  value={priceChoice}
                  onChange={(e) => setPriceChoice(e.target.value)}
                  aria-label="Select Rent Price"
                  className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                >
                  {RENT_PRICE_PRESETS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  <option value={CUSTOM}>Custom price (/mo)...</option>
                </select>
                {priceChoice === CUSTOM && (
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-slate-900">
                    <span className="pl-3 text-sm font-semibold text-slate-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      placeholder="e.g., 15000"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(e.target.value)}
                      aria-label="Enter monthly rent amount"
                      className="w-full min-w-0 flex-1 px-2 py-2 text-sm focus:outline-none"
                    />
                    <span className="border-l border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                      /mo
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <input
                required
                placeholder="Enter exact price"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                aria-label="Enter exact price"
                className="w-full min-w-0 self-start rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              />
            )}

            {isAgri ? (
              <div className="flex gap-2 self-start">
                <select
                  value={agriUnit}
                  onChange={(e) =>
                    setAgriUnit(e.target.value as "Gunta" | "Acre")
                  }
                  aria-label="Select Land Unit"
                  className="w-24 shrink-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                >
                  <option value="Gunta">Gunta</option>
                  <option value="Acre">Acre</option>
                </select>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  required
                  placeholder={agriUnit === "Gunta" ? "e.g., 20" : "e.g., 2.5"}
                  value={agriValue}
                  onChange={(e) => setAgriValue(e.target.value)}
                  aria-label={`Enter value in ${agriUnit}`}
                  className="w-full min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            ) : isCustomCategory ? (
              <div className="flex items-center self-start overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-slate-900">
                <input
                  required
                  placeholder="e.g., 1575"
                  value={customSize}
                  onChange={(e) => setCustomSize(e.target.value)}
                  aria-label="Enter custom size in Sq. Ft."
                  className="w-full min-w-0 flex-1 px-3 py-2.5 text-sm focus:outline-none"
                />
                <span className="shrink-0 border-l border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600">
                  Sq. Ft.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                <select
                  value={sizeChoice}
                  onChange={(e) => setSizeChoice(e.target.value)}
                  aria-label="Select Size"
                  className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                >
                  {activeSizeList.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value={CUSTOM}>Custom size (Sq. Ft.)...</option>
                </select>
                {sizeChoice === CUSTOM && (
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-slate-900">
                    <input
                      required
                      placeholder="e.g., 1575"
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      aria-label="Enter custom size in Sq. Ft."
                      className="w-full min-w-0 flex-1 px-3 py-2 text-sm focus:outline-none"
                    />
                    <span className="shrink-0 border-l border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                      Sq. Ft.
                    </span>
                  </div>
                )}
              </div>
            )}

            <select
              value={khataStatus}
              onChange={(e) => setKhataStatus(e.target.value)}
              aria-label="Select Khata Status"
              className="w-full min-w-0 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              <option>E-Khata</option>
              <option>A-Khata</option>
              <option>B-Khata</option>
              <option>DC Converted</option>
              <option>RTC / Pahani Clear</option>
            </select>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <select
              value={taluk}
              onChange={(e) => handleTalukChange(e.target.value)}
              aria-label="Select Taluk"
              className="w-full min-w-0 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {TALUKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <div className="space-y-2">
              <select
                value={locationChoice}
                onChange={(e) => setLocationChoice(e.target.value)}
                aria-label="Select Area or Village"
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                {AREAS_BY_TALUK[taluk].map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
                <option value={CUSTOM}>Custom area / village...</option>
              </select>
              {locationChoice === CUSTOM && (
                <input
                  required
                  placeholder="Enter area or village name"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            <select
              value={facing}
              onChange={(e) => setFacing(e.target.value)}
              aria-label="Select Facing"
              className="w-full min-w-0 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {FACING_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <div className="space-y-2">
              <select
                value={roadChoice}
                onChange={(e) => setRoadChoice(e.target.value)}
                aria-label="Select Road Width"
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
              >
                {ROAD_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
                <option value={CUSTOM}>Custom road width...</option>
              </select>
              {roadChoice === CUSTOM && (
                <input
                  required
                  placeholder="Enter road width (e.g., 80 ft Road)"
                  value={customRoad}
                  onChange={(e) => setCustomRoad(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              )}
            </div>

            <select
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
              aria-label="Select Water Source"
              className="w-full min-w-0 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
            >
              {WATER_OPTIONS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <p>
              <strong className="text-slate-800">Auto Title:</strong>{" "}
              {previewTitle}
            </p>
            <p>
              <strong className="text-slate-800">Auto Details:</strong>{" "}
              {previewDescription}
            </p>
            <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
              <input
                placeholder="Optional custom title (leave blank for auto)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
              <input
                placeholder="Optional landmark note"
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            {existingImageUrls.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold text-slate-700">
                  Existing Photos ({existingImageUrls.length})
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {existingImageUrls.map((url) => (
                    <div
                      key={url}
                      className="relative h-16 w-20 overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      <img
                        src={url}
                        alt="Saved property photo"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveExistingPhoto(url)}
                        aria-label="Remove existing photo"
                        className="absolute right-1 top-1 rounded-full bg-red-600 p-0.5 text-white shadow hover:bg-red-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                {isEditing
                  ? "Add More Property Photos (Optional, auto-compressed)"
                  : "Upload Property Photos (Auto-compressed for fast loading)"}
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
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 select-none transition hover:border-red-300 hover:bg-red-50/40">
            <span className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={verifiedByAgent}
                onChange={(e) => setVerifiedByAgent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-red-600"
              />
              <BadgeCheck className="h-4 w-4 shrink-0 text-red-600" />
              <span>Verified by agent</span>
            </span>
            <span className="text-xs font-normal text-slate-500">
              Optional • Shows red Verified badge on listing
            </span>
          </label>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={uploading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:bg-slate-300 disabled:text-slate-500"
            >
              <Upload className="h-4 w-4" />
              <span>
                {uploading
                  ? isEditing
                    ? "Saving Changes..."
                    : "Compressing & Publishing..."
                  : isEditing
                  ? "Update & Resubmit Listing"
                  : "Publish Property Live"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-900 bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              {showPreview ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span>Hide Preview</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span>Preview</span>
                </>
              )}
            </button>
          </div>

          {showPreview && (
            <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-52 w-full bg-slate-200">
                {allPreviewPhotos.length > 0 ? (
                  <img
                    src={allPreviewPhotos[0]}
                    alt={previewTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-500">
                    No photo selected yet
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-lg bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  {previewBadgeLabel}
                </span>
                {verifiedByAgent && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    <span>Verified</span>
                  </span>
                )}
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-900 shadow-sm">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{khataStatus}</span>
                </span>
              </div>

              <div className="p-5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-amber-600">
                  {resolvedCategory || "PLOTS / SITES"}
                </p>

                <h3 className="mt-1.5 text-base font-bold leading-snug text-slate-900">
                  {previewTitle}
                </h3>

                <p className="mt-1.5 text-xl font-extrabold text-slate-900">
                  {resolvedPrice || "Price pending"}
                </p>

                <div className="mt-3.5 space-y-2 rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-700">
                  <p className="flex items-center gap-2">
                    <Maximize2 className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{resolvedSize || "Size pending"}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{previewArea}</span>
                  </p>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-slate-500">
                  {previewDescription}
                </p>
              </div>
            </div>
          )}
        </form>

        <div className="mt-8">
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Active &amp; Past Listings ({properties.length})
          </h3>
          <div className="space-y-3">
            {properties.map((item) => {
              const itemVerified = isAgentVerified(
                item.description,
                item.khata_status
              );
              return (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3.5 shadow-sm sm:flex-nowrap ${
                    editingId === item.id
                      ? "border-amber-400 ring-1 ring-amber-400/40"
                      : "border-slate-200"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {item.listing_type}
                      </span>
                      {itemVerified && (
                        <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          <BadgeCheck className="h-3 w-3" />
                          <span>Verified</span>
                        </span>
                      )}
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
                      type="button"
                      onClick={() => startEditProperty(item)}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(item)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>
                        {item.status === "Available" ? "Mark Sold" : "Re-open"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProperty(item)}
                      aria-label="Delete property"
                      className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
