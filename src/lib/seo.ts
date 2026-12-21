import { siteAssets } from "@/config/site-assets";

export const SITE_URL = "https://lddevelopers.in";
export const BRAND_NAME = "Lakshmi Builders & Developers";
export const SHORT_NAME = "LD Developers";

export const SERVICE_AREAS = [
  "Hosur",
  "Bengaluru",
  "Krishnagiri",
  "Electronic City",
  "Tamil Nadu",
  "Karnataka",
];

export const DEFAULT_DESCRIPTION =
  "Lakshmi Builders & Developers (LD Developers) delivers turnkey house construction, duplexes, luxury villas, commercial buildings, and ready plots from 1,200 sq.ft across Hosur and Bengaluru.";

export const DEFAULT_KEYWORDS = [
  "house construction Hosur",
  "house construction Bengaluru",
  "builders in Hosur",
  "home builders Bengaluru",
  "Lakshmi Builders and Developers",
  "LD Developers",
  "independent house construction",
  "duplex house builders Hosur",
  "luxury villa construction Bengaluru",
  "commercial construction Hosur",
  "1200 sqft plots Hosur",
  "land investment Hosur",
  "turnkey construction Tamil Nadu",
  "property developers Hosur Bengaluru",
];

/**
 * LocalBusiness / HomeAndConstructionBusiness JSON-LD structured data.
 * Automatically stays in sync with `siteAssets.contact` when real phone, email, and address are filled in.
 */
export function buildLocalBusinessJsonLd() {
  const { contact } = siteAssets;

  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: BRAND_NAME,
    alternateName: SHORT_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    telephone: contact.phonePlaceholder,
    email: contact.emailPlaceholder,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Hosur",
      addressLocality: "Hosur",
      addressRegion: "Tamil Nadu",
      postalCode: "635109",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: contact.location.lat,
      longitude: contact.location.lng,
    },
    areaServed: SERVICE_AREAS.map((name) => ({
      "@type": "Place",
      name,
    })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "19:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday", "Sunday"],
        opens: "10:00",
        closes: "17:00",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Construction & Property Development Services",
      itemListElement: [
        "Independent House Construction",
        "Duplexes & Multi-Level Homes",
        "Luxury Villas & Private Estates",
        "Commercial Buildings",
        "Land Investing & Ready Plots from 1,200 sq.ft",
        "Property Buying & Selling Advisory",
      ].map((serviceName) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: serviceName,
          areaServed: ["Hosur", "Bengaluru"],
        },
      })),
    },
  };
}
