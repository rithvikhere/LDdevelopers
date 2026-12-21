"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef, useTransition } from "react";
import Link from "next/link";
import type { Enquiry, EnquiryStatus } from "@/lib/types/database";
import {
  updateEnquiryStatusAction,
  updateEnquiryBudgetAction,
  updateEnquiryNotesAction,
  getLatestEnquiriesAction,
} from "@/app/actions/enquiries";
import { logoutAction } from "@/app/actions/auth";
import { AddProjectModal } from "@/components/dashboard/AddProjectModal";
import {
  HorizontalBarChart,
  InteractiveDonutChart,
  TimelineStackedBarChart,
  type TimelineBucket,
} from "@/components/dashboard/AdminCharts";
import {
  STATUS_CONFIG,
  STATUS_ORDER,
  formatCr,
  normalizeTypology,
  parseBudgetToCr,
} from "@/lib/admin/status-config";
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FolderKanban,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  StickyNote,
} from "lucide-react";

type SectionTab = "projects" | "analytics";
type DateRangePreset = "7d" | "30d" | "90d" | "all" | "custom";

interface AdminDashboardClientProps {
  initialEnquiries: Enquiry[];
  adminName: string;
  adminEmail: string;
}

const CHANNEL_COLORS: Record<string, string> = {
  whatsapp: "#22C55E",
  phone: "#3B82F6",
  email: "#C8AE76",
  in_person: "#9BA39D",
};

const CHANNEL_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  phone: "Phone Call",
  email: "Email",
  in_person: "In-Person",
};

const emptyStatusCounts = (): Record<EnquiryStatus, number> => ({
  new: 0,
  contacted: 0,
  in_progress: 0,
  completed: 0,
  closed: 0,
});

function buildTimelineBuckets(
  records: Enquiry[],
  preset: DateRangePreset,
  fromStr: string,
  toStr: string
): TimelineBucket[] {
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  let start = new Date(now);
  let end = new Date(now);
  let bucketCount = 7;

  if (preset === "7d") {
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    bucketCount = 7;
  } else if (preset === "30d") {
    start.setDate(now.getDate() - 29);
    start.setHours(0, 0, 0, 0);
    bucketCount = 6;
  } else if (preset === "90d") {
    start.setDate(now.getDate() - 89);
    start.setHours(0, 0, 0, 0);
    bucketCount = 6;
  } else if (preset === "custom" && fromStr && toStr) {
    start = new Date(`${fromStr}T00:00:00`);
    end = new Date(`${toStr}T23:59:59.999`);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
    bucketCount = Math.min(8, Math.max(4, days <= 10 ? days : 6));
  } else {
    const times = records.map((r) => new Date(r.created_at).getTime()).filter(Number.isFinite);
    const minTime = times.length ? Math.min(...times) : now.getTime() - 29 * 86400000;
    start = new Date(Math.min(minTime, now.getTime() - 27 * 86400000));
    start.setHours(0, 0, 0, 0);
    bucketCount = 6;
  }

  const totalMs = Math.max(86400000, end.getTime() - start.getTime() + 1);
  const stepMs = totalMs / bucketCount;

  const buckets: TimelineBucket[] = Array.from({ length: bucketCount }, (_, i) => {
    const bStart = new Date(start.getTime() + i * stepMs);
    const bEnd = new Date(start.getTime() + (i + 1) * stepMs - 1);
    const shortFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
    return {
      label:
        preset === "7d"
          ? bStart.toLocaleDateString("en-IN", { weekday: "short" })
          : shortFmt.format(bStart),
      subLabel:
        preset === "7d"
          ? bStart.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })
          : `${shortFmt.format(bStart)} – ${shortFmt.format(bEnd)}`,
      counts: emptyStatusCounts(),
      total: 0,
    };
  });

  for (const r of records) {
    const t = new Date(r.created_at).getTime();
    if (!Number.isFinite(t) || t < start.getTime() || t > end.getTime()) continue;
    const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((t - start.getTime()) / stepMs)));
    buckets[idx].counts[r.status] += 1;
    buckets[idx].total += 1;
  }

  return buckets;
}

const panelCls = "rounded-lg border border-white/[0.08] bg-[#171B18]";

