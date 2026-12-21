"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { siteContent } from "@/config/site-content";
import { ExploreBento } from "@/components/landing/explore/ExploreBento";
import { heroSerif } from "@/components/landing/hero-fonts";
import { useHydratedReducedMotion } from "@/hooks/useHydrated";

/**
 * Scroll-driven heading: the first word ("Explore") starts beside the fixed "Scroll to" cue inside
 * the dark tab, then travels and grows with scroll until it lands in its place in the heading (while
 * "Scroll to" stays in place and smoothly fades out); the rest ("Our World") is then typed out letter
 * by letter in a heavy serif, in azure. Scrolling back up reverses both. Reduced motion shows the final state.
 */
const ScrollExploreHeading: React.FC<{
  title: string;
  anchorRef: React.RefObject<HTMLSpanElement | null>;
  travelProgress: MotionValue<number>;
}> = ({ title, anchorRef, travelProgress }) => {
  // false while hydrating (matches the server HTML); reduced motion takes over right after
  const shouldReduceMotion = useHydratedReducedMotion();
  const [first, ...restWords] = title.split(" ");
  const rest = restWords.join(" ");

  const slotRef = useRef<HTMLSpanElement>(null);

  // Offset (px) and starting scale that place the word inside the tab. Both elements live in the
  // same section, so the offset does not change while scrolling — only on resize / font load.
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const s0 = useMotionValue(1);
  // Page-scroll range over which the word travels (start: heading reaches the viewport bottom,
  // or the top of the page if it is already on screen; end: heading settled at ~38% of the viewport).
  const startY = useMotionValue(0);
  const endY = useMotionValue(1);

  const measure = useCallback(() => {
    const anchor = anchorRef.current;
    const slot = slotRef.current;
    if (!anchor || !slot) return;
    const a = anchor.getBoundingClientRect();
    const w = slot.getBoundingClientRect();
    const anchorFont = parseFloat(getComputedStyle(anchor).fontSize) || 1;
    const slotFont = parseFloat(getComputedStyle(slot).fontSize) || 1;
    const startScale = Math.min(1, anchorFont / slotFont);
    // Align the scaled word directly with the invisible "Explore" slot right after "Scroll to ".
    dx.set(a.left - w.left);
    dy.set(a.top + a.height / 2 - (w.top + (w.height * startScale) / 2));
    s0.set(startScale);
    const slotTop = w.top + window.scrollY;
    const start = Math.max(0, slotTop - window.innerHeight);
    startY.set(start);
    endY.set(Math.max(start + 1, slotTop - window.innerHeight * 0.38));
  }, [anchorRef, dx, dy, s0, startY, endY]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (slotRef.current) ro.observe(slotRef.current);
    if (anchorRef.current) ro.observe(anchorRef.current);
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, anchorRef]);

  const { scrollY } = useScroll();
  const rawProgress = useTransform([scrollY, startY, endY], ([y, a, b]: number[]) =>
    Math.min(1, Math.max(0, (y - a) / (b - a)))
  );
  const progress = useSpring(rawProgress, { stiffness: 170, damping: 32, mass: 0.35 });

  const x = useTransform([progress, dx], ([p, d]: number[]) => d * (1 - p));
  const y = useTransform([progress, dy], ([p, d]: number[]) => d * (1 - p));
  const scale = useTransform([progress, s0], ([p, s]: number[]) => s + (1 - s) * p);

  // Typewriter for the remaining words, started once the first word has landed.
  const [landed, setLanded] = useState(false);
  useMotionValueEvent(progress, "change", (p) => {
    travelProgress.set(p);
    if (p >= 0.97) setLanded(true);
    else if (p < 0.85) setLanded(false);
  });

  useEffect(() => {
    travelProgress.set(progress.get());
  }, [progress, travelProgress]);

  const typed = useMotionValue(0);
  const [count, setCount] = useState(0);
  useMotionValueEvent(typed, "change", (v) => setCount(Math.round(v)));

  useEffect(() => {
    if (shouldReduceMotion) return;
    const controls = animate(typed, landed ? rest.length : 0, {
      duration: landed ? rest.length * 0.085 : 0.25,
      ease: "linear",
    });
    return () => controls.stop();
  }, [landed, rest.length, shouldReduceMotion, typed]);

  const shown = shouldReduceMotion ? rest.length : count;
  const typing = !shouldReduceMotion && landed && shown < rest.length;

  return (
    <h2
      id="explore-heading"
      className="font-display text-5xl sm:text-6xl lg:text-7xl font-light tracking-tight leading-[1.04] text-[#D3ECCD]"
    >
      {/* Full heading for assistive technology; the animated parts are hidden from it */}
      <span className="sr-only">{title}</span>
      <span aria-hidden="true">
        <span ref={slotRef} className="relative inline-block">
          <motion.span
            className="inline-block italic origin-top-left will-change-transform"
            style={shouldReduceMotion ? undefined : { x, y, scale }}
          >
            {first}
          </motion.span>
        </span>{" "}
        {/* "Our World": heavy didone (the hero's serif) in a soft azure — the complement of the page's orange */}
        <span className={`${heroSerif.className} font-extrabold tracking-[-0.015em] text-[#7DB6EC]`}>
          {rest.slice(0, shown)}
          <span
            className={`inline-block w-[3px] -mr-[3px] h-[0.8em] translate-y-[0.08em] bg-[#7DB6EC] align-baseline ${
              typing ? "animate-[caret-blink_0.9s_steps(1)_infinite]" : "opacity-0"
            }`}
          />
          <span className="invisible" data-reveal>
            {rest.slice(shown)}
          </span>
        </span>
      </span>
    </h2>
  );
};

