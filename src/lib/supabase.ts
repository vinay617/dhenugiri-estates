import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Property = {
  id: string;
  created_at: string;
  title: string;
  category: string;
  listing_type: string;
  price: string;
  dimensions: string;
  taluk: string;
  location: string;
  khata_status: string;
  description: string;
  image_urls: string[];
  status: "Available" | "Sold";
};
