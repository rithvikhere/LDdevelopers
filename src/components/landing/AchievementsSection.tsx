"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  useInView,
  type Variants,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { siteAssets } from "@/config/site-assets";
import { heroCondensed, heroSans, heroScript, heroSerif } from "@/components/landing/hero-fonts";
import { useHydratedReducedMotion } from "@/hooks/useHydrated";

const ease = [0.16, 1, 0.3, 1] as const;
const still = { duration: 0 };

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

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
  hidden: { opacity: 0, y: 18 },
  shown: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease },
  }),
  still: { opacity: 1, y: 0, transition: still },
};

const sheetVariants: Variants = {
  hidden: { opacity: 0, y: 32, scale: 0.98 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.9, delay: 0.12, ease },
  },
  still: { opacity: 1, y: 0, scale: 1, transition: still },
};

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay: 0.18 + i * 0.09, ease },
  }),
  still: { opacity: 1, y: 0, transition: still },
};

const ruleVariants: Variants = {
  hidden: { scaleX: 0 },
  shown: (i: number) => ({
    scaleX: 1,
    transition: { duration: 0.8, delay: 0.35 + i * 0.09, ease },
  }),
  still: { scaleX: 1, transition: still },
};

/**
 * Parses a verified metric string (e.g. "120+", "1,500", "2.4M") so it can count up smoothly.
 * Non-numeric placeholders such as "--" return null and render statically with a bar-draw entrance.
 */
