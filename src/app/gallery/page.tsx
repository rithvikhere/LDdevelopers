import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { GalleryPageContent, GALLERY_HEADER_BG } from "@/components/pages/gallery/GalleryPageContent";

export const metadata: Metadata = {
  title: "Gallery — Lakshmi Builders & Developers",
  description: "Homes, villas and commercial spaces built by Lakshmi Builders & Developers.",
};

export default function GalleryPage() {
  return (
    <PageShell background={GALLERY_HEADER_BG}>
      <GalleryPageContent />
    </PageShell>
  );
}
