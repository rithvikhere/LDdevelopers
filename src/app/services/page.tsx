import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { ServicesSection } from "@/components/landing/ServicesSection";

export const metadata: Metadata = {
  title: "Construction Services in Hosur & Bengaluru",
  description:
    "Independent houses, duplexes, luxury villas, commercial buildings, land investing, and ready plots starting from 1,200 sq.ft across Hosur and Bengaluru.",
  alternates: { canonical: "/services" },
};

/** Soft eucalyptus-sage gradient applied across the entire page so there is no seam below the header bar. */
const SERVICES_BG =
  "radial-gradient(ellipse 75% 55% at 12% 10%, #EEF6EA 0%, transparent 68%), radial-gradient(ellipse 65% 60% at 90% 88%, rgba(169, 206, 175, 0.55) 0%, transparent 72%), linear-gradient(160deg, #E2EFE0 0%, #CEE2CC 52%, #BAD5BA 100%)";

export default function ServicesPage() {
  return (
    <PageShell background={SERVICES_BG}>
      <ServicesSection compact />
    </PageShell>
  );
}
