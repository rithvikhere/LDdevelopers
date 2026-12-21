"use client";

import React from "react";
import Link from "next/link";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { siteContent } from "@/config/site-content";
import {
  BuildingTrio,
  DraftingRing,
  GalleryPrints,
  KeystoneArch,
  Rosette,
} from "@/components/landing/explore/ExploreIllustrations";

const MotionLink = motion.create(Link);

// The card lifts and grows slightly; its illustration (which inherits these variants) does its own bounce.
const cardMotion: Variants = {
  rest: { scale: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 26 } },
  hover: { scale: 1.02, y: -4, transition: { type: "spring", stiffness: 320, damping: 20 } },
};

const reveal: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] } },
};

/* Surface textures — each card is a different building material (solid colour underneath as a fallback) */
const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\")";

const surfaces = {
  // sage plaster
  about: {
    backgroundColor: "#D3ECCD",
    backgroundImage: `${grain}, radial-gradient(120% 95% at 0% 0%, #E6F5E1 0%, #D3ECCD 48%, #BEDCB5 100%)`,
    backgroundBlendMode: "soft-light, normal",
  },
  // forest green with blueprint lines
  services: {
    backgroundColor: "#14532D",
    backgroundImage:
      "linear-gradient(rgba(211,236,205,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(211,236,205,0.07) 1px, transparent 1px), radial-gradient(130% 130% at 100% 100%, #1D6E3D 0%, #14532D 55%, #0E3F22 100%)",
    backgroundSize: "26px 26px, 26px 26px, auto",
  },
  // warm terracotta / coral (restores the brand orange pop beside forest green & matches /gallery accents)
  gallery: {
    backgroundColor: "#D96420",
    backgroundImage: `${grain}, radial-gradient(110% 70% at 50% 0%, rgba(255,232,208,0.28) 0%, rgba(255,232,208,0) 62%), linear-gradient(165deg, #EA7D35 0%, #D96420 52%, #BC4E16 100%)`,
    backgroundBlendMode: "soft-light, normal, normal",
  },
  // brushed brass
  achievements: {
    backgroundColor: "#D5A94C",
    backgroundImage:
      "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0 1px, transparent 1px 3px), linear-gradient(115deg, #E8C873 0%, #D5A94C 48%, #B98A31 100%)",
  },
} satisfies Record<string, React.CSSProperties>;

const CardLink: React.FC<{
  href: string;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ href, className, style, children }) => (
  <MotionLink
    href={href}
    initial="rest"
    animate="rest"
    whileHover="hover"
    whileFocus="hover"
    whileTap="hover"
    variants={cardMotion}
    style={style}
    className={`group relative isolate flex h-full w-full overflow-hidden rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-[#E67514] focus-visible:ring-offset-4 focus-visible:ring-offset-[#212121] cursor-pointer ${className}`}
  >
    {children}
  </MotionLink>
);

const Title: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <h3 className={`font-display font-medium tracking-[-0.01em] leading-[0.95] ${className}`}>{children}</h3>
);

const Line: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <p className={`mt-3 text-[15px] leading-snug ${className}`}>{children}</p>
);

