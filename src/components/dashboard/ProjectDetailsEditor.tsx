"use client";

import React, { useState, useTransition } from "react";
import { Check, Pencil, X } from "lucide-react";
import type { Enquiry } from "@/lib/types/database";
import { updateEnquiryDetailsAction } from "@/app/actions/enquiries";
import { BUDGET_PRESETS, BUILDING_TYPE_OPTIONS } from "@/lib/admin/status-config";

interface ProjectDetailsEditorProps {
  enquiry: Enquiry;
  editing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaved: (updated: Enquiry) => void;
}

const inputCls =
  "w-full bg-[#0F1210] border border-white/[0.1] focus:border-[#C8AE76] text-[#EFECE5] text-[13px] px-2.5 py-1.5 rounded-md outline-none transition-colors placeholder:text-[#5F6762]";
const labelCls = "block text-xs text-[#7D857F] mb-1";

export const ProjectDetailsEditor: React.FC<ProjectDetailsEditorProps> = ({
  enquiry,
  editing,
  onStartEdit,
  onCancelEdit,
  onSaved,
}) => {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [fullName, setFullName] = useState(enquiry.full_name);
  const [phone, setPhone] = useState(enquiry.phone);
  const [alternatePhone, setAlternatePhone] = useState(enquiry.alternate_phone || "");
  const [email, setEmail] = useState(enquiry.email);
  const [buildingType, setBuildingType] = useState(enquiry.building_type);
  const [ownsLand, setOwnsLand] = useState(enquiry.owns_land);
  const [landSize, setLandSize] = useState(enquiry.land_size ? String(enquiry.land_size) : "");
  const [landUnit, setLandUnit] = useState(enquiry.land_unit || "sq.ft");
  const [siteLocation, setSiteLocation] = useState(enquiry.site_location || "");
  const [city, setCity] = useState(enquiry.city || "");
  const [constructionStyle, setConstructionStyle] = useState(enquiry.construction_style || "");
  const [builtUpArea, setBuiltUpArea] = useState(
    enquiry.built_up_area ? String(enquiry.built_up_area) : ""
  );
  const [numberOfFloors, setNumberOfFloors] = useState(
    enquiry.number_of_floors ? String(enquiry.number_of_floors) : ""
  );
  const [bedrooms, setBedrooms] = useState(enquiry.bedrooms ? String(enquiry.bedrooms) : "");
  const [bathrooms, setBathrooms] = useState(enquiry.bathrooms ? String(enquiry.bathrooms) : "");
  const [parkingRequirements, setParkingRequirements] = useState(
    enquiry.parking_requirements || ""
  );
  const [preferredContactMethod, setPreferredContactMethod] = useState(
    enquiry.preferred_contact_method || "phone"
  );
  const [preferredContactTime, setPreferredContactTime] = useState(
    enquiry.preferred_contact_time || ""
  );
  const [expectedStartDate, setExpectedStartDate] = useState(enquiry.expected_start_date || "");
  const [expectedCompletion, setExpectedCompletion] = useState(enquiry.expected_completion || "");
  const [estimatedBudget, setEstimatedBudget] = useState(enquiry.estimated_budget || "");
  const [specialRequirements, setSpecialRequirements] = useState(
    enquiry.special_requirements || ""
  );

  const openEditor = () => {
    setFullName(enquiry.full_name);
    setPhone(enquiry.phone);
    setAlternatePhone(enquiry.alternate_phone || "");
    setEmail(enquiry.email);
    setBuildingType(enquiry.building_type);
    setOwnsLand(enquiry.owns_land);
    setLandSize(enquiry.land_size ? String(enquiry.land_size) : "");
    setLandUnit(enquiry.land_unit || "sq.ft");
    setSiteLocation(enquiry.site_location || "");
    setCity(enquiry.city || "");
    setConstructionStyle(enquiry.construction_style || "");
    setBuiltUpArea(enquiry.built_up_area ? String(enquiry.built_up_area) : "");
    setNumberOfFloors(enquiry.number_of_floors ? String(enquiry.number_of_floors) : "");
    setBedrooms(enquiry.bedrooms ? String(enquiry.bedrooms) : "");
    setBathrooms(enquiry.bathrooms ? String(enquiry.bathrooms) : "");
    setParkingRequirements(enquiry.parking_requirements || "");
    setPreferredContactMethod(enquiry.preferred_contact_method || "phone");
    setPreferredContactTime(enquiry.preferred_contact_time || "");
    setExpectedStartDate(enquiry.expected_start_date || "");
    setExpectedCompletion(enquiry.expected_completion || "");
    setEstimatedBudget(enquiry.estimated_budget || "");
    setSpecialRequirements(enquiry.special_requirements || "");
    setError(null);
    onStartEdit();
  };

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Client name must be at least 2 characters.");
      return;
    }
    if (phone.replace(/[\s\-\(\)\+]/g, "").length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    startTransition(async () => {
      const res = await updateEnquiryDetailsAction(enquiry.id, {
        fullName,
        email,
        phone,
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
        preferredContactMethod,
        preferredContactTime,
      });

      if (res.success && res.enquiry) {
        onSaved(res.enquiry);
      } else {
        setError(res.error || "Failed to save project details.");
      }
    });
  };

  const typologyOptions = BUILDING_TYPE_OPTIONS.includes(buildingType)
    ? BUILDING_TYPE_OPTIONS
    : [buildingType, ...BUILDING_TYPE_OPTIONS];

  if (!editing) {
    return (
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xs text-[#7D857F]">Reference ID</span>
            <span className="text-[13.5px] font-mono font-medium text-[#EFECE5]">
              {enquiry.enquiry_number}
            </span>
          </div>
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/[0.1] bg-[#171B18] hover:border-[#C8AE76]/50 hover:text-[#C8AE76] text-xs font-medium text-[#E0DDD5] cursor-pointer transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit details</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 pb-4 border-b border-white/[0.07]">
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Client</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">{enquiry.full_name}</span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Phone</span>
            <a
              href={`tel:${enquiry.phone}`}
              className="text-[13.5px] font-mono text-[#93C5FD] hover:underline"
            >
              {enquiry.phone}
            </a>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Email</span>
            <a
              href={`mailto:${enquiry.email}`}
              className="text-[13.5px] text-[#E0DDD5] hover:text-[#EFECE5] hover:underline break-all"
            >
              {enquiry.email || "—"}
            </a>
          </div>

          <div className="col-span-2">
            <span className="block text-xs text-[#7D857F] mb-0.5">Site Address / Area</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {[enquiry.site_location, enquiry.city].filter(Boolean).join(", ") || "Pending"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Style</span>
            <span className="text-[13.5px] text-[#EFECE5]">
              {enquiry.construction_style || "—"}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Built-up</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.built_up_area
                ? `${enquiry.built_up_area.toLocaleString("en-IN")} sq.ft`
                : "—"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Floors</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.number_of_floors ?? "—"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Beds / Baths</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {`${enquiry.bedrooms ?? "—"} / ${enquiry.bathrooms ?? "—"}`}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Parking</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.parking_requirements || "—"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Preferred</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5] capitalize">
              {enquiry.preferred_contact_method || "phone"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Best time</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.preferred_contact_time || "—"}
            </span>
          </div>

          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Plot / Land</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.land_size
                ? `${enquiry.land_size.toLocaleString("en-IN")} ${enquiry.land_unit || "sq.ft"}`
                : "—"}{" "}
              <span className={enquiry.owns_land ? "text-[#4ADE80]/90" : "text-[#FBBF24]/90"}>
                · {enquiry.owns_land ? "Owns land" : "Needs plot"}
              </span>
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Expected Start</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.expected_start_date || "—"}
            </span>
          </div>
          <div>
            <span className="block text-xs text-[#7D857F] mb-0.5">Timeline</span>
            <span className="text-[13.5px] font-medium text-[#EFECE5]">
              {enquiry.expected_completion || "—"}
            </span>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#8E9690] mb-1">
            Client requirements
          </span>
          <p className="text-[13.5px] text-[#E0DDD5] leading-relaxed">
            {enquiry.special_requirements || "None specified."}
            {enquiry.alternate_phone ? ` · Alt: ${enquiry.alternate_phone}` : ""}
          </p>
        </div>
      </div>
    );
  }

  const budgetListId = `budget-presets-${enquiry.id}`;

  return (
    <form
      onSubmit={handleSave}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onCancelEdit();
        } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          handleSave();
        }
      }}
      className="lg:col-span-7 space-y-4 rounded-lg border border-[#C8AE76]/30 bg-[#151816] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#C8AE76]">
            Editing project
          </span>
          <span className="text-xs font-mono text-[#7D857F]">{enquiry.enquiry_number}</span>
        </div>
        <button
          type="button"
          onClick={onCancelEdit}
          aria-label="Cancel editing"
          className="inline-flex items-center gap-1 text-xs text-[#9BA39D] hover:text-[#EFECE5] cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
      </div>

      {error && (
        <div className="p-2.5 rounded-md border border-[#EF4444]/35 bg-[#EF4444]/12 text-xs text-[#FCA5A5]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Client name *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Phone *</label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@example.com"
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Project typology</label>
          <select
            value={buildingType}
            onChange={(e) => setBuildingType(e.target.value)}
            className={`${inputCls} [color-scheme:dark]`}
          >
            {typologyOptions.map((opt) => (
              <option key={opt} value={opt} className="bg-[#171B18] text-[#EFECE5]">
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Alt phone</label>
          <input
            type="tel"
            value={alternatePhone}
            onChange={(e) => setAlternatePhone(e.target.value)}
            placeholder="Optional"
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelCls}>Site location / address</label>
          <input
            type="text"
            value={siteLocation}
            onChange={(e) => setSiteLocation(e.target.value)}
            placeholder="e.g., Bagalur Road, Plot 14"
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

        <div>
          <label className={labelCls}>Land ownership</label>
          <select
            value={ownsLand ? "yes" : "no"}
            onChange={(e) => setOwnsLand(e.target.value === "yes")}
            className={`${inputCls} [color-scheme:dark]`}
          >
            <option value="yes" className="bg-[#171B18] text-[#EFECE5]">
              Owns land
            </option>
            <option value="no" className="bg-[#171B18] text-[#EFECE5]">
              Needs plot
            </option>
          </select>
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
              className={`${inputCls} [color-scheme:dark] px-1.5`}
            >
              <option value="sq.ft">sq.ft</option>
              <option value="sq.yd">sq.yd</option>
              <option value="cents">cents</option>
              <option value="acres">acres</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Style</label>
          <input
            type="text"
            value={constructionStyle}
            onChange={(e) => setConstructionStyle(e.target.value)}
            placeholder="e.g., Modern Concrete"
            className={inputCls}
          />
        </div>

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
        <div className="grid grid-cols-3 gap-2">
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
            <label className={labelCls}>Beds</label>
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
            <label className={labelCls}>Baths</label>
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
          <label className={labelCls}>Preferred contact</label>
          <select
            value={preferredContactMethod}
            onChange={(e) => setPreferredContactMethod(e.target.value)}
            className={`${inputCls} [color-scheme:dark]`}
          >
            <option value="phone" className="bg-[#171B18] text-[#EFECE5]">
              Phone
            </option>
            <option value="whatsapp" className="bg-[#171B18] text-[#EFECE5]">
              WhatsApp
            </option>
            <option value="email" className="bg-[#171B18] text-[#EFECE5]">
              Email
            </option>
            <option value="in_person" className="bg-[#171B18] text-[#EFECE5]">
              In-Person
            </option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Best time</label>
          <input
            type="text"
            value={preferredContactTime}
            onChange={(e) => setPreferredContactTime(e.target.value)}
            placeholder="e.g., Morning (9–12)"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Est. budget</label>
          <input
            type="text"
            list={budgetListId}
            value={estimatedBudget}
            onChange={(e) => setEstimatedBudget(e.target.value)}
            placeholder="e.g., ₹2.0 Cr – ₹3.0 Cr"
            className={inputCls}
          />
          <datalist id={budgetListId}>
            {BUDGET_PRESETS.map((preset) => (
              <option key={preset} value={preset} />
            ))}
          </datalist>
        </div>

        <div>
          <label className={labelCls}>Expected start</label>
          <input
            type="text"
            value={expectedStartDate}
            onChange={(e) => setExpectedStartDate(e.target.value)}
            placeholder="e.g., Q2 2027"
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>Expected timeline / completion</label>
          <input
            type="text"
            value={expectedCompletion}
            onChange={(e) => setExpectedCompletion(e.target.value)}
            placeholder="e.g., 12 months"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Client requirements</label>
        <textarea
          rows={2}
          value={specialRequirements}
          onChange={(e) => setSpecialRequirements(e.target.value)}
          placeholder="Vastu, courtyard, solar, elevators, custom specs…"
          className={`${inputCls} resize-none`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <span className="text-xs text-[#7D857F]">Ctrl + Enter to save · Esc to cancel</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-3 py-1.5 rounded-md border border-white/[0.1] text-xs font-medium text-[#A4ACA6] hover:text-[#EFECE5] hover:bg-white/[0.04] cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#3EA668] hover:bg-[#49B875] disabled:opacity-50 text-[#0D0F0E] text-xs font-semibold cursor-pointer transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isPending ? "Saving…" : "Save details"}</span>
          </button>
        </div>
      </div>
    </form>
  );
};
