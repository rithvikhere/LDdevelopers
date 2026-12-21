import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { AboutPageContent } from "@/components/pages/about/AboutPageContent";

export const metadata: Metadata = {
  title: "About Us — Home Builders in Hosur & Bengaluru",
  description:
    "Meet Lakshmi Builders & Developers: our founder's message, craftsmanship story, values, vision, and commitment to quality construction across Hosur and Bengaluru.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageShell>
      <AboutPageContent />
    </PageShell>
  );
}
