"use client";

import React from "react";
import { ExploreBento } from "@/components/landing/explore/ExploreBento";

/**
 * ExploreHubSection — Homepage Section 02 (dark, inverted)
 *
 * Sits above the hero: it overlaps the hero's lower edge on load and, on large screens,
 * slides up over the sticky hero while scrolling.
 *
 * The raised tab keeps "Scroll to Explore" fixed in place (no travel animation or "Our World" heading),
 * opening straight into the four-card destination bento (Services, About, Gallery, Achievements).
 */
export const ExploreHubSection: React.FC = () => {
  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="relative z-10 -mt-28 sm:-mt-32 lg:-mt-44 text-[#D3ECCD]"
    >
      {/* Raised tab on the top-left edge — overlaps the panel by 2px so no seam shows */}
      <div className="relative h-10 sm:h-14 lg:h-16">
        <div
          aria-hidden="true"
          className="absolute top-0 -bottom-[2px] left-0 w-[68%] sm:w-[52%] lg:w-[40%] bg-[#212121] rounded-tl-[28px] sm:rounded-tl-[40px] [clip-path:polygon(0_0,86%_0,100%_100%,0_100%)]"
        />
        <div className="absolute inset-y-0 left-0 w-[68%] sm:w-[52%] lg:w-[40%] pointer-events-none">
          <div className="h-full w-[93%] flex items-center justify-center px-3 sm:px-5">
            <h2
              id="explore-heading"
              className="whitespace-nowrap font-display italic font-light tracking-tight leading-[1.04] text-[1.1rem] sm:text-[1.45rem] lg:text-[1.85rem] text-[#D3ECCD]"
            >
              Scroll to Explore
            </h2>
          </div>
        </div>
      </div>

      <div className="relative bg-[#212121] rounded-tr-[28px] sm:rounded-tr-[40px] pt-10 sm:pt-12 lg:pt-14 pb-24 sm:pb-32 lg:pb-40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
          <ExploreBento />
        </div>
      </div>
    </section>
  );
};
