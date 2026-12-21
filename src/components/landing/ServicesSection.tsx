"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Handshake,
  Home,
  Layers,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import { heroSans, heroScript, heroSerif } from "@/components/landing/hero-fonts";
import { useHydratedReducedMotion } from "@/hooks/useHydrated";

const ease = [0.16, 1, 0.3, 1] as const;
const still = { duration: 0 };

interface ServiceTile {
  id: string;
  title: string;
  line: string;
  icon: LucideIcon;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  sizes: string;
  gridClass: string;
  fallbackBg: string;
  scrimClass: string;
  iconClass: string;
  arrowClass: string;
  titleClass: string;
}

/**
 * Uneven 12-col × 4-row checkered mosaic (desktop):
 *   Col 1–5 (5 cols)                  Col 6–12 (7 cols)
 *   [ Independent Houses  (5×2)   ]   [ Duplexes             (7×1) ]
 *   [                             ]   [ Luxury Villas        (7×2) ]
 *   [ Commercial Buildings (5×2)  ]   [                            ]
 *   [                             ]   [ Land (4×1) ][ Buy/Sell(3×1)]
 */
const SERVICE_TILES: ServiceTile[] = [
  {
    id: "independent-houses",
    title: "Independent Houses",
    line: "Custom homes built to last.",
    icon: Home,
    image: "/assets/images/services/independent-houses.jpg",
    imageAlt: "Modern independent single-family house with warm limestone facade and garden greenery",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw",
    gridClass: "min-h-[320px] md:col-span-1 md:min-h-[340px] lg:col-span-5 lg:row-span-2 lg:col-start-1 lg:row-start-1 lg:min-h-0",
    fallbackBg: "#14532D",
    scrimClass: "bg-gradient-to-t from-[#0D1A12]/88 via-[#0D1A12]/28 to-[#0D1A12]/10",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[2.15rem] sm:text-[2.5rem] lg:text-[2.7rem]",
  },
  {
    id: "duplexes",
    title: "Duplexes",
    line: "Open volumes, private levels.",
    icon: Layers,
    image: "/assets/images/services/duplexes.jpg",
    imageAlt: "Contemporary two-storey duplex residence with double-height glazing and timber screen",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 58vw, (min-width: 768px) 50vw, 100vw",
    gridClass: "min-h-[240px] md:col-span-1 md:min-h-[340px] lg:col-span-7 lg:row-span-1 lg:col-start-6 lg:row-start-1 lg:min-h-0",
    fallbackBg: "#212121",
    scrimClass: "bg-gradient-to-r from-[#141714]/82 via-[#141714]/42 to-transparent",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[2rem] sm:text-[2.4rem] lg:text-[2.6rem]",
  },
  {
    id: "villas",
    title: "Luxury Villas",
    line: "Expansive estates, refined craft.",
    icon: Compass,
    image: "/assets/images/services/luxury-villas.jpg",
    imageAlt: "Twilight view of a modern luxury villa with cantilevered roof and infinity pool",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 58vw, 100vw",
    gridClass: "min-h-[320px] md:col-span-2 md:min-h-[320px] lg:col-span-7 lg:row-span-2 lg:col-start-6 lg:row-start-2 lg:min-h-0",
    fallbackBg: "#181C18",
    scrimClass: "bg-gradient-to-t from-[#0B0E0C]/85 via-[#0B0E0C]/22 to-[#0B0E0C]/10",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[2.2rem] sm:text-[2.8rem] lg:text-[3.2rem]",
  },
  {
    id: "commercial",
    title: "Commercial Buildings",
    line: "Spaces built for enterprise.",
    icon: Building2,
    image: "/assets/images/services/commercial-buildings.jpg",
    imageAlt: "Contemporary mid-rise commercial office facade with bronze glass and concrete fins",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 42vw, (min-width: 768px) 50vw, 100vw",
    gridClass: "min-h-[320px] md:col-span-1 md:min-h-[320px] lg:col-span-5 lg:row-span-2 lg:col-start-1 lg:row-start-3 lg:min-h-0",
    fallbackBg: "#2B2219",
    scrimClass: "bg-gradient-to-t from-[#1A130D]/90 via-[#1A130D]/30 to-[#1A130D]/12",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[2.1rem] sm:text-[2.45rem] lg:text-[2.55rem]",
  },
  {
    id: "land-investing",
    title: "Land Investing",
    line: "Vetted plots, lasting value.",
    icon: MapPin,
    image: "/assets/images/services/land-investing.jpg",
    imageAlt: "Aerial view of green residential development plots lined by straight roads and mature trees",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
    gridClass: "min-h-[240px] md:col-span-1 md:min-h-[240px] lg:col-span-4 lg:row-span-1 lg:col-start-6 lg:row-start-4 lg:min-h-0",
    fallbackBg: "#1E3320",
    scrimClass: "bg-gradient-to-t from-[#101E12]/90 via-[#101E12]/38 to-[#101E12]/10",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[1.8rem] sm:text-[2rem] lg:text-[1.85rem] xl:text-[2.05rem]",
  },
  {
    id: "property-advisory",
    title: "Buying & Selling",
    line: "Clear deals, trusted advice.",
    icon: Handshake,
    image: "/assets/images/services/buying-selling.jpg",
    imageAlt: "Minimalist house keys beside rolled architectural floorplan blueprints on a walnut desk",
    imagePosition: "object-center",
    sizes: "(min-width: 1024px) 25vw, 100vw",
    gridClass: "min-h-[240px] md:col-span-2 md:min-h-[220px] lg:col-span-3 lg:row-span-1 lg:col-start-10 lg:row-start-4 lg:min-h-0",
    fallbackBg: "#134744",
    scrimClass: "bg-gradient-to-t from-[#0D1E1D]/90 via-[#0D1E1D]/40 to-[#0D1E1D]/12",
    iconClass: "bg-[#E5E7EB]/85 text-[#212121] ring-1 ring-white/40 backdrop-blur-md",
    arrowClass: "bg-[#E5E7EB] text-[#212121]",
    titleClass: "text-[1.8rem] sm:text-[2rem] lg:text-[1.7rem] xl:text-[1.95rem]",
  },
];