export const AdminDashboardClient: React.FC<AdminDashboardClientProps> = ({
  initialEnquiries,
  adminName,
}) => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [activeTab, setActiveTab] = useState<SectionTab>("projects");
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Inline budget edit state
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [draftBudget, setDraftBudget] = useState("");

  // Per-project admin note drafts
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const noteRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  // Analytics date frame
  const [datePreset, setDatePreset] = useState<DateRangePreset>("90d");
  const [customFrom, setCustomFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [customTo, setCustomTo] = useState(() => new Date().toISOString().slice(0, 10));

  const [isPending, startTransition] = useTransition();
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2600);
  }, []);

  const syncLatest = useCallback(async () => {
    try {
      setIsSyncing(true);
      const latest = await getLatestEnquiriesAction();
      if (latest && Array.isArray(latest)) {
        setEnquiries(latest);
        showToast("Synced");
      }
    } catch (err) {
      console.error("Failed to sync:", err);
      showToast("Sync failed");
    } finally {
      setIsSyncing(false);
    }
  }, [showToast]);

  // Background poll pauses when editing budget or typing a note so drafts never clash
  useEffect(() => {
    let active = true;
    const interval = setInterval(async () => {
      if (editingBudgetId || savingNoteId) return;
      try {
        const latest = await getLatestEnquiriesAction();
        if (active && latest && Array.isArray(latest)) {
          setEnquiries(latest);
        }
      } catch {
        // Silent background poll
      }
    }, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [editingBudgetId, savingNoteId]);

  const counts = useMemo(() => {
    const c = emptyStatusCounts();
    for (const e of enquiries) c[e.status] += 1;
    return c;
  }, [enquiries]);

  const totalPipelineCr = useMemo(
    () => enquiries.reduce((sum, e) => sum + parseBudgetToCr(e.estimated_budget), 0),
    [enquiries]
  );

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      const matchesStatus = statusFilter === "all" || e.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        e.full_name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q) ||
        e.enquiry_number.toLowerCase().includes(q) ||
        (e.site_location && e.site_location.toLowerCase().includes(q)) ||
        (e.city && e.city.toLowerCase().includes(q)) ||
        e.building_type.toLowerCase().includes(q) ||
        (e.estimated_budget && e.estimated_budget.toLowerCase().includes(q)) ||
        (e.additional_notes && e.additional_notes.toLowerCase().includes(q))
      );
    });
  }, [enquiries, search, statusFilter]);

  const scopedRecords = useMemo(() => {
    if (datePreset === "all") return enquiries;
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    let minMs = 0;
    let maxMs = now.getTime();
    if (datePreset === "7d") minMs = now.getTime() - 7 * 86400000;
    else if (datePreset === "30d") minMs = now.getTime() - 30 * 86400000;
    else if (datePreset === "90d") minMs = now.getTime() - 90 * 86400000;
    else if (datePreset === "custom") {
      if (customFrom) minMs = new Date(`${customFrom}T00:00:00`).getTime();
      if (customTo) maxMs = new Date(`${customTo}T23:59:59.999`).getTime();
    }
    return enquiries.filter((e) => {
      const t = new Date(e.created_at).getTime();
      return t >= minMs && t <= maxMs;
    });
  }, [enquiries, datePreset, customFrom, customTo]);

  const analytics = useMemo(() => {
    const statusCount = emptyStatusCounts();
    const budgetByStatus: Record<EnquiryStatus, number> = {
      new: 0,
      contacted: 0,
      in_progress: 0,
      completed: 0,
      closed: 0,
    };
    const typologyMap = new Map<string, number>();
    const cityMap = new Map<string, number>();
    const channelMap = new Map<string, number>();
    let totalCr = 0;

    for (const r of scopedRecords) {
      statusCount[r.status] += 1;
      const cr = parseBudgetToCr(r.estimated_budget);
      budgetByStatus[r.status] += cr;
      totalCr += cr;

      const typ = normalizeTypology(r.building_type);
      typologyMap.set(typ, (typologyMap.get(typ) ?? 0) + 1);

      const city = r.city?.trim() || "Unspecified";
      cityMap.set(city, (cityMap.get(city) ?? 0) + 1);

      const ch = (r.preferred_contact_method || "phone").toLowerCase();
      channelMap.set(ch, (channelMap.get(ch) ?? 0) + 1);
    }

    const total = scopedRecords.length;
    return {
      total,
      statusCount,
      totalCr,
      completedRate: total > 0 ? Math.round((statusCount.completed / total) * 100) : 0,
      contactedRate: total > 0 ? Math.round(((total - statusCount.new) / total) * 100) : 0,
      statusSlices: STATUS_ORDER.map((st) => ({
        key: st,
        label: STATUS_CONFIG[st].label,
        value: statusCount[st],
        color: STATUS_CONFIG[st].hex,
      })),
      budgetBars: STATUS_ORDER.map((st) => ({
        key: st,
        label: STATUS_CONFIG[st].label,
        value: budgetByStatus[st],
        valueText: formatCr(budgetByStatus[st]),
        color: STATUS_CONFIG[st].hex,
      })),
      typologyBars: [...typologyMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([label, value], i) => ({
          key: label,
          label,
          value,
          valueText: `${value}`,
          color: ["#C8AE76", "#3EA668", "#3B82F6", "#F59E0B", "#EF4444", "#9BA39D"][i % 6],
        })),
      cityBars: [...cityMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([label, value]) => ({
          key: label,
          label,
          value,
          valueText: String(value),
          color: "#3EA668",
        })),
      channelSlices: [...channelMap.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([key, value]) => ({
          key,
          label: CHANNEL_LABELS[key] || key,
          value,
          color: CHANNEL_COLORS[key] || "#71717A",
        })),
      buckets: buildTimelineBuckets(scopedRecords, datePreset, customFrom, customTo),
    };
  }, [scopedRecords, datePreset, customFrom, customTo]);

  const globalDonutSlices = useMemo(
    () =>
      STATUS_ORDER.map((st) => ({
        key: st,
        label: STATUS_CONFIG[st].shortLabel,
        value: counts[st],
        color: STATUS_CONFIG[st].hex,
      })),
    [counts]
  );

  const globalBudgetBars = useMemo(
    () =>
      STATUS_ORDER.map((st) => {
        const cr = enquiries
          .filter((e) => e.status === st)
          .reduce((sum, e) => sum + parseBudgetToCr(e.estimated_budget), 0);
        return {
          key: st,
          label: STATUS_CONFIG[st].label,
          value: cr,
          valueText: formatCr(cr),
          color: STATUS_CONFIG[st].hex,
        };
      }),
    [enquiries]
  );

  const handleStatusChange = (enquiryId: string, newStatus: EnquiryStatus) => {
    startTransition(async () => {
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId
            ? { ...e, status: newStatus, updated_at: new Date().toISOString() }
            : e
        )
      );
      await updateEnquiryStatusAction(enquiryId, newStatus);
      showToast(`Moved to ${STATUS_CONFIG[newStatus].shortLabel}`);
    });
  };

  const beginBudgetEdit = (enq: Enquiry) => {
    setEditingBudgetId(enq.id);
    setDraftBudget(enq.estimated_budget || "");
  };

  const saveBudgetEdit = (enquiryId: string) => {
    const trimmed = draftBudget.trim();
    setEditingBudgetId(null);
    startTransition(async () => {
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId
            ? { ...e, estimated_budget: trimmed || null, updated_at: new Date().toISOString() }
            : e
        )
      );
      const res = await updateEnquiryBudgetAction(enquiryId, trimmed);
      showToast(res.success ? "Budget updated" : res.error || "Budget update failed");
    });
  };

  const openNotesForProject = (enq: Enquiry) => {
    setExpandedId(enq.id);
    if (noteDrafts[enq.id] === undefined) {
      setNoteDrafts((prev) => ({ ...prev, [enq.id]: enq.additional_notes || "" }));
    }
    window.setTimeout(() => {
      noteRefs.current[enq.id]?.focus();
    }, 60);
  };

  const toggleExpand = (enq: Enquiry) => {
    if (expandedId === enq.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(enq.id);
    if (noteDrafts[enq.id] === undefined) {
      setNoteDrafts((prev) => ({ ...prev, [enq.id]: enq.additional_notes || "" }));
    }
  };

  const saveNote = async (enq: Enquiry) => {
    const draft = noteDrafts[enq.id] ?? enq.additional_notes ?? "";
    setSavingNoteId(enq.id);
    try {
      const res = await updateEnquiryNotesAction(enq.id, draft);
      if (res.success) {
        const trimmed = draft.trim() || null;
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === enq.id
              ? { ...item, additional_notes: trimmed, updated_at: res.updatedAt || item.updated_at }
              : item
          )
        );
        setNoteDrafts((prev) => ({ ...prev, [enq.id]: draft.trim() }));
        showToast("Note saved");
      } else {
        showToast(res.error || "Failed to save note");
      }
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleProjectCreated = (project: Enquiry) => {
    setEnquiries((prev) => [project, ...prev]);
    setActiveTab("projects");
    setStatusFilter("all");
    showToast(`Added ${project.enquiry_number}`);
  };

  const jumpToStatus = (st: string) => {
    setActiveTab("projects");
    setStatusFilter((prev) => (prev === st && st !== "all" ? "all" : st));
  };

  const exportCsv = () => {
    const headers = [
      "Ref",
      "Client",
      "Phone",
      "Email",
      "Typology",
      "Location",
      "City",
      "Owns Land",
      "Land Size",
      "Built-up Area",
      "Floors",
      "Bedrooms",
      "Estimated Budget",
      "Status",
      "Notes",
      "Created At",
    ];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filteredEnquiries.map((e) =>
      [
        e.enquiry_number,
        e.full_name,
        e.phone,
        e.email,
        e.building_type,
        e.site_location,
        e.city,
        e.owns_land ? "Yes" : "No",
        e.land_size ? `${e.land_size} ${e.land_unit || "sq.ft"}` : "",
        e.built_up_area ? `${e.built_up_area} sq.ft` : "",
        e.number_of_floors,
        e.bedrooms,
        e.estimated_budget,
        STATUS_CONFIG[e.status].label,
        e.additional_notes,
        new Date(e.created_at).toLocaleDateString("en-IN"),
      ]
        .map(esc)
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ld-projects-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredEnquiries.length} rows`);
  };

  return (
    <div
      style={{ backgroundColor: "#0D0F0E" }}
      className="min-h-screen bg-[#0D0F0E] text-[#EFECE5] flex flex-col selection:bg-[#C8AE76]/30 selection:text-[#EFECE5]"
    >
      {/* Sleek Single Top Bar: Studio + Projects / Analytics tabs on left, Sync / Add / Site / Exit on right */}
      <header
        style={{ backgroundColor: "rgba(19, 22, 20, 0.92)" }}
        className="h-16 bg-[#131614]/92 backdrop-blur-md border-b border-white/[0.07] sticky top-0 z-30"
      >
        <div className="max-w-[1480px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-7 min-w-0">
            {/* Compact Brand */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 rounded-md bg-[#EFECE5] text-[#0D0F0E] flex items-center justify-center font-display text-sm font-bold">
                LD
              </div>
              <span className="hidden sm:inline text-[15px] font-semibold text-[#EFECE5] tracking-tight">
                LD Studio
              </span>
            </div>

            {/* Only Projects & Analytics */}
            <nav aria-label="Admin sections" className="flex items-center gap-1 p-1 rounded-lg bg-[#0D0F0E]/80 border border-white/[0.07]">
              <button
                type="button"
                onClick={() => setActiveTab("projects")}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                  activeTab === "projects"
                    ? "bg-[#EFECE5] text-[#0D0F0E]"
                    : "text-[#A4ACA6] hover:text-[#EFECE5]"
                }`}
              >
                <FolderKanban className="w-4 h-4" />
                <span>Projects</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    activeTab === "projects" ? "text-[#0D0F0E]/70" : "text-[#7D857F]"
                  }`}
                >
                  {enquiries.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("analytics")}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-[13.5px] font-medium transition-colors cursor-pointer ${
                  activeTab === "analytics"
                    ? "bg-[#EFECE5] text-[#0D0F0E]"
                    : "text-[#A4ACA6] hover:text-[#EFECE5]"
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={syncLatest}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#171B18] hover:bg-white/[0.08] border border-white/[0.1] text-[13.5px] font-medium text-[#E0DDD5] hover:text-[#EFECE5] rounded-md cursor-pointer disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`w-4 h-4 text-[#3EA668] ${isSyncing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EFECE5] hover:bg-white text-[#0D0F0E] text-[13.5px] font-semibold rounded-md cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Project</span>
            </button>

            <div className="hidden md:block h-5 w-px bg-white/[0.08] mx-1" />

            <Link
              href="/"
              title="Back to website"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] text-[#A4ACA6] hover:text-[#EFECE5] hover:bg-white/[0.05] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Site</span>
            </Link>

            <form action={logoutAction} className="hidden sm:block">
              <button
                type="submit"
                title={`Sign out (${adminName})`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[13px] text-[#A4ACA6] hover:text-[#FCA5A5] hover:bg-[#EF4444]/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Exit</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1480px] w-full mx-auto">
          {activeTab === "projects" ? (
            <>
              {/* Unified single-strip KPI ledger (clean hairlines, zero card confetti) */}
              <div className={`${panelCls} grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-white/[0.07] overflow-hidden`}>
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`p-5 text-left transition-colors cursor-pointer ${
                    statusFilter === "all" ? "bg-white/[0.04]" : "hover:bg-white/[0.025]"
                  }`}
                >
                  <p className="text-[13px] font-medium text-[#8E9690]">Total</p>
                  <p className="mt-1.5 text-4xl font-semibold tracking-tight text-[#EFECE5] tabular-nums">
                    {enquiries.length}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStatus("new")}
                  className={`p-5 text-left transition-colors cursor-pointer ${
                    statusFilter === "new" ? "bg-[#EF4444]/12" : "hover:bg-[#EF4444]/[0.06]"
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#FCA5A5]">
                    <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                    New / Uncontacted
                  </p>
                  <p className="mt-1.5 text-4xl font-semibold tracking-tight text-[#F87171] tabular-nums">
                    {counts.new}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStatus("in_progress")}
                  className={`p-5 text-left transition-colors cursor-pointer ${
                    statusFilter === "in_progress" ? "bg-[#3B82F6]/12" : "hover:bg-[#3B82F6]/[0.06]"
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#93C5FD]">
                    <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                    Active
                  </p>
                  <p className="mt-1.5 text-4xl font-semibold tracking-tight text-[#60A5FA] tabular-nums">
                    {counts.in_progress}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => jumpToStatus("completed")}
                  className={`p-5 text-left transition-colors cursor-pointer ${
                    statusFilter === "completed" ? "bg-[#22C55E]/12" : "hover:bg-[#22C55E]/[0.06]"
                  }`}
                >
                  <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#86EFAC]">
                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                    Completed
                  </p>
                  <p className="mt-1.5 text-4xl font-semibold tracking-tight text-[#4ADE80] tabular-nums">
                    {counts.completed}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("analytics")}
                  className="col-span-2 md:col-span-1 p-5 text-left hover:bg-white/[0.025] transition-colors cursor-pointer"
                >
                  <p className="text-[13px] font-medium text-[#8E9690]">Est. Pipeline</p>
                  <p className="mt-1.5 text-3xl font-semibold tracking-tight text-[#C8AE76] tabular-nums leading-10">
                    {formatCr(totalPipelineCr)}
                  </p>
                </button>
              </div>

              {/* Compact Visual Overview Strip */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                <div className={`xl:col-span-5 p-5 ${panelCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14.5px] font-semibold text-[#EFECE5]">Status mix</h2>
                    <span className="text-xs text-[#7D857F]">Click to filter</span>
                  </div>
                  <InteractiveDonutChart
                    slices={globalDonutSlices}
                    centerLabel="TOTAL"
                    size={164}
                    thickness={22}
                    activeKey={statusFilter}
                    onSliceClick={(key) => jumpToStatus(key)}
                  />
                </div>

                <div className={`xl:col-span-7 p-5 ${panelCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14.5px] font-semibold text-[#EFECE5]">Pipeline value by status</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("analytics")}
                      className="text-[13px] font-medium text-[#C8AE76] hover:text-[#EFECE5] cursor-pointer transition-colors"
                    >
                      Full analytics →
                    </button>
                  </div>
                  <HorizontalBarChart
                    items={globalBudgetBars}
                    onItemClick={(key) => jumpToStatus(key)}
                  />
                </div>
              </div>

              {/* Search + Status Pills + Export */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-[#7D857F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search client, ref, city, typology, notes…"
                      className="w-full bg-[#171B18] border border-white/[0.08] focus:border-[#C8AE76]/60 text-[#EFECE5] text-sm pl-10 pr-3.5 py-2.5 rounded-md outline-none transition-colors placeholder:text-[#6A726D]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={exportCsv}
                    className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#171B18] hover:bg-white/[0.06] border border-white/[0.08] text-[13.5px] font-medium text-[#E0DDD5] rounded-md cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#9BA39D]" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Clean Hairline Projects Table (6 breathable columns — contact, ref & address in dropdown) */}
              <div className={`${panelCls} overflow-x-auto`}>
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-xs font-semibold uppercase tracking-[0.06em] text-[#8E9690]">
                    <tr>
                      <th className="w-[17%] py-3.5 px-5">Client</th>
                      <th className="w-[21%] py-3.5 px-5">Project</th>
                      <th className="w-[15%] py-3.5 px-5">Specs</th>
                      <th className="w-[15%] py-3.5 px-5">Est. Budget</th>
                      <th className="w-[19%] py-3.5 px-5">Status</th>
                      <th className="w-[13%] py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredEnquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-[#7D857F]">
                          No projects match your filters.
                        </td>
                      </tr>
                    ) : (
                      filteredEnquiries.map((enq) => {
                        const isExpanded = expandedId === enq.id;
                        const cfg = STATUS_CONFIG[enq.status];
                        const isEditing = editingBudgetId === enq.id;
                        const hasNote = Boolean(enq.additional_notes?.trim());
                        const currentDraft = noteDrafts[enq.id] ?? enq.additional_notes ?? "";
                        const noteDirty = currentDraft.trim() !== (enq.additional_notes ?? "").trim();
                        const rawPhone = enq.phone.replace(/[^0-9]/g, "");
                        const waUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent(
                          `Hello ${enq.full_name}, regarding project ${enq.enquiry_number} (${enq.building_type}) with LD Developers.`
                        )}`;

                        return (
                          <React.Fragment key={enq.id}>
                            <tr className={`transition-colors ${cfg.rowAccent}`}>
                              {/* Client (Name & Date only — phone/email/ref in dropdown) */}
                              <td className="py-4 px-5 align-middle">
                                <div className="font-semibold text-[15px] text-[#EFECE5] leading-snug">
                                  {enq.full_name}
                                </div>
                                <div className="text-[12.5px] text-[#7D857F] mt-0.5 tabular-nums">
                                  {new Date(enq.created_at).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </div>
                              </td>

                              {/* Project (Typology + Parcel size/ownership — address in dropdown) */}
                              <td className="py-4 px-5 align-middle">
                                <div className="text-[14px] text-[#EFECE5] font-medium leading-snug">
                                  {enq.building_type}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5 text-[12.5px]">
                                  {enq.land_size ? (
                                    <span className="text-[#C8AE76] font-mono tabular-nums">
                                      {enq.land_size.toLocaleString("en-IN")} {enq.land_unit || "sq.ft"}
                                    </span>
                                  ) : null}
                                  <span
                                    className={
                                      enq.owns_land ? "text-[#4ADE80]/90" : "text-[#FBBF24]/90"
                                    }
                                  >
                                    {enq.owns_land ? "Owns land" : "Needs plot"}
                                  </span>
                                </div>
                              </td>

                              {/* Specs & Timeline */}
                              <td className="py-4 px-5 align-middle text-[13.5px]">
                                <div className="text-[#EFECE5] tabular-nums">
                                  {[
                                    enq.built_up_area ? `${enq.built_up_area.toLocaleString("en-IN")} sq.ft` : null,
                                    enq.number_of_floors ? `${enq.number_of_floors}F` : null,
                                    enq.bedrooms ? `${enq.bedrooms} BHK` : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ") || <span className="text-[#7D857F]">Pending brief</span>}
                                </div>
                                {(enq.expected_start_date || enq.expected_completion) && (
                                  <div className="text-xs font-mono text-[#7D857F] mt-0.5">
                                    {[enq.expected_start_date, enq.expected_completion]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </div>
                                )}
                              </td>

                              {/* Inline-Editable Estimated Budget */}
                              <td className="py-4 px-5 align-middle">
                                {isEditing ? (
                                  <div className="space-y-1.5">
                                    <input
                                      type="text"
                                      autoFocus
                                      value={draftBudget}
                                      onChange={(e) => setDraftBudget(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          saveBudgetEdit(enq.id);
                                        } else if (e.key === "Escape") {
                                          setEditingBudgetId(null);
                                        }
                                      }}
                                      placeholder="₹2.5 Cr"
                                      className="w-full px-2.5 py-1.5 bg-[#0D0F0E] border border-[#C8AE76] rounded-md text-sm font-medium text-[#EFECE5] outline-none"
                                    />
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => saveBudgetEdit(enq.id)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#3EA668] text-[#0D0F0E] rounded text-xs font-semibold cursor-pointer"
                                      >
                                        <Check className="w-3.5 h-3.5" /> Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingBudgetId(null)}
                                        className="px-2 py-1 text-[#A4ACA6] hover:text-[#EFECE5] text-xs cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => beginBudgetEdit(enq)}
                                    title="Edit estimated budget"
                                    className="group/budget inline-flex items-center gap-2 px-2 py-1 -mx-2 rounded-md hover:bg-white/[0.06] text-left transition-colors cursor-pointer whitespace-nowrap"
                                  >
                                    <span
                                      className={`text-[14px] font-medium tabular-nums ${
                                        enq.estimated_budget ? "text-[#EFECE5]" : "text-[#7D857F]"
                                      }`}
                                    >
                                      {enq.estimated_budget || "Set budget"}
                                    </span>
                                    <Pencil className="w-3.5 h-3.5 text-[#7D857F] opacity-0 group-hover/budget:opacity-100 group-hover/budget:text-[#C8AE76] transition-opacity shrink-0" />
                                  </button>
                                )}
                              </td>

                              {/* Status (wide enough so full label never truncates) */}
                              <td className="py-4 px-5 align-middle">
                                <div className="relative inline-flex items-center min-w-[192px]">
                                  <select
                                    value={enq.status}
                                    disabled={isPending}
                                    onChange={(e) =>
                                      handleStatusChange(enq.id, e.target.value as EnquiryStatus)
                                    }
                                    className={`w-full text-[13px] font-medium py-1.5 pl-3 pr-8 border rounded-md outline-none cursor-pointer appearance-none transition-colors [color-scheme:dark] ${cfg.bg} ${cfg.text} ${cfg.border}`}
                                  >
                                    {STATUS_ORDER.map((st) => (
                                      <option key={st} value={st} className="bg-[#171B18] text-[#EFECE5]">
                                        {STATUS_CONFIG[st].label}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown
                                    className={`w-4 h-4 absolute right-2.5 pointer-events-none ${cfg.text}`}
                                  />
                                </div>
                              </td>

                              {/* Quick Actions (including direct Note button & expand details) */}
                              <td className="py-4 px-5 text-right align-middle whitespace-nowrap">
                                <div className="inline-flex items-center gap-0.5 justify-end">
                                  <button
                                    type="button"
                                    onClick={() => openNotesForProject(enq)}
                                    title={hasNote ? "View / edit note" : "Add note"}
                                    aria-label="Project notes"
                                    className={`relative w-7 h-7 flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                                      hasNote
                                        ? "text-[#C8AE76] hover:bg-[#C8AE76]/15"
                                        : "text-[#6A726D] hover:text-[#EFECE5] hover:bg-white/[0.06]"
                                    }`}
                                  >
                                    <StickyNote className="w-3.5 h-3.5" />
                                    {hasNote && (
                                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#C8AE76]" />
                                    )}
                                  </button>
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="WhatsApp"
                                    aria-label="WhatsApp"
                                    className="w-7 h-7 flex items-center justify-center rounded-md text-[#4ADE80] hover:bg-[#22C55E]/15 transition-colors"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                  <a
                                    href={`tel:${enq.phone}`}
                                    title="Call"
                                    aria-label="Call"
                                    className="w-7 h-7 flex items-center justify-center rounded-md text-[#60A5FA] hover:bg-[#3B82F6]/15 transition-colors"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                  </a>
                                  <a
                                    href={`mailto:${enq.email}`}
                                    title="Email"
                                    aria-label="Email"
                                    className="w-7 h-7 flex items-center justify-center rounded-md text-[#9BA39D] hover:text-[#EFECE5] hover:bg-white/[0.06] transition-colors"
                                  >
                                    <Mail className="w-3.5 h-3.5" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => toggleExpand(enq)}
                                    title="More details & notes"
                                    aria-label="More details"
                                    className="w-7 h-7 flex items-center justify-center rounded-md text-[#9BA39D] hover:text-[#EFECE5] hover:bg-white/[0.06] transition-colors cursor-pointer"
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </td>
                            </tr>

                            {/* Expandable Details (Reference ID, Phone, Email, Address, Specs & Editable Admin Notes) */}
                            {isExpanded && (
                              <tr className="bg-[#111412]">
                                <td colSpan={6} className="p-5">
                                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                                    {/* Full details */}
                                    <div className="lg:col-span-7 space-y-4">
                                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 pb-4 border-b border-white/[0.07]">
                                        <div>
                                          <span className="block text-xs text-[#7D857F] mb-0.5">
                                            Reference ID
                                          </span>
                                          <span className="text-[13.5px] font-mono font-medium text-[#EFECE5]">
                                            {enq.enquiry_number}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="block text-xs text-[#7D857F] mb-0.5">
                                            Phone
                                          </span>
                                          <a
                                            href={`tel:${enq.phone}`}
                                            className="text-[13.5px] font-mono text-[#93C5FD] hover:underline"
                                          >
                                            {enq.phone}
                                          </a>
                                        </div>
                                        <div>
                                          <span className="block text-xs text-[#7D857F] mb-0.5">
                                            Email
                                          </span>
                                          <a
                                            href={`mailto:${enq.email}`}
                                            className="text-[13.5px] text-[#E0DDD5] hover:text-[#EFECE5] hover:underline break-all"
                                          >
                                            {enq.email}
                                          </a>
                                        </div>
                                        <div className="col-span-2">
                                          <span className="block text-xs text-[#7D857F] mb-0.5">
                                            Site Address / Area
                                          </span>
                                          <span className="text-[13.5px] font-medium text-[#EFECE5]">
                                            {[enq.site_location, enq.city].filter(Boolean).join(", ") || "Pending"}
                                          </span>
                                        </div>
                                        <div>
                                          <span className="block text-xs text-[#7D857F] mb-0.5">
                                            Style
                                          </span>
                                          <span className="text-[13.5px] text-[#EFECE5]">
                                            {enq.construction_style || "—"}
                                          </span>
                                        </div>
                                        {[
                                          ["Built-up", enq.built_up_area ? `${enq.built_up_area.toLocaleString("en-IN")} sq.ft` : "—"],
                                          ["Floors", enq.number_of_floors ?? "—"],
                                          ["Beds / Baths", `${enq.bedrooms ?? "—"} / ${enq.bathrooms ?? "—"}`],
                                          ["Parking", enq.parking_requirements || "—"],
                                          ["Preferred", enq.preferred_contact_method || "phone"],
                                          ["Best time", enq.preferred_contact_time || "—"],
                                        ].map(([lbl, val]) => (
                                          <div key={String(lbl)}>
                                            <span className="block text-xs text-[#7D857F] mb-0.5">
                                              {lbl}
                                            </span>
                                            <span className="text-[13.5px] font-medium text-[#EFECE5] capitalize">
                                              {val}
                                            </span>
                                          </div>
                                        ))}
                                      </div>

                                      <div>
                                        <span className="block text-xs font-medium text-[#8E9690] mb-1">
                                          Client requirements
                                        </span>
                                        <p className="text-[13.5px] text-[#E0DDD5] leading-relaxed">
                                          {enq.special_requirements || "None specified."}
                                          {enq.alternate_phone ? ` · Alt: ${enq.alternate_phone}` : ""}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Editable Admin Notes & Reminders */}
                                    <div className="lg:col-span-5 rounded-lg border border-white/[0.08] bg-[#171B18] p-4 flex flex-col gap-3">
                                      <div className="flex items-center justify-between">
                                        <label
                                          htmlFor={`note-${enq.id}`}
                                          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#C8AE76]"
                                        >
                                          <StickyNote className="w-4 h-4" />
                                          Admin notes
                                        </label>
                                        {noteDirty && (
                                          <span className="text-xs text-[#FBBF24]">
                                            Unsaved changes
                                          </span>
                                        )}
                                      </div>

                                      <textarea
                                        id={`note-${enq.id}`}
                                        ref={(el) => {
                                          noteRefs.current[enq.id] = el;
                                        }}
                                        rows={4}
                                        value={currentDraft}
                                        onChange={(e) =>
                                          setNoteDrafts((prev) => ({
                                            ...prev,
                                            [enq.id]: e.target.value,
                                          }))
                                        }
                                        onKeyDown={(e) => {
                                          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                                            e.preventDefault();
                                            saveNote(enq);
                                          }
                                        }}
                                        placeholder="Write follow-ups, site visit observations, price discussions, or reminders…"
                                        className="w-full bg-[#0F1210] border border-white/[0.08] focus:border-[#C8AE76]/60 rounded-md p-3 text-[13.5px] text-[#EFECE5] leading-relaxed outline-none resize-none placeholder:text-[#5F6762]"
                                      />

                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs text-[#7D857F]">
                                          Ctrl + Enter to save
                                        </span>
                                        <button
                                          type="button"
                                          disabled={savingNoteId === enq.id || !noteDirty}
                                          onClick={() => saveNote(enq)}
                                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EFECE5] hover:bg-white disabled:opacity-40 disabled:cursor-default text-[#0D0F0E] text-xs font-semibold rounded-md cursor-pointer transition-colors"
                                        >
                                          <Check className="w-3.5 h-3.5" />
                                          <span>
                                            {savingNoteId === enq.id ? "Saving…" : "Save note"}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              {/* Date Frame Toolbar */}
              <div className={`${panelCls} p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3`}>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#7D857F] mr-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Range
                  </span>
                  {(
                    [
                      ["7d", "7D"],
                      ["30d", "30D"],
                      ["90d", "90D"],
                      ["all", "All"],
                    ] as [DateRangePreset, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDatePreset(key)}
                      className={`px-3 py-1 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        datePreset === key
                          ? "bg-[#EFECE5] text-[#0D0F0E] border-[#EFECE5]"
                          : "bg-transparent text-[#9BA39D] border-white/[0.08] hover:text-[#EFECE5]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="date"
                    aria-label="From date"
                    value={customFrom}
                    onChange={(e) => {
                      setCustomFrom(e.target.value);
                      setDatePreset("custom");
                    }}
                    className="px-2.5 py-1 bg-[#0F1210] border border-white/[0.1] rounded-md text-xs text-[#EFECE5] outline-none focus:border-[#C8AE76] [color-scheme:dark]"
                  />
                  <span className="text-[#6A726D]">to</span>
                  <input
                    type="date"
                    aria-label="To date"
                    value={customTo}
                    onChange={(e) => {
                      setCustomTo(e.target.value);
                      setDatePreset("custom");
                    }}
                    className="px-2.5 py-1 bg-[#0F1210] border border-white/[0.1] rounded-md text-xs text-[#EFECE5] outline-none focus:border-[#C8AE76] [color-scheme:dark]"
                  />
                </div>
              </div>

              {/* Unified Date-Scoped Metrics Strip */}
              <div className={`${panelCls} grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]`}>
                <div className="p-5">
                  <p className="text-[13px] font-medium text-[#8E9690]">Records</p>
                  <p className="mt-1.5 text-4xl font-semibold text-[#EFECE5] tabular-nums">
                    {analytics.total}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-[13px] font-medium text-[#FCA5A5]">New / Uncontacted</p>
                  <p className="mt-1.5 text-4xl font-semibold text-[#F87171] tabular-nums">
                    {analytics.statusCount.new}
                  </p>
                  <p className="mt-1 text-xs text-[#7D857F]">{analytics.contactedRate}% contacted</p>
                </div>
                <div className="p-5">
                  <p className="text-[13px] font-medium text-[#93C5FD]">Active</p>
                  <p className="mt-1.5 text-4xl font-semibold text-[#60A5FA] tabular-nums">
                    {analytics.statusCount.in_progress}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-[13px] font-medium text-[#86EFAC]">Completed</p>
                  <p className="mt-1.5 text-4xl font-semibold text-[#4ADE80] tabular-nums">
                    {analytics.statusCount.completed}
                  </p>
                  <p className="mt-1 text-xs text-[#7D857F]">{analytics.completedRate}% share</p>
                </div>
                <div className="col-span-2 lg:col-span-1 p-5">
                  <p className="text-[13px] font-medium text-[#8E9690]">Est. Pipeline</p>
                  <p className="mt-1.5 text-3xl font-semibold text-[#C8AE76] tabular-nums leading-10">
                    {formatCr(analytics.totalCr)}
                  </p>
                </div>
              </div>

              {/* Timeline Chart */}
              <div className={`${panelCls} p-5 sm:p-6`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5]">Projects over time</h2>
                  <span className="text-xs font-mono text-[#8E9690] uppercase">
                    {datePreset === "custom" ? `${customFrom} → ${customTo}` : datePreset}
                  </span>
                </div>
                <TimelineStackedBarChart buckets={analytics.buckets} />
              </div>

              {/* Status Donut + Pipeline Bars */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className={`${panelCls} p-5 sm:p-6`}>
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5] mb-5">Status distribution</h2>
                  <InteractiveDonutChart
                    slices={analytics.statusSlices}
                    centerLabel="RECORDS"
                    size={196}
                    thickness={28}
                    onSliceClick={(key) => jumpToStatus(key)}
                  />
                </div>

                <div className={`${panelCls} p-5 sm:p-6`}>
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5] mb-5">Pipeline value by status</h2>
                  <HorizontalBarChart
                    items={analytics.budgetBars}
                    onItemClick={(key) => jumpToStatus(key)}
                  />
                </div>
              </div>

              {/* Typology + Channel + Cities */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className={`${panelCls} p-5 sm:p-6`}>
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5] mb-5">Typology</h2>
                  <HorizontalBarChart items={analytics.typologyBars} />
                </div>

                <div className={`${panelCls} p-5 sm:p-6`}>
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5] mb-5">Contact channels</h2>
                  <InteractiveDonutChart
                    slices={analytics.channelSlices}
                    centerLabel="CHANNELS"
                    size={156}
                    thickness={22}
                  />
                </div>

                <div className={`${panelCls} p-5 sm:p-6`}>
                  <h2 className="text-[15.5px] font-semibold text-[#EFECE5] mb-5">Top cities</h2>
                  <HorizontalBarChart items={analytics.cityBars} />
                </div>
              </div>
            </>
          )}
      </main>

      <AddProjectModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={handleProjectCreated}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-3.5 py-2 bg-[#1D221F] text-[#EFECE5] border border-white/[0.12] text-xs font-medium rounded-md shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
