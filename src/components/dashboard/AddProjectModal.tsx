"use client";

import React, { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus } from "lucide-react";
import type { Enquiry, EnquiryStatus } from "@/lib/types/database";
import { createAdminProjectAction } from "@/app/actions/enquiries";
import {
  BUDGET_PRESETS,
  BUILDING_TYPE_OPTIONS,
  STATUS_CONFIG,
  STATUS_ORDER,
} from "@/lib/admin/status-config";

interface AddProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (project: Enquiry) => void;
}

const inputCls =
  "w-full bg-[#0F1210] border border-white/[0.1] focus:border-[#C8AE76] text-[#EFECE5] text-sm px-3.5 py-2.5 rounded-md outline-none transition-colors placeholder:text-[#5F6762]";
const labelCls =
  "block text-[13px] font-medium text-[#A4ACA6] mb-1.5";
const groupCls =
  "rounded-lg border border-white/[0.08] bg-[#171B18] p-5 space-y-4";

export const AddProjectModal: React.FC<AddProjectModalProps> = ({
  open,
  onClose,
  onCreated,
}) => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [alternatePhone, setAlternatePhone] = useState("");
  const [buildingType, setBuildingType] = useState(BUILDING_TYPE_OPTIONS[0]);
  const [status, setStatus] = useState<EnquiryStatus>("new");
  const [ownsLand, setOwnsLand] = useState(true);
  const [landSize, setLandSize] = useState("");
  const [landUnit, setLandUnit] = useState("sq.ft");
  const [siteLocation, setSiteLocation] = useState("");
  const [city, setCity] = useState("Hosur");
  const [numberOfFloors, setNumberOfFloors] = useState("");
  const [builtUpArea, setBuiltUpArea] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [parkingRequirements, setParkingRequirements] = useState("");
  const [constructionStyle, setConstructionStyle] = useState("");
  const [estimatedBudget, setEstimatedBudget] = useState("");
  const [expectedStartDate, setExpectedStartDate] = useState("");
  const [expectedCompletion, setExpectedCompletion] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState("phone");
  const [preferredContactTime, setPreferredContactTime] = useState("");
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const resetForm = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setAlternatePhone("");
    setBuildingType(BUILDING_TYPE_OPTIONS[0]);
    setStatus("new");
    setOwnsLand(true);
    setLandSize("");
    setLandUnit("sq.ft");
    setSiteLocation("");
    setCity("Hosur");
    setNumberOfFloors("");
    setBuiltUpArea("");
    setBedrooms("");
    setBathrooms("");
    setParkingRequirements("");
    setConstructionStyle("");
    setEstimatedBudget("");
    setExpectedStartDate("");
    setExpectedCompletion("");
    setPreferredContactMethod("phone");
    setPreferredContactTime("");
    setSpecialRequirements("");
    setAdditionalNotes("");
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter the client or project owner name.");
      return;
    }
    if (phone.replace(/[\s\-\(\)\+]/g, "").length < 10) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    startTransition(async () => {
      const res = await createAdminProjectAction({
        fullName,
        phone,
        email,
        alternatePhone,
        ownsLand,
        landSize: landSize ? Number(landSize) : null,
        landUnit,
        siteLocation,
        city,
        buildingType,
        numberOfFloors: numberOfFloors ? Number(numberOfFloors) : null,
        builtUpArea: builtUpArea ? Number(builtUpArea) : null,
        bedrooms: bedrooms ? Number(bedrooms) : null,
        bathrooms: bathrooms ? Number(bathrooms) : null,
        parkingRequirements,
        constructionStyle,
        specialRequirements,
        estimatedBudget,
        expectedStartDate,
        expectedCompletion,
        additionalNotes,
        preferredContactMethod,
        preferredContactTime,
        status,
      });

      if (res.success && res.enquiry) {
        onCreated(res.enquiry);
        resetForm();
        onClose();
      } else {
        setError(res.error || "Could not create project. Please try again.");
      }
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-project-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
            className="relative z-10 w-full max-w-2xl h-full bg-[#111412] border-l border-white/[0.08] shadow-2xl flex flex-col text-[#EFECE5]"
          >
            <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between bg-[#131614]">
              <div>
                <h2 id="add-project-title" className="text-xl font-semibold tracking-tight text-[#EFECE5]">
                  New Project
                </h2>
                <p className="text-[13.5px] text-[#8E9690] mt-0.5">
                  Add a project directly to the registry and analytics pipeline.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-md border border-white/[0.08] hover:bg-white/[0.06] flex items-center justify-center text-[#9BA39D] hover:text-[#EFECE5] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {error && (
                <div className="p-3 bg-[#EF4444]/12 border border-[#EF4444]/30 text-[#FCA5A5] text-xs rounded-md">
                  {error}
                </div>
              )}

              <div className={groupCls}>
                <h3 className="text-sm font-semibold text-[#EFECE5]">Client &amp; Status</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Client / owner name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Arjun Mehta"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Primary phone *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98450 12345"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Email address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@example.com"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Alternate phone</label>
                    <input
                      type="tel"
                      value={alternatePhone}
                      onChange={(e) => setAlternatePhone(e.target.value)}
                      placeholder="Optional"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Initial status</label>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {STATUS_ORDER.map((st) => {
                      const cfg = STATUS_CONFIG[st];
                      const active = status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatus(st)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                            active
                              ? cfg.activeBtn
                              : `bg-[#0F1210] text-[#9BA39D] border-white/[0.08] ${cfg.hoverBtn}`
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.indicator}`} />
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className={groupCls}>
                <h3 className="text-sm font-semibold text-[#EFECE5]">Site &amp; Typology</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Project typology</label>
                    <select
                      value={buildingType}
                      onChange={(e) => setBuildingType(e.target.value)}
                      className={`${inputCls} [color-scheme:dark]`}
                    >
                      {BUILDING_TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Site location</label>
                    <input
                      type="text"
                      value={siteLocation}
                      onChange={(e) => setSiteLocation(e.target.value)}
                      placeholder="e.g., Bagalur Road"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Hosur"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className={labelCls}>Land size</label>
                      <input
                        type="number"
                        min="0"
                        value={landSize}
                        onChange={(e) => setLandSize(e.target.value)}
                        placeholder="2400"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Unit</label>
                      <select
                        value={landUnit}
                        onChange={(e) => setLandUnit(e.target.value)}
                        className={`${inputCls} [color-scheme:dark]`}
                      >
                        <option value="sq.ft">sq.ft</option>
                        <option value="sq.yd">sq.yd</option>
                        <option value="cents">cents</option>
                        <option value="acres">acres</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-xs text-[#D4D2CA] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={ownsLand}
                        onChange={(e) => setOwnsLand(e.target.checked)}
                        className="w-4 h-4 accent-[#3EA668]"
                      />
                      <span>Client already owns land</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className={groupCls}>
                <h3 className="text-sm font-semibold text-[#EFECE5]">Specs, Budget &amp; Notes</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className={labelCls}>Built-up (sq.ft)</label>
                    <input
                      type="number"
                      min="0"
                      value={builtUpArea}
                      onChange={(e) => setBuiltUpArea(e.target.value)}
                      placeholder="3200"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Floors</label>
                    <input
                      type="number"
                      min="0"
                      value={numberOfFloors}
                      onChange={(e) => setNumberOfFloors(e.target.value)}
                      placeholder="2"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bedrooms</label>
                    <input
                      type="number"
                      min="0"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      placeholder="4"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bathrooms</label>
                    <input
                      type="number"
                      min="0"
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      placeholder="4"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Estimated budget</label>
                  <input
                    type="text"
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    placeholder="e.g., ₹2.0 Cr – ₹3.0 Cr"
                    className={inputCls}
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {BUDGET_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setEstimatedBudget(preset)}
                        className={`px-2 py-1 text-[11px] rounded-md border cursor-pointer transition-colors ${
                          estimatedBudget === preset
                            ? "bg-[#C8AE76]/20 text-[#EFECE5] border-[#C8AE76]/50"
                            : "bg-[#0F1210] text-[#7D857F] border-white/[0.08] hover:text-[#EFECE5]"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelCls}>Construction style</label>
                    <input
                      type="text"
                      value={constructionStyle}
                      onChange={(e) => setConstructionStyle(e.target.value)}
                      placeholder="e.g., Modern Concrete & Teak"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Parking</label>
                    <input
                      type="text"
                      value={parkingRequirements}
                      onChange={(e) => setParkingRequirements(e.target.value)}
                      placeholder="e.g., 2 Covered bays"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Expected start</label>
                    <input
                      type="text"
                      value={expectedStartDate}
                      onChange={(e) => setExpectedStartDate(e.target.value)}
                      placeholder="e.g., Q1 2027"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Expected completion</label>
                    <input
                      type="text"
                      value={expectedCompletion}
                      onChange={(e) => setExpectedCompletion(e.target.value)}
                      placeholder="e.g., 12 months"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Preferred channel</label>
                    <select
                      value={preferredContactMethod}
                      onChange={(e) => setPreferredContactMethod(e.target.value)}
                      className={`${inputCls} [color-scheme:dark]`}
                    >
                      <option value="whatsapp">WhatsApp</option>
                      <option value="phone">Phone</option>
                      <option value="email">Email</option>
                      <option value="in_person">In Person</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Preferred time</label>
                    <input
                      type="text"
                      value={preferredContactTime}
                      onChange={(e) => setPreferredContactTime(e.target.value)}
                      placeholder="e.g., Morning (10 AM – 12 PM)"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Special requirements</label>
                  <textarea
                    rows={2}
                    value={specialRequirements}
                    onChange={(e) => setSpecialRequirements(e.target.value)}
                    placeholder="Pool, skylight, solar, Vastu preferences..."
                    className={`${inputCls} resize-none`}
                  />
                </div>
                <div>
                  <label className={labelCls}>Admin notes / reminders</label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="Follow-up reminders, internal remarks..."
                    className={`${inputCls} resize-none`}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 pb-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium border border-white/[0.1] text-[#9BA39D] hover:text-[#EFECE5] hover:bg-white/[0.04] rounded-md cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#EFECE5] hover:bg-white text-[#0D0F0E] rounded-md cursor-pointer transition-colors disabled:opacity-60"
                >
                  {isPending ? (
                    <span>Saving…</span>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create Project</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
