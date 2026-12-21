import type { EnquiryStatus } from "@/lib/types/database";

export interface StatusStyle {
  label: string;
  shortLabel: string;
  hex: string;
  bg: string;
  text: string;
  border: string;
  indicator: string;
  activeBtn: string;
  hoverBtn: string;
  rowAccent: string;
}

export const STATUS_ORDER: EnquiryStatus[] = [
  "new",
  "contacted",
  "in_progress",
  "completed",
  "closed",
];

/**
 * Refined dark-mode semantic palette shared across sidebar, table, KPIs, and charts.
 * - New / Uncontacted: Red
 * - Contacted: Amber
 * - Active / In Progress: Blue
 * - Completed: Emerald Green
 * - Closed: Slate
 */
export const STATUS_CONFIG: Record<EnquiryStatus, StatusStyle> = {
  new: {
    label: "New / Uncontacted",
    shortLabel: "New",
    hex: "#EF4444",
    bg: "bg-[#EF4444]/12",
    text: "text-[#FCA5A5]",
    border: "border-[#EF4444]/30",
    indicator: "bg-[#EF4444]",
    activeBtn: "bg-[#EF4444]/18 text-[#FECACA] border-[#EF4444]/50",
    hoverBtn: "hover:bg-[#EF4444]/10 hover:text-[#FCA5A5]",
    rowAccent: "bg-[#EF4444]/[0.04] hover:bg-[#EF4444]/[0.08] shadow-[inset_2px_0_0_#EF4444]",
  },
  contacted: {
    label: "Contacted",
    shortLabel: "Contacted",
    hex: "#F59E0B",
    bg: "bg-[#F59E0B]/12",
    text: "text-[#FCD34D]",
    border: "border-[#F59E0B]/30",
    indicator: "bg-[#F59E0B]",
    activeBtn: "bg-[#F59E0B]/18 text-[#FDE68A] border-[#F59E0B]/50",
    hoverBtn: "hover:bg-[#F59E0B]/10 hover:text-[#FCD34D]",
    rowAccent: "hover:bg-white/[0.025]",
  },
  in_progress: {
    label: "Active / In Progress",
    shortLabel: "Active",
    hex: "#3B82F6",
    bg: "bg-[#3B82F6]/12",
    text: "text-[#93C5FD]",
    border: "border-[#3B82F6]/30",
    indicator: "bg-[#3B82F6]",
    activeBtn: "bg-[#3B82F6]/18 text-[#BFDBFE] border-[#3B82F6]/50",
    hoverBtn: "hover:bg-[#3B82F6]/10 hover:text-[#93C5FD]",
    rowAccent: "hover:bg-white/[0.025]",
  },
  completed: {
    label: "Completed",
    shortLabel: "Completed",
    hex: "#22C55E",
    bg: "bg-[#22C55E]/12",
    text: "text-[#86EFAC]",
    border: "border-[#22C55E]/30",
    indicator: "bg-[#22C55E]",
    activeBtn: "bg-[#22C55E]/18 text-[#BBF7D0] border-[#22C55E]/50",
    hoverBtn: "hover:bg-[#22C55E]/10 hover:text-[#86EFAC]",
    rowAccent: "hover:bg-white/[0.025]",
  },
  closed: {
    label: "Closed",
    shortLabel: "Closed",
    hex: "#71717A",
    bg: "bg-white/[0.06]",
    text: "text-[#A1A1AA]",
    border: "border-white/15",
    indicator: "bg-[#71717A]",
    activeBtn: "bg-white/12 text-[#E4E4E7] border-white/25",
    hoverBtn: "hover:bg-white/[0.05] hover:text-[#D4D4D8]",
    rowAccent: "hover:bg-white/[0.02]",
  },
};

export const BUILDING_TYPE_OPTIONS = [
  "Independent Residence",
  "Independent Duplex Residence",
  "Luxury Contemporary Villa",
  "Commercial Building & Landmark",
  "Land Investing / Plot Development",
  "Property Buying & Selling",
  "Custom Turnkey Project",
];

export const BUDGET_PRESETS = [
  "₹50 L – ₹1.0 Cr",
  "₹1.0 Cr – ₹2.0 Cr",
  "₹2.0 Cr – ₹3.5 Cr",
  "₹3.5 Cr – ₹5.0 Cr",
  "₹5.0 Cr – ₹8.0 Cr",
  "₹8.0 Cr – ₹12.0 Cr",
];

/**
 * Parses human-readable Indian budget strings into a numeric midpoint in Crores (Cr).
 */
export function parseBudgetToCr(raw?: string | null): number {
  if (!raw) return 0;
  const text = raw.replace(/,/g, "");
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(cr(?:ore)?s?|l(?:akhs?|ac)?|k)?/gi)];
  const values: number[] = [];

  for (const m of matches) {
    const num = parseFloat(m[1]);
    if (!Number.isFinite(num) || num <= 0) continue;
    const unit = (m[2] || "").toLowerCase();
    if (unit.startsWith("cr")) values.push(num);
    else if (unit.startsWith("l")) values.push(num / 100);
    else if (unit === "k") values.push(num / 10000);
    else if (num >= 100000) values.push(num / 10000000);
    else if (/cr/i.test(text)) values.push(num);
    else if (/l(?:akh|ac)?/i.test(text)) values.push(num / 100);
    else values.push(num);
  }

  if (values.length === 0) return 0;
  if (values.length === 1) return values[0];
  return (values[0] + values[1]) / 2;
}

export function formatCr(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return "₹0";
  if (val < 1) return `₹${Math.round(val * 100)} L`;
  return `₹${val.toFixed(val >= 10 ? 1 : 2)} Cr`;
}

export function normalizeTypology(raw: string): string {
  const s = raw.toLowerCase();
  if (s.includes("villa")) return "Villas";
  if (s.includes("duplex")) return "Duplexes";
  if (s.includes("commercial") || s.includes("office") || s.includes("retail")) return "Commercial";
  if (s.includes("land") || s.includes("plot")) return "Land Plots";
  if (s.includes("buy") || s.includes("sell") || s.includes("advisory")) return "Buying & Selling";
  if (s.includes("house") || s.includes("residential") || s.includes("residence") || s.includes("home")) {
    return "Independent Houses";
  }
  return "Custom Builds";
}
