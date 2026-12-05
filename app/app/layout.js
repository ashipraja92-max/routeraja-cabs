import { Plus_Jakarta_Sans, Noto_Sans_Tamil } from "next/font/google";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
});

export const metadata = {
  title: "Route Raja Cabs | One-Way, Round Trip & Airport Taxi in Tamil Nadu",
  description:
    "Book Route Raja Cabs across Tamil Nadu for One-Way Drop Taxi, Round Trip Outstation, Chennai Local Packages & Airport Transfers. Transparent tariff & instant WhatsApp booking.",
  keywords: [
    "Route Raja Cabs",
    "Chennai One Way Cab",
    "Outstation Taxi Tamil Nadu",
    "Chennai Airport Taxi",
    "Round Trip Cab Chennai",
    "ரூட் ராஜா கேப்ஸ்",
  ],
  alternates: {
    canonical: "https://routerajacabs.in",
  },
  openGraph: {
    title: "Route Raja Cabs — Safe, Reliable & Transparent Cab Service",
    description:
      "எங்கும் செல்லும் உங்கள் பயணத்துக்கு... எங்களின் நம்பிக்கை! Instant WhatsApp booking for One-Way, Round Trip, Local & Airport rides.",
    url: "https://routerajacabs.in",
    siteName: "Route Raja Cabs",
    locale: "en_IN",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TaxiService",
  name: "Route Raja Cabs",
  url: "https://routerajacabs.in",
  telephone: "+919342297626",
  areaServed: "Tamil Nadu, India",
  openingHours: "Mo-Su 00:00-23:59",
  priceRange: "₹₹",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${notoTamil.variable}`}>
      <body className="bg-[#f8fafc] text-[#0f172a] antialiased selection:bg-[#facc15] selection:text-[#0f172a]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