/**
 * ExploreHubSection — Homepage Section 02 (dark, inverted)
 *
 * Sits above the hero: it overlaps the hero's lower edge on load and, on large screens,
 * slides up over the sticky hero while scrolling.
 *
 * The primary navigation system of the public website: the scroll-driven "Explore Our World" heading,
 * then a bento of five destination cards (About, Services, Construction Options, Gallery, Achievements).
 * Contact is not repeated here — it is Section 03, directly below.
 */
export const ExploreHubSection: React.FC = () => {
  const { title } = siteContent.explore;
  const [first] = title.split(" ");
  const tabAnchorRef = useRef<HTMLSpanElement>(null);
  // Shared with ScrollExploreHeading so "Scroll to" smoothly fades out as "Explore" leaves the tab
  const travelProgress = useMotionValue(0);
  const scrollToOpacity = useTransform(travelProgress, [0, 0.65], [1, 0]);

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="relative z-10 -mt-28 sm:-mt-32 lg:-mt-44 text-[#D3ECCD]"
    >
      {/* Raised tab on the top-left edge — the dark panel's silhouette, as in the reference */}
      {/* The tab overlaps the panel by 2px so no hairline seam shows between the two dark shapes. */}
      <div aria-hidden="true" className="relative h-10 sm:h-14 lg:h-16">
        <div className="absolute top-0 -bottom-[2px] left-0 w-[68%] sm:w-[52%] lg:w-[40%] bg-[#212121] rounded-tl-[28px] sm:rounded-tl-[40px] [clip-path:polygon(0_0,86%_0,100%_100%,0_100%)]" />
        {/* "Scroll to" stays anchored inside the tab and fades out as "Explore" travels down into the heading */}
        {/* Centred in the trapezoid (86% top → 100% bottom), so its visual centre is ~46.5% across */}
        <div className="absolute inset-y-0 left-0 w-[68%] sm:w-[52%] lg:w-[40%] pointer-events-none">
          <div className="h-full w-[93%] flex items-center justify-center px-3 sm:px-5">
            <span className="inline-flex items-baseline whitespace-nowrap font-display italic font-light tracking-tight leading-[1.04] text-[1.1rem] sm:text-[1.45rem] lg:text-[1.85rem] text-[#D3ECCD] motion-reduce:hidden">
              <motion.span className="mr-[0.26em] will-change-[opacity]" style={{ opacity: scrollToOpacity }}>
                Scroll to
              </motion.span>
              <span ref={tabAnchorRef} className="invisible select-none">
                {first}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="relative bg-[#212121] rounded-tr-[28px] sm:rounded-tr-[40px] pt-12 sm:pt-16 lg:pt-20 pb-24 sm:pb-32 lg:pb-40">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="mb-10 sm:mb-14 lg:mb-16">
          <ScrollExploreHeading title={title} anchorRef={tabAnchorRef} travelProgress={travelProgress} />
        </div>

        <ExploreBento />
      </div>
      </div>
    </section>
  );
};
