import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * BackToExplore — returns visitors to the Explore hub on the homepage (/#explore), shown at the top of the six
 * content pages. A solid ink pill with an orange disc holding the arrow (darker green on hover; the arrow nudges
 * left). Always targets the hub, so visitors who open a route directly are never stranded; browser back still
 * works normally because each page is a real route.
 */
export const BackToExplore: React.FC = () => (
  <Link
    href="/#explore"
    className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-[#212121] py-1.5 pl-1.5 pr-5 text-[15px] font-semibold text-[#F5F7F0] shadow-[0_10px_24px_-14px_rgba(33,33,33,0.7)] transition-colors duration-300 hover:bg-[#0B6B31] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E67514]"
  >
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E67514] text-[#212121] transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none">
      <ArrowLeft className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
    </span>
    Back to Explore
  </Link>
);
