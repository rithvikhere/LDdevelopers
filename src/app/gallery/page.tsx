import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { GalleryPageContent, GALLERY_HEADER_BG } from "@/components/pages/gallery/GalleryPageContent";

export const metadata: Metadata = {
  title: "Project Gallery — Homes & Villas in Hosur & Bengaluru",
  description:
    "Explore houses, duplexes, luxury villas, and commercial spaces shaped by Lakshmi Builders & Developers across Hosur and Bengaluru.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <PageShell background={GALLERY_HEADER_BG}>
      <GalleryPageContent />
    </PageShell>
  );
}