function parseMetric(value: string): { prefix: string; num: number; decimals: number; useCommas: boolean; suffix: string } | null {
  const match = value.trim().match(/^([^0-9.-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, rawNum, suffix] = match;
  const clean = rawNum.replace(/,/g, "");
  const num = Number(clean);
  if (!Number.isFinite(num)) return null;
  const decMatch = clean.split(".")[1];
  return {
    prefix,
    num,
    decimals: decMatch ? decMatch.length : 0,
    useCommas: rawNum.includes(","),
    suffix,
  };
}

const MetricFigure: React.FC<{ value: string; reduce: boolean; index: number }> = ({ value, reduce, index }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const parsed = parseMetric(value);
  const [display, setDisplay] = useState<string>(parsed ? `${parsed.prefix}0${parsed.suffix}` : value);

  useEffect(() => {
    if (!parsed || reduce || !inView) return;

    const controls = animate(0, parsed.num, {
      duration: 1.45,
      delay: 0.25 + index * 0.1,
      ease,
      onUpdate: (latest) => {
        const fixed = parsed.decimals > 0 ? latest.toFixed(parsed.decimals) : String(Math.round(latest));
        const formatted = parsed.useCommas
          ? Number(fixed).toLocaleString("en-IN", {
              minimumFractionDigits: parsed.decimals,
              maximumFractionDigits: parsed.decimals,
            })
          : fixed;
        setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`);
      },
    });
    return () => controls.stop();
  }, [inView, parsed, reduce, index]);

  // Placeholder ("--"): render two crisp architectural bars so even unverified slots feel deliberate & bold
  if (!parsed) {
    return (
      <span ref={ref} className="inline-flex items-center gap-[0.12em] leading-none" aria-label="Pending verification">
        {[0, 1].map((bar) => (
          <motion.span
            key={bar}
            data-reveal
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.35 }}
            animate={reduce ? { scaleX: 1, opacity: 0.9 } : inView ? { scaleX: 1, opacity: 0.9 } : { scaleX: 0, opacity: 0.35 }}
            transition={
              reduce
                ? still
                : { duration: 0.65, delay: 0.32 + index * 0.08 + bar * 0.1, ease }
            }
            className="inline-block h-[0.11em] w-[0.46em] origin-left rounded-full bg-[#F5F7F0] transition-colors duration-300 group-hover:bg-[#E67514]"
          />
        ))}
      </span>
    );
  }

  return (
    <span ref={ref} className="tabular-nums leading-none">
      {reduce ? value : display}
    </span>
  );
};

/** Small architectural corner tick that sharpens on hover. */
const CornerTick: React.FC<{ className: string }> = ({ className }) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute h-3.5 w-3.5 border-[#D3ECCD]/20 transition-colors duration-300 group-hover:border-[#E67514]/80 ${className}`}
  />
);

/**
 * AchievementsSection — bold, number-first milestone ledger.
 *
 * Flows directly from the site's sage (#CADCAE) & charcoal (#212121) design language with soft curved
 * architectural arc texture, fine film grain, restrained ambient glow, and crisp numeral animations.
 * Keeps copy minimal so attention stays squarely on the headline figures.
 * Strictly preserves "--" placeholders from siteAssets.achievements until verified client figures are added;
 * once numeric values are entered, MetricFigure animates them counting up automatically.
 */
export const AchievementsSection: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const reduce = useHydratedReducedMotion();
  const play = (amount = 0.25) =>
    reduce
      ? { initial: "hidden", animate: "still" }
      : { initial: "hidden", whileInView: "shown", viewport: { once: true, amount } };

  const Heading = compact ? "h1" : "h2";

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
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
              className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#4A4435]"
            >
              <span aria-hidden="true" className="h-px w-8 bg-[#E67514]" />
              Milestones
            </motion.p>

            <Heading
              id="achievements-heading"
              className="mt-4 flex flex-wrap items-baseline gap-x-3 text-[#212121] sm:gap-x-4"
            >
              <span className="overflow-hidden pt-[0.12em] -mt-[0.12em] pb-[0.08em] -mb-[0.08em]">
                <motion.span
                  data-reveal
                  custom={0.08}
                  variants={riseLine}
                  className={`${heroSerif.className} inline-block font-black leading-[0.98] tracking-[-0.025em] text-[clamp(2.8rem,9vw,5.4rem)]`}
                >
                  Built to
                </motion.span>
              </span>
              {/* Extra mask padding keeps the Great Vibes "L" ascender, descender & loop unclipped */}
              <span className="overflow-hidden pt-[0.34em] -mt-[0.34em] pb-[0.22em] -mb-[0.22em] pl-[0.16em] -ml-[0.16em] pr-[0.18em] -mr-[0.18em]">
                <motion.span
                  data-reveal
                  custom={0.2}
                  variants={riseLine}
                  className={`${heroScript.className} inline-block leading-[1.08] text-[#E67514] text-[clamp(3.6rem,11.5vw,6.8rem)]`}
                >
                  Last.
                </motion.span>
              </span>
            </Heading>
          </div>

          <motion.p
            data-reveal
            custom={0.28}
            variants={fadeUp}
            className={`${heroSans.className} max-w-[19rem] text-[15px] font-medium leading-relaxed text-[#4A4435] sm:text-base lg:pb-3 lg:text-right`}
          >
            The numbers behind our work.
          </motion.p>
        </motion.div>

        {/* Monumental Charcoal Ledger Sheet */}
        <motion.div
          {...play(0.15)}
          data-reveal
          variants={sheetVariants}
          className="relative overflow-hidden rounded-[32px] bg-[#181C18] text-[#F5F7F0] shadow-[0_40px_90px_-38px_rgba(0,0,0,0.65)] ring-1 ring-white/10 sm:rounded-[44px]"
        >
          {/* Subtle sweeping architectural compass arcs (replaces grid/checkered lines) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 640"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
          >
            <circle cx="1020" cy="110" r="240" stroke="#D3ECCD" strokeWidth="1" />
            <circle cx="1020" cy="110" r="390" stroke="#D3ECCD" strokeWidth="0.9" strokeDasharray="6 8" />
            <circle cx="1020" cy="110" r="560" stroke="#D3ECCD" strokeWidth="0.7" />
            <circle cx="160" cy="590" r="280" stroke="#E67514" strokeWidth="0.9" />
            <circle cx="160" cy="590" r="460" stroke="#D3ECCD" strokeWidth="0.7" strokeDasharray="4 10" />
          </svg>

          {/* Slow ambient light washes (orange + emerald) */}
          <motion.div
            aria-hidden="true"
            animate={reduce ? undefined : { x: [0, 24, 0], y: [0, -14, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-[#E67514]/14 blur-[110px]"
          />
          <motion.div
            aria-hidden="true"
            animate={reduce ? undefined : { x: [0, -22, 0], y: [0, 16, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-[#06923E]/16 blur-[120px]"
          />

          {/* Fine film grain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
            style={{ backgroundImage: GRAIN }}
          />

          {/* 2×2 Architectural Number Grid */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2">
            {siteAssets.achievements.map((item, i) => {
              // Crisp hairline dividers forming an editorial crosshair on tablet/desktop
              const borderClasses = [
                i === 0 ? "border-b border-white/10 sm:border-r" : "",
                i === 1 ? "border-b border-white/10" : "",
                i === 2 ? "border-b border-white/10 sm:border-b-0 sm:border-r" : "",
                i === 3 ? "" : "",
              ].join(" ");

              return (
                <motion.div
                  key={item.id}
                  data-reveal
                  custom={i}
                  variants={tileVariants}
                  className={`group relative flex min-h-[200px] flex-col justify-center gap-7 overflow-hidden px-7 py-10 transition-colors duration-300 hover:bg-white/[0.028] sm:min-h-[230px] sm:px-10 sm:py-12 lg:min-h-[255px] lg:gap-8 lg:px-14 lg:py-12 ${borderClasses}`}
                >
                  {/* Hover registration ticks */}
                  <CornerTick className="left-4 top-4 border-l border-t" />
                  <CornerTick className="right-4 top-4 border-r border-t" />
                  <CornerTick className="bottom-4 left-4 border-b border-l" />
                  <CornerTick className="bottom-4 right-4 border-b border-r" />

                  {/* Centerpiece Number */}
                  <div className="relative flex items-baseline">
                    <div
                      className={`${heroCondensed.className} text-[clamp(4.25rem,11vw,8.5rem)] tracking-[0.01em] text-[#F5F7F0] transition-transform duration-300 group-hover:-translate-y-1`}
                    >
                      <MetricFigure value={item.metric} reduce={reduce} index={i} />
                    </div>
                  </div>

                  {/* Concise Label + Drawn Accent Rule */}
                  <div>
                    <motion.span
                      data-reveal
                      custom={i}
                      variants={ruleVariants}
                      aria-hidden="true"
                      className="mb-3.5 block h-[2px] w-12 origin-left bg-[#E67514] transition-all duration-300 group-hover:w-20"
                    />
                    <h3
                      className={`${heroSans.className} text-sm font-semibold uppercase tracking-[0.16em] text-[#D3ECCD] sm:text-[15px]`}
                    >
                      {item.label}
                    </h3>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Slim Bottom Bar: quiet verification note + crisp CTA */}
          <div className="relative z-10 flex flex-col gap-5 border-t border-white/10 bg-black/20 px-7 py-6 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-14">
            <p className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.16em] text-[#D3ECCD]/65">
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E67514]" />
              Verified figures pending audit
            </p>

            <Link
              href="/#enquiry"
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#06923E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:bg-[#E67514] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E67514] sm:w-auto"
            >
              <span>Start an Enquiry</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
