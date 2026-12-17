import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.dhenugiriestates.com"
  ),
  title: {
    default: "Dhenugiri Estates | Chikkaballapur Verified Real Estate",
    template: "%s | Dhenugiri Estates",
  },
  description:
    "Buy, sell, and rent verified plots, farmland, houses, and commercial spaces in Chikkaballapur.",
  openGraph: {
    siteName: "Dhenugiri Estates",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
