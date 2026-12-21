"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { EnquiryStatus } from "@/lib/types/database";
import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/admin/status-config";

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  centerLabel?: string;
  size?: number;
  thickness?: number;
  onSliceClick?: (key: string) => void;
  activeKey?: string | null;
}

export const InteractiveDonutChart: React.FC<DonutChartProps> = ({
  slices,
  centerLabel = "TOTAL",
  size = 172,
  thickness = 22,
  onSliceClick,
  activeKey,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const focusedSlice =
    slices.find((s) => s.key === hoveredKey) ||
    slices.find((s) => s.key === activeKey) ||
    null;

  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={thickness}
          />

          {total > 0 &&
            slices.map((slice) => {
              if (slice.value <= 0) return null;
              const ratio = slice.value / total;
              const dashLength = Math.max(0, ratio * circumference);
              const dashOffset = -cumulative * circumference;
              cumulative += ratio;

              const isFocused = hoveredKey === slice.key || activeKey === slice.key;
              const isDimmed =
                (hoveredKey && hoveredKey !== slice.key) ||
                (!hoveredKey && activeKey && activeKey !== "all" && activeKey !== slice.key);

              return (
                <motion.circle
                  key={slice.key}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isFocused ? thickness + 4 : thickness}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isDimmed ? 0.25 : 1 }}
                  transition={{ duration: 0.22 }}
                  onMouseEnter={() => setHoveredKey(slice.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => onSliceClick?.(slice.key)}
                  className={onSliceClick ? "cursor-pointer transition-all" : "transition-all"}
                />
              );
            })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span
            className="text-3xl font-semibold tracking-tight leading-none tabular-nums"
            style={{ color: focusedSlice ? focusedSlice.color : "#EFECE5" }}
          >
            {focusedSlice ? focusedSlice.value : total}
          </span>
          <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8E9690]">
            {focusedSlice ? `${Math.round((focusedSlice.value / Math.max(total, 1)) * 100)}%` : centerLabel}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-1.5 text-[13.5px]">
        {slices.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          const isFocused = hoveredKey === slice.key || activeKey === slice.key;
          return (
            <li key={slice.key}>
              <button
                type="button"
                onMouseEnter={() => setHoveredKey(slice.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => onSliceClick?.(slice.key)}
                className={`w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-md transition-colors ${
                  isFocused ? "bg-white/[0.06]" : "hover:bg-white/[0.04]"
                } ${onSliceClick ? "cursor-pointer" : "cursor-default"}`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-[#E0DDD5] truncate">{slice.label}</span>
                </span>
                <span className="flex items-center gap-3 shrink-0 tabular-nums">
                  <span className="font-semibold text-[#EFECE5]">{slice.value}</span>
                  <span className="text-xs text-[#8E9690] w-9 text-right">{pct}%</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export interface TimelineBucket {
  label: string;
  subLabel?: string;
  counts: Record<EnquiryStatus, number>;
  total: number;
}

export const TimelineStackedBarChart: React.FC<{ buckets: TimelineBucket[] }> = ({ buckets }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const maxVal = Math.max(1, ...buckets.map((b) => b.total));

  const yTicks =
    maxVal <= 4
      ? [maxVal, Math.ceil(maxVal / 2), 0].filter((v, i, a) => a.indexOf(v) === i)
      : [maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0];

  const hovered = hoveredIndex !== null ? buckets[hoveredIndex] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#A4ACA6]">
        {STATUS_ORDER.map((status) => (
          <span key={status} className="inline-flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-[2px]"
              style={{ backgroundColor: STATUS_CONFIG[status].hex }}
            />
            <span>{STATUS_CONFIG[status].label}</span>
          </span>
        ))}
      </div>

      <div className="relative pt-1">
        <div className="flex gap-3">
          <div className="flex flex-col justify-between h-56 text-xs font-mono text-[#7D857F] tabular-nums pr-1 text-right w-7 shrink-0">
            {yTicks.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className="relative flex-1 h-56 border-b border-white/[0.08] flex items-end gap-2 px-2">
            {[25, 50, 75, 100].map((pct) => (
              <div
                key={pct}
                className="pointer-events-none absolute inset-x-0 border-t border-white/[0.05]"
                style={{ bottom: `${pct}%` }}
              />
            ))}

            {buckets.map((bucket, idx) => {
              const heightPct = bucket.total > 0 ? (bucket.total / maxVal) * 100 : 0;
              const isHovered = hoveredIndex === idx;

              return (
                <div
                  key={`${bucket.label}-${idx}`}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="relative z-10 flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute inset-0 bg-white/[0.03] rounded-t-md pointer-events-none" />
                  )}

                  {bucket.total > 0 && (
                    <span className="relative z-10 mb-1.5 text-xs font-mono font-medium text-[#E0DDD5] tabular-nums">
                      {bucket.total}
                    </span>
                  )}

                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(heightPct, bucket.total > 0 ? 4 : 0)}%` }}
                    transition={{ duration: 0.4, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 w-full max-w-[38px] flex flex-col-reverse overflow-hidden rounded-t-[4px]"
                  >
                    {STATUS_ORDER.map((status) => {
                      const count = bucket.counts[status];
                      if (!count) return null;
                      const segPct = (count / Math.max(bucket.total, 1)) * 100;
                      return (
                        <div
                          key={status}
                          style={{
                            height: `${segPct}%`,
                            backgroundColor: STATUS_CONFIG[status].hex,
                          }}
                          className="w-full"
                        />
                      );
                    })}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3 mt-2">
          <div className="w-7 shrink-0" />
          <div className="flex-1 flex gap-2 px-2">
            {buckets.map((bucket, idx) => (
              <div
                key={`lbl-${bucket.label}-${idx}`}
                className="flex-1 text-center text-xs text-[#8E9690] truncate"
                title={bucket.subLabel || bucket.label}
              >
                <span className={hoveredIndex === idx ? "text-[#EFECE5] font-medium" : ""}>
                  {bucket.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 min-h-[38px] flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-white/[0.03] border border-white/[0.07] rounded-md text-[13px]">
          {hovered ? (
            <>
              <span className="font-medium text-[#EFECE5]">
                {hovered.subLabel || hovered.label} · {hovered.total} records
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {STATUS_ORDER.map((st) =>
                  hovered.counts[st] > 0 ? (
                    <span
                      key={st}
                      className="inline-flex items-center gap-1.5"
                      style={{ color: STATUS_CONFIG[st].hex }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: STATUS_CONFIG[st].hex }}
                      />
                      {STATUS_CONFIG[st].shortLabel}: {hovered.counts[st]}
                    </span>
                  ) : null
                )}
                {hovered.total === 0 && <span className="text-[#7D857F]">No activity</span>}
              </div>
            </>
          ) : (
            <span className="text-[#6A726D]">Hover any bar to inspect breakdown.</span>
          )}
        </div>
      </div>
    </div>
  );
};

export interface HorizontalBarItem {
  key: string;
  label: string;
  value: number;
  valueText?: string;
  color: string;
}

export const HorizontalBarChart: React.FC<{
  items: HorizontalBarItem[];
  emptyMessage?: string;
  onItemClick?: (key: string) => void;
}> = ({ items, emptyMessage = "No data in this range.", onItemClick }) => {
  const maxVal = Math.max(0.0001, ...items.map((i) => i.value));

  if (items.length === 0) {
    return <div className="py-8 text-center text-sm text-[#7D857F]">{emptyMessage}</div>;
  }

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => {
        const pct = Math.max(item.value > 0 ? 3 : 0, (item.value / maxVal) * 100);
        return (
          <div
            key={item.key}
            onClick={() => onItemClick?.(item.key)}
            className={`group ${onItemClick ? "cursor-pointer" : ""}`}
          >
            <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[13.5px]">
              <span className="text-[#E0DDD5] group-hover:text-[#EFECE5] truncate transition-colors">
                {item.label}
              </span>
              <span className="font-semibold text-[#EFECE5] tabular-nums shrink-0">
                {item.valueText ?? item.value}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
