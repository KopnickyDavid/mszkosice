import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mszkosice.sk";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MSZ Košice | Hlas mladých v Košiciach",
    template: "%s | MSZ Košice",
  },
  description:
    "Oficiálna stránka Mestského stredoškolského zastupiteľstva Košice. Študenti pre Košice, Košice pre študentov.",
  keywords: [
    "MSZ Košice",
    "študentský parlament",
    "Košice",
    "stredoškoláci",
    "participácia",
  ],
  authors: [{ name: "MSZ Košice" }],
  creator: "MSZ Košice",
  icons: {
    icon: "/icon.ico", // Ensure you have this in /public
  },
  openGraph: {
    type: "website",
    locale: "sk_SK",
    url: "https://mszkosice.sk",
    siteName: "MSZ Košice",
    title: "MSZ Košice | Hlas mladých v Košiciach",
    description: "Platforma pre participáciu mladých na dianí v meste Košice.",
    images: [
      {
        url: "/hero.jpg", // Main hero image from your design
        width: 1200,
        height: 630,
        alt: "MSZ Košice Group Photo",
      },
    ],
  },
};
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk">
      <head>
        <link rel="icon" href="/icon.ico" type="image/x-icon" sizes="16x16" />
      </head>
      <body
        className={`${montserrat.variable} ${inter.variable} bg-kosice-navy text-white antialiased`}
      >
        <a href="#main-content" className="skip-link">
          Preskočiť na obsah
        </a>
        <div id="main-content">{children}</div>
      </body>
      <GoogleAnalytics gaId="G-PQWFKXSWQ4" />
    </html>
  );
}