/** Round arrow — turns from ↗ to → as its card is hovered. */
const ArrowChip: React.FC<{ className: string; icon?: string }> = ({ className, icon = "w-5 h-5" }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full ${className}`}>
    <motion.span
      className="grid place-items-center"
      variants={{ rest: { rotate: 0 }, hover: { rotate: 45 } }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
    >
      <ArrowUpRight className={icon} strokeWidth={1.75} />
    </motion.span>
  </span>
);

/**
 * ExploreBento — Section 02's destinations as an interlocking bento of four cards, each its own material,
 * size and illustration. Contact is not listed here (it is Section 03, right below).
 *
 *   Services is the centerpiece destination, so it gets the largest card (7×2).
 *
 *   lg (12 cols × 3 rows)                     md (2 cols)            phones (1 col)
 *   [ Services 7×2     ][ About 5×1    ]      [ Services ×2   ]      Services
 *   [ Services         ][ Gallery 5×2  ]      [ About  ][ Gal ]      About
 *   [ Achievements 7×1 ][ Gallery      ]      [ Achiev ][     ]      Gallery · Achievements
 */
export const ExploreBento: React.FC = () => {
  const cards = Object.fromEntries(siteContent.explore.cards.map((c) => [c.id, c]));
  const { services, about, gallery, achievements } = cards;

  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label="Explore the website">
        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          variants={{ show: { transition: { staggerChildren: 0.07 } } }}
          className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 md:auto-rows-[250px] lg:grid-cols-12 lg:auto-rows-[236px] xl:auto-rows-[252px]"
        >
          {/* Services — largest card (7×2): deep forest green, house · villa · tower */}
          <motion.li
            variants={reveal}
            data-reveal
            className="min-h-[360px] md:min-h-0 md:col-span-2 lg:col-span-7 lg:row-span-2 lg:col-start-1 lg:row-start-1"
          >
            <CardLink href={services.href} style={surfaces.services} className="flex-col justify-between p-7 sm:p-9 lg:p-11 text-[#D3ECCD]">
              <div className="relative max-w-[82%] md:max-w-[52%] lg:max-w-[58%]">
                <Title className="text-[3rem] sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]">{services.label}</Title>
                <Line className="text-[#D3ECCD]/85 text-base sm:text-[17px]">{services.line}</Line>
              </div>
              <ArrowChip className="relative w-12 h-12 lg:w-14 lg:h-14 bg-[#D3ECCD] text-[#14532D]" icon="w-5 h-5 lg:w-6 lg:h-6" />
              <BuildingTrio className="absolute right-3 bottom-3 w-[68%] max-w-[440px] md:w-[54%] lg:w-[68%] lg:max-w-[520px] lg:right-6 lg:bottom-5" />
            </CardLink>
          </motion.li>

          {/* About — sage plaster, stone arch */}
          <motion.li
            variants={reveal}
            data-reveal
            className="min-h-[250px] md:min-h-0 md:col-start-1 md:row-start-2 lg:col-span-5 lg:col-start-8 lg:row-start-1"
          >
            <CardLink href={about.href} style={surfaces.about} className="flex-col justify-between p-7 sm:p-8 text-[#212121]">
              <DraftingRing className="absolute -z-10 -right-24 -bottom-44 w-[360px] lg:w-[400px]" />
              <div className="relative max-w-[56%]">
                <Title className="text-[2.6rem] sm:text-5xl">{about.label}</Title>
                <Line className="text-[#212121]/75">{about.line}</Line>
              </div>
              <ArrowChip className="relative w-12 h-12 bg-[#212121] text-[#D3ECCD]" />
              <KeystoneArch className="absolute right-3 bottom-2 w-[42%] max-w-[205px]" />
            </CardLink>
          </motion.li>

          {/* Gallery — warm terracotta / coral, three prints of the house */}
          <motion.li
            variants={reveal}
            data-reveal
            className="min-h-[450px] md:min-h-0 md:col-start-2 md:row-start-2 md:row-span-2 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:row-span-2"
          >
            <CardLink href={gallery.href} style={surfaces.gallery} className="flex-col justify-end p-7 sm:p-9 text-[#1E1612] ring-1 ring-inset ring-black/[0.06]">
              <GalleryPrints className="absolute inset-x-4 top-5 h-[66%] lg:top-6 lg:h-[68%]" />
              <div className="relative">
                <Title className="text-[2.6rem] sm:text-5xl">{gallery.label}</Title>
                <Line className="text-[#1E1612]/80">{gallery.line}</Line>
                <ArrowChip className="mt-6 w-12 h-12 bg-[#1E1612] text-[#FBE6D4]" />
              </div>
            </CardLink>
          </motion.li>

          {/* Achievements — brushed brass, medal on a ribbon */}
          <motion.li
            variants={reveal}
            data-reveal
            className="min-h-[250px] md:min-h-0 md:col-start-1 md:row-start-3 lg:col-span-7 lg:col-start-1 lg:row-start-3"
          >
            <CardLink href={achievements.href} style={surfaces.achievements} className="flex-col justify-between p-7 sm:p-9 text-[#212121]">
              {/* A sheen that sweeps across the brass on hover */}
              <motion.span
                aria-hidden="true"
                className="absolute -z-10 inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                variants={{
                  rest: { x: "-160%", transition: { duration: 0 } },
                  hover: { x: "420%", transition: { duration: 1.1, ease: [0.4, 0, 0.2, 1] } },
                }}
              />
              <div className="relative max-w-[66%] sm:max-w-[56%] lg:max-w-[46%]">
                <Title className="text-[2.3rem] sm:text-5xl">{achievements.label}</Title>
                <Line className="text-[#212121]/80">{achievements.line}</Line>
              </div>
              <ArrowChip
                className="relative w-12 h-12 bg-[#212121] text-[#E8C873] lg:absolute lg:right-9 lg:top-1/2 lg:-translate-y-1/2 lg:w-14 lg:h-14"
                icon="w-5 h-5"
              />
              <Rosette className="absolute top-0 -right-1 h-[68%] sm:h-[82%] md:h-[72%] lg:h-full lg:right-[18%]" />
            </CardLink>
          </motion.li>
        </motion.ul>
      </nav>
    </MotionConfig>
  );
};