const riseLine: Variants = {
  hidden: { y: "110%", opacity: 0 },
  shown: (delay: number) => ({
    y: "0%",
    opacity: 1,
    transition: { duration: 0.85, delay, ease },
  }),
  still: { y: "0%", opacity: 1, transition: still },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease },
  }),
  still: { opacity: 1, y: 0, transition: still },
};

const tileReveal: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, delay: 0.08 + i * 0.06, ease },
  }),
  still: { opacity: 1, y: 0, scale: 1, transition: still },
};

/**
 * ServicesSection — uneven checkered architectural bento of our six capabilities.
 * Each block pairs bespoke local photography with a clean readability scrim, icon, title, and one short line.
 */
export const ServicesSection: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const reduce = useHydratedReducedMotion();
  const play = (amount = 0.2) =>
    reduce
      ? { initial: "hidden", animate: "still" }
      : { initial: "hidden", whileInView: "shown", viewport: { once: true, amount } };

  const Heading = compact ? "h1" : "h2";

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={`${compact ? "pt-8 pb-20 sm:pt-10 sm:pb-24" : "py-24 sm:py-32"} relative overflow-x-clip text-[#212121]`}
    >
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-12">
        {/* Compact Editorial Header */}
        <motion.div
          {...play(0.35)}
          className="mb-10 flex flex-col gap-5 sm:mb-12 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <motion.p
              data-reveal
              custom={0}
              variants={fadeUp}
              className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#2A3F2F]"
            >
              <span aria-hidden="true" className="h-px w-8 bg-[#E67514]" />
              Services
            </motion.p>

            <Heading
              id="services-heading"
              className="mt-4 flex flex-wrap items-baseline gap-x-3 text-[#143322] sm:gap-x-4"
            >
              <span className="overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.08em] -mb-[0.08em]">
                <motion.span
                  data-reveal
                  custom={0.08}
                  variants={riseLine}
                  className={`${heroSerif.className} inline-block font-black leading-[0.98] tracking-[-0.025em] text-[clamp(2.8rem,9vw,5.4rem)]`}
                >
                  What We
                </motion.span>
              </span>
              {/* Extra mask padding keeps the Great Vibes "B" flourish unclipped */}
              <span className="overflow-hidden pt-[0.34em] -mt-[0.34em] pb-[0.22em] -mb-[0.22em] pl-[0.16em] -ml-[0.16em] pr-[0.18em] -mr-[0.18em]">
                <motion.span
                  data-reveal
                  custom={0.2}
                  variants={riseLine}
                  className={`${heroScript.className} inline-block leading-[1.08] text-[#E67514] text-[clamp(3.6rem,11.5vw,6.8rem)]`}
                >
                  Build.
                </motion.span>
              </span>
            </Heading>
          </div>

          <motion.div
            data-reveal
            custom={0.28}
            variants={fadeUp}
            className="flex flex-col gap-1.5 lg:items-end lg:pb-3 lg:text-right"
          >
            <p className={`${heroSans.className} max-w-[21rem] text-[15px] font-medium leading-relaxed text-[#2A3F2F] sm:text-base`}>
              From first sketch to final handover.
            </p>
            <p className={`${heroSans.className} text-sm font-semibold text-[#143322] sm:text-[15px]`}>
              Plots ready starting from <span className="text-[#C95E09]">1,200 sq.ft.</span>
            </p>
          </motion.div>
        </motion.div>

        {/* Uneven Checkered Mosaic */}
        <motion.div
          {...play(0.1)}
          className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:auto-rows-[205px] lg:grid-cols-12 xl:auto-rows-[220px]"
        >
          {SERVICE_TILES.map((tile, i) => {
            const Icon = tile.icon;

            return (
              <motion.div
                key={tile.id}
                data-reveal
                custom={i}
                variants={tileReveal}
                className={tile.gridClass}
              >
                <Link
                  href="/#enquiry"
                  style={{ backgroundColor: tile.fallbackBg }}
                  className="group relative isolate flex h-full w-full flex-col justify-between overflow-hidden rounded-[28px] p-6 text-[#F5F7F0] shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)] ring-1 ring-inset ring-white/10 transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E67514] sm:rounded-[32px] sm:p-8"
                >
                  {/* Full-bleed bespoke architectural photography */}
                  <Image
                    src={tile.image}
                    alt={tile.imageAlt}
                    fill
                    quality={92}
                    sizes={tile.sizes}
                    className={`object-cover ${tile.imagePosition ?? "object-center"} transition-transform duration-700 ease-out group-hover:scale-105`}
                  />

                  {/* Clean directional scrim keeps photos vibrant while keeping text crisp */}
                  <div aria-hidden="true" className={`absolute inset-0 ${tile.scrimClass}`} />

                  {/* Top Row: Icon + Arrow */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tile.iconClass}`}>
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>

                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-md transition-transform duration-300 group-hover:rotate-45 ${tile.arrowClass}`}
                    >
                      <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2} />
                    </span>
                  </div>

                  {/* Bottom Text: Title + One Crisp Line */}
                  <div className="relative z-10 mt-8">
                    <h2 className={`${heroSerif.className} font-bold leading-[0.98] tracking-[-0.015em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] ${tile.titleClass}`}>
                      {tile.title}
                    </h2>
                    <p className={`${heroSans.className} mt-2.5 text-[15px] font-medium leading-snug text-[#F5F7F0]/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]`}>
                      {tile.line}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Sleek Single-Row CTA Strip */}
        <motion.div
          {...play(0.3)}
          data-reveal
          custom={0.1}
          variants={fadeUp}
          className="mt-8 flex flex-col gap-5 rounded-[28px] bg-[#181C18] px-7 py-6 text-[#F5F7F0] shadow-[0_24px_60px_-34px_rgba(0,0,0,0.65)] sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:rounded-[32px] sm:px-10 sm:py-7"
        >
          <p className={`${heroSerif.className} text-2xl font-semibold tracking-[-0.01em] sm:text-3xl`}>
            Have a plot in mind?
          </p>

          <Link
            href="/#enquiry"
            className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#06923E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:bg-[#E67514] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E67514]"
          >
            <span>Request a Proposal</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
