import React from "react";
import Image from "next/image";
import { GalleryGrid } from "@/components/pages/gallery/GalleryGrid";
import { heroScript } from "@/components/landing/hero-fonts";
import { siteAssets } from "@/config/site-assets";
import { siteContent } from "@/config/site-content";
import { placeholderTiles, type GalleryTile } from "@/components/pages/gallery/placeholderTiles";

const copy = siteContent.galleryPage;

/** The Gallery's own fresh palette ("seafoam & coral"), set apart from the sage pages. */
export const GALLERY_HEADER_BG = "#DCEFE9"; // pale seafoam (also the page shell behind the top bar)
const BODY_BG = "#F3FAF7"; // cool near-white

/** Real photos when the client has supplied them, otherwise the material-board placeholder tiles. */
const photos: GalleryTile[] = siteAssets.gallery.map((p) => ({
  id: p.id,
  img: p.src,
  width: p.width,
  height: p.height,
  title: p.title,
  description: p.description ?? "",
  alt: p.title,
}));
const usingPlaceholders = photos.length === 0;

/** Rest / hover placement of the three header prints (left, right, then the centre one on top). */
const PRINT_POSITIONS = [
  "z-10 -translate-x-[95%] -translate-y-[46%] -rotate-[9deg] group-hover:-translate-x-[108%] group-hover:-rotate-[12deg]",
  "z-10 translate-x-[-5%] -translate-y-[54%] rotate-[9deg] group-hover:translate-x-[8%] group-hover:rotate-[12deg]",
  "z-20 -translate-x-1/2 -translate-y-1/2 rotate-[-1deg] group-hover:-translate-y-[56%]",
];
const items = usingPlaceholders ? placeholderTiles(copy.placeholderCaption) : photos;

/**
 * Gallery page (/gallery): a sage header with a cursive headline and a fanned stack of three framed prints,
 * then the React Bits masonry on the paper body — tiles animate in from below, zoom on hover, show captions on hover, open in a lightbox (arrow
 * keys / Esc) and can be dragged to reorder.
 */
export const GalleryPageContent: React.FC = () => (
  <>
    <section aria-labelledby="gallery-title" className="mx-auto max-w-[1440px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-12 lg:pb-16">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1F4A45]">
            <span aria-hidden="true" className="h-px w-8 bg-[#E0533A]" />
            {copy.eyebrow}
          </p>
          <h1
            id="gallery-title"
            className={`${heroScript.className} mt-4 leading-[1.02] text-[#0F3D3A] [word-spacing:0.14em] text-[clamp(3.5rem,15vw,5.5rem)] lg:text-[clamp(5rem,7.4vw,7.6rem)]`}
          >
            {copy.titleLead}{" "}
            <span className="bg-[linear-gradient(100deg,#E0533A_0%,#CB4731_55%,#B83E2B_100%)] bg-clip-text pr-[0.08em] text-transparent">
              {copy.titleAccent}
            </span>
          </h1>
          <p className="mt-5 max-w-[32rem] text-[17px] leading-[1.65] text-[#2D4A46]">{copy.lead}</p>
        </div>

        {/* A fanned stack of three framed prints previewing the gallery (spreads a little on hover) */}
        <div aria-hidden="true" className="group relative mx-auto h-[190px] w-[280px] sm:h-[280px] sm:w-[400px] lg:col-span-5 lg:mx-0 lg:h-[340px] lg:w-full lg:max-w-[460px] lg:justify-self-end">
          {items.slice(0, 3).map((tile, i) => (
            <figure
              key={tile.id}
              className={`absolute left-1/2 top-1/2 w-[108px] rounded-[10px] bg-white p-1.5 pb-5 sm:p-2 sm:pb-6 shadow-[0_18px_34px_-18px_rgba(15,61,58,0.5)] transition-transform duration-500 ease-out motion-reduce:transition-none sm:w-[164px] lg:w-[196px] ${PRINT_POSITIONS[i]}`}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[6px]">
                <Image src={tile.img} alt="" fill unoptimized sizes="200px" className="object-cover" />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>

    <section aria-label="Project gallery" style={{ backgroundColor: BODY_BG }}>
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-10 sm:px-6 lg:px-12 lg:pb-28 lg:pt-14">
        {usingPlaceholders && (
          <p className="mb-8 inline-flex items-start gap-2.5 rounded-2xl bg-[#CBE8DF] px-4 py-2 text-sm leading-relaxed text-[#1F4A45] sm:rounded-full">
            <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-[#E0533A]" />
            {copy.pendingNote}
          </p>
        )}
        <GalleryGrid items={items} />
      </div>
    </section>
  </>
);
