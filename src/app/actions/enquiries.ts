"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSession, isSupabaseConfigured } from "@/lib/auth-helpers";
import { enquirySchema, EnquiryInput } from "@/lib/validations/enquiry";
import { Enquiry, EnquiryStatus } from "@/lib/types/database";

// Persistent global in-memory store for fallback and instant updates
declare global {
  var __ld_enquiries: Enquiry[] | undefined;
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86400000).toISOString();

const defaultDemoEnquiries: Enquiry[] = [
  {
    id: "demo-enq-003",
    enquiry_number: "LD-PRJ-2026-1120",
    user_id: "demo-client-id-003",
    full_name: "Rajeshwar Rao",
    email: "rajeshwar.rao@corporategroup.in",
    phone: "+91 99887 76655",
    owns_land: true,
    land_size: 9600,
    land_unit: "sq.ft",
    site_location: "Gachibowli Financial District",
    city: "Hyderabad",
    building_type: "Commercial Building & Landmark",
    number_of_floors: 5,
    built_up_area: 18500,
    parking_requirements: "Basement stack parking for 24 cars",
    construction_style: "Modern Glass & High-Performance Glazed Curtain Wall",
    special_requirements: "Grade-A corporate floor plates, high-speed gearless elevators, LEED Gold compliance",
    estimated_budget: "₹8.0 Cr – ₹12.0 Cr",
    expected_start_date: "Q3 2026",
    expected_completion: "18 months",
    additional_notes: "Seeking full turnkey EPC contractor with in-house structural and MEP consultancy.",
    preferred_contact_method: "in_person",
    preferred_contact_time: "Anytime weekdays",
    status: "new",
    created_at: daysAgo(1),
    updated_at: daysAgo(1),
  },
  {
    id: "demo-enq-004",
    enquiry_number: "LD-PRJ-2026-1135",
    user_id: null,
    full_name: "Meenakshi Sundaram",
    email: "meenakshi.s@example.com",
    phone: "+91 94432 55671",
    owns_land: true,
    land_size: 2400,
    land_unit: "sq.ft",
    site_location: "Bagalur Road, Hosur",
    city: "Hosur",
    building_type: "Independent Duplex Residence",
    number_of_floors: 2,
    built_up_area: 3100,
    bedrooms: 4,
    bathrooms: 4,
    parking_requirements: "2 Covered bays",
    construction_style: "Warm Limestone & Timber Louvers",
    special_requirements: "Vastu-aligned entrance, central skylight atrium, rainwater harvesting tank",
    estimated_budget: "₹1.2 Cr – ₹1.8 Cr",
    expected_start_date: "Jan 2027",
    expected_completion: "11 months",
    additional_notes: "Submitted via website intake desk; eager to book a site visit this weekend.",
    preferred_contact_method: "whatsapp",
    preferred_contact_time: "Morning (9 AM – 12 PM)",
    status: "new",
    created_at: daysAgo(3),
    updated_at: daysAgo(3),
  },
  {
    id: "demo-enq-001",
    enquiry_number: "LD-PRJ-2026-1042",
    user_id: "demo-client-id-001",
    full_name: "Vikramaditya Sharma",
    email: "vikram.sharma@example.com",
    phone: "+91 98450 11223",
    alternate_phone: "+91 98450 44556",
    owns_land: true,
    land_size: 4800,
    land_unit: "sq.ft",
    site_location: "Jubilee Hills, Road No. 36",
    city: "Hyderabad",
    building_type: "Luxury Contemporary Villa",
    number_of_floors: 3,
    built_up_area: 5600,
    bedrooms: 5,
    bathrooms: 6,
    parking_requirements: "3 Covered bays + EV charger",
    construction_style: "Minimalist Architectural Concrete & Teak",
    special_requirements: "Double-height atrium, rooftop infinity plunge pool, biometric security automation",
    estimated_budget: "₹3.5 Cr – ₹5.0 Cr",
    expected_start_date: "Q2 2026",
    expected_completion: "14 months",
    additional_notes: "Requires turnkey architectural design and structural engineering under single master contract.",
    preferred_contact_method: "whatsapp",
    preferred_contact_time: "Late Afternoon (3 PM – 6 PM)",
    status: "in_progress",
    created_at: daysAgo(9),
    updated_at: daysAgo(2),
  },
  {
    id: "demo-enq-002",
    enquiry_number: "LD-PRJ-2026-1088",
    user_id: "demo-client-id-002",
    full_name: "Ananya Deshmukh",
    email: "ananya.d@example.com",
    phone: "+91 97112 88990",
    owns_land: true,
    land_size: 3200,
    land_unit: "sq.ft",
    site_location: "Koregaon Park",
    city: "Pune",
    building_type: "Independent Duplex Residence",
    number_of_floors: 2,
    built_up_area: 3800,
    bedrooms: 4,
    bathrooms: 4,
    parking_requirements: "2 Covered bays",
    construction_style: "Contemporary Tropical Courtyard",
    special_requirements: "Central landscaped courtyard, solar rooftop array, Italian marble flooring",
    estimated_budget: "₹2.0 Cr – ₹3.0 Cr",
    expected_start_date: "Immediate",
    expected_completion: "12 months",
    additional_notes: "Ready for soil testing and municipal sanction architectural drawings.",
    preferred_contact_method: "phone",
    preferred_contact_time: "Morning (10 AM – 12 PM)",
    status: "contacted",
    created_at: daysAgo(15),
    updated_at: daysAgo(4),
  },
  {
    id: "demo-enq-005",
    enquiry_number: "LD-PRJ-2026-1019",
    user_id: null,
    full_name: "Karthik Narayanan",
    email: "karthik.n@techventures.in",
    phone: "+91 98801 44120",
    owns_land: true,
    land_size: 6000,
    land_unit: "sq.ft",
    site_location: "Sarjapur Road",
    city: "Bengaluru",
    building_type: "Luxury Contemporary Villa",
    number_of_floors: 2,
    built_up_area: 5100,
    bedrooms: 5,
    bathrooms: 5,
    parking_requirements: "3 Covered bays",
    construction_style: "Tropical Modern Concrete & Brick",
    special_requirements: "Private garden deck, home theatre basement, full solar backup",
    estimated_budget: "₹4.0 Cr – ₹5.5 Cr",
    expected_start_date: "Started Sep 2026",
    expected_completion: "13 months",
    additional_notes: "Foundation and plinth beam inspection cleared; superstructure framing underway.",
    preferred_contact_method: "email",
    preferred_contact_time: "Evening (5 PM – 7 PM)",
    status: "in_progress",
    created_at: daysAgo(24),
    updated_at: daysAgo(5),
  },
  {
    id: "demo-enq-006",
    enquiry_number: "LD-PRJ-2026-0981",
    user_id: null,
    full_name: "Priya & Suresh Reddy",
    email: "suresh.reddy@example.com",
    phone: "+91 90004 22890",
    owns_land: true,
    land_size: 1800,
    land_unit: "sq.ft",
    site_location: "Sipcot Phase II, Hosur",
    city: "Hosur",
    building_type: "Independent Residence",
    number_of_floors: 2,
    built_up_area: 2650,
    bedrooms: 3,
    bathrooms: 3,
    parking_requirements: "1 Covered car bay + 2 bikes",
    construction_style: "Clean Plaster & Teak Accents",
    special_requirements: "Open kitchen, terrace pergola seating, modular wardrobes",
    estimated_budget: "₹95 L – ₹1.2 Cr",
    expected_start_date: "Completed",
    expected_completion: "10 months",
    additional_notes: "Keys handed over with final 100-point structural quality dossier.",
    preferred_contact_method: "phone",
    preferred_contact_time: "Anytime",
    status: "completed",
    created_at: daysAgo(42),
    updated_at: daysAgo(8),
  },
  {
    id: "demo-enq-007",
    enquiry_number: "LD-PRJ-2026-0944",
    user_id: null,
    full_name: "Arvind Kulkarni",
    email: "arvind.k@heritagebuild.in",
    phone: "+91 98440 77312",
    owns_land: false,
    land_size: 1200,
    land_unit: "sq.ft",
    site_location: "Denkanikottai Road, Hosur",
    city: "Hosur",
    building_type: "Land Investing / Plot Development",
    estimated_budget: "₹55 L – ₹75 L",
    expected_start_date: "Completed",
    expected_completion: "Immediate registration",
    additional_notes: "Verified DTCP-approved corner plot purchased and registered.",
    preferred_contact_method: "whatsapp",
    preferred_contact_time: "Afternoon (2 PM – 5 PM)",
    status: "completed",
    created_at: daysAgo(61),
    updated_at: daysAgo(20),
  },
  {
    id: "demo-enq-008",
    enquiry_number: "LD-PRJ-2026-0912",
    user_id: null,
    full_name: "Naveen Shetty",
    email: "naveen.shetty@example.com",
    phone: "+91 96111 33490",
    owns_land: true,
    land_size: 3600,
    land_unit: "sq.ft",
    site_location: "Whitefield",
    city: "Bengaluru",
    building_type: "Commercial Building & Landmark",
    number_of_floors: 3,
    built_up_area: 7200,
    estimated_budget: "₹3.0 Cr – ₹4.2 Cr",
    expected_start_date: "On hold",
    expected_completion: "15 months",
    additional_notes: "Client deferred project timeline to next financial year.",
    preferred_contact_method: "email",
    preferred_contact_time: "Weekdays",
    status: "closed",
    created_at: daysAgo(78),
    updated_at: daysAgo(35),
  },
];

function getGlobalEnquiries(): Enquiry[] {
  if (!globalThis.__ld_enquiries) {
    globalThis.__ld_enquiries = [...defaultDemoEnquiries];
  }
  return globalThis.__ld_enquiries;
}

export interface CreateEnquiryResult {
  success: boolean;
  error?: string;
  enquiryNumber?: string;
}

/**
 * Creates a comprehensive construction enquiry.
 */
export async function createEnquiryAction(input: EnquiryInput): Promise<CreateEnquiryResult> {
  const session = await getSession();
  if (!session?.user) {
    return {
      success: false,
      error: "You must be signed in to submit a construction enquiry.",
    };
  }

  const validated = enquirySchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || "Invalid enquiry details provided.",
    };
  }

  const data = validated.data;
  const enquiryNumber = `LD-ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.from("enquiries").insert({
        enquiry_number: enquiryNumber,
        user_id: session.user.id,
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        alternate_phone: data.alternatePhone || null,
        owns_land: data.ownsLand,
        land_size: data.landSize || null,
        land_unit: data.landUnit || "sq.ft",
        site_location: data.siteLocation,
        city: data.city,
        building_type: data.buildingType,
        number_of_floors: data.numberOfFloors || null,
        built_up_area: data.builtUpArea || null,
        bedrooms: data.bedrooms || null,
        bathrooms: data.bathrooms || null,
        parking_requirements: data.parkingRequirements || null,
        construction_style: data.constructionStyle || null,
        special_requirements: data.specialRequirements || null,
        estimated_budget: data.estimatedBudget,
        expected_start_date: data.expectedStartDate || null,
        expected_completion: data.expectedCompletion || null,
        additional_notes: data.additionalNotes || null,
        preferred_contact_method: data.preferredContactMethod,
        preferred_contact_time: data.preferredContactTime || null,
        status: "new",
      });

      if (error) {
        console.error("Supabase enquiry insertion error:", error);
        throw error;
      }

      revalidatePath("/dashboard");
      revalidatePath("/admin/dashboard");

      return {
        success: true,
        enquiryNumber,
      };
    } catch (err: unknown) {
      console.warn("Falling back to demo store due to database connection:", err);
    }
  }

  const newEnquiry: Enquiry = {
    id: `enq-${Date.now()}`,
    enquiry_number: enquiryNumber,
    user_id: session.user.id,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    alternate_phone: data.alternatePhone,
    owns_land: data.ownsLand,
    land_size: data.landSize,
    land_unit: data.landUnit,
    site_location: data.siteLocation,
    city: data.city,
    building_type: data.buildingType,
    number_of_floors: data.numberOfFloors,
    built_up_area: data.builtUpArea,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    parking_requirements: data.parkingRequirements,
    construction_style: data.constructionStyle,
    special_requirements: data.specialRequirements,
    estimated_budget: data.estimatedBudget,
    expected_start_date: data.expectedStartDate,
    expected_completion: data.expectedCompletion,
    additional_notes: data.additionalNotes,
    preferred_contact_method: data.preferredContactMethod,
    preferred_contact_time: data.preferredContactTime,
    status: "new",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const store = getGlobalEnquiries();
  store.unshift(newEnquiry);

  revalidatePath("/dashboard");
  revalidatePath("/admin/dashboard");

  return {
    success: true,
    enquiryNumber,
  };
}

export interface AdminProjectInput {
  fullName: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  ownsLand: boolean;
  landSize?: number | null;
  landUnit?: string;
  siteLocation?: string;
  city?: string;
  buildingType: string;
  numberOfFloors?: number | null;
  builtUpArea?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  parkingRequirements?: string;
  constructionStyle?: string;
  specialRequirements?: string;
  estimatedBudget?: string;
  expectedStartDate?: string;
  expectedCompletion?: string;
  additionalNotes?: string;
  preferredContactMethod?: string;
  preferredContactTime?: string;
  status: EnquiryStatus;
}

/**
 * Admin-only Server Action to manually add a new project/enquiry with full attributes.
 */
export async function createAdminProjectAction(
  input: AdminProjectInput
): Promise<{ success: boolean; enquiry?: Enquiry; error?: string }> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "Unauthorized. Administrator rights required." };
  }

  if (!input.fullName?.trim() || input.fullName.trim().length < 2) {
    return { success: false, error: "Client / project owner name is required." };
  }

  const cleanedPhone = (input.phone || "").replace(/[\s\-\(\)\+]/g, "");
  if (cleanedPhone.length < 10) {
    return { success: false, error: "Please enter a valid phone number (at least 10 digits)." };
  }

  const enquiryNumber = `LD-PRJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const row = {
    enquiry_number: enquiryNumber,
    user_id: null,
    full_name: input.fullName.trim(),
    email:
      input.email?.trim() ||
      `${input.fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || "project"}@client.in`,
    phone: input.phone.trim(),
    alternate_phone: input.alternatePhone?.trim() || null,
    owns_land: Boolean(input.ownsLand),
    land_size: input.landSize && input.landSize > 0 ? input.landSize : null,
    land_unit: input.landUnit?.trim() || "sq.ft",
    site_location: input.siteLocation?.trim() || null,
    city: input.city?.trim() || null,
    building_type: input.buildingType?.trim() || "Independent Residence",
    number_of_floors: input.numberOfFloors && input.numberOfFloors > 0 ? input.numberOfFloors : null,
    built_up_area: input.builtUpArea && input.builtUpArea > 0 ? input.builtUpArea : null,
    bedrooms: input.bedrooms && input.bedrooms > 0 ? input.bedrooms : null,
    bathrooms: input.bathrooms && input.bathrooms > 0 ? input.bathrooms : null,
    parking_requirements: input.parkingRequirements?.trim() || null,
    construction_style: input.constructionStyle?.trim() || null,
    special_requirements: input.specialRequirements?.trim() || null,
    estimated_budget: input.estimatedBudget?.trim() || null,
    expected_start_date: input.expectedStartDate?.trim() || null,
    expected_completion: input.expectedCompletion?.trim() || null,
    additional_notes: input.additionalNotes?.trim() || null,
    preferred_contact_method: input.preferredContactMethod || "phone",
    preferred_contact_time: input.preferredContactTime?.trim() || null,
    status: input.status || "new",
  };

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.from("enquiries").insert(row).select("*").single();
      if (error) throw error;
      revalidatePath("/admin/dashboard");
      return { success: true, enquiry: data as Enquiry };
    } catch (err) {
      console.error("Supabase admin project insert failed:", err);
      return {
        success: false,
        error: "Could not save project to database. Please check connection and retry.",
      };
    }
  }

  const created: Enquiry = {
    ...row,
    id: `adm-prj-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created_at: now,
    updated_at: now,
  };
  const store = getGlobalEnquiries();
  store.unshift(created);

  revalidatePath("/admin/dashboard");
  return { success: true, enquiry: created };
}

export interface PublicEnquiryInput {
  fullName: string;
  phone: string;
  buildingType: string;
  location?: string;
  visionNotes?: string;
}

/**
 * Public action for landing page visitors to register an enquiry.
 * Directly surfaces in the Admin Dashboard without requiring prior account registration.
 */
export async function submitPublicEnquiryAction(
  input: PublicEnquiryInput
): Promise<{ success: boolean; enquiryNumber?: string; error?: string }> {
  if (!input.fullName || input.fullName.trim().length < 2) {
    return {
      success: false,
      error: "Please provide your full legal or representative name.",
    };
  }

  const cleanedPhone = (input.phone || "").replace(/[\s\-\(\)\+]/g, "");
  if (cleanedPhone.length < 10) {
    return {
      success: false,
      error: "Please enter a valid phone number (at least 10 digits).",
    };
  }

  const enquiryNumber = `LD-ENQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const now = new Date().toISOString();

  const row = {
    enquiry_number: enquiryNumber,
    user_id: null,
    full_name: input.fullName.trim(),
    email: `${input.fullName.trim().toLowerCase().replace(/[^a-z0-9]/g, "") || "client"}@client.in`,
    phone: input.phone.trim(),
    owns_land: true,
    site_location: input.location?.trim() || "Consultation review",
    city: "Telangana / Karnataka",
    building_type: input.buildingType || "Bespoke Residential Architecture",
    additional_notes: input.visionNotes?.trim() || "Submitted via landing page intake desk.",
    preferred_contact_method: "phone",
    preferred_contact_time: "Immediate / Within 24 Hours",
    status: "new" as const,
  };

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.from("enquiries").insert(row);
      if (error) throw error;
    } catch (err) {
      console.error("Supabase public enquiry insert failed:", err);
      return {
        success: false,
        error: "We couldn't record your enquiry just now. Please try again, or reach us directly on WhatsApp or phone.",
      };
    }

    revalidatePath("/admin/dashboard");
    return {
      success: true,
      enquiryNumber,
    };
  }

  const newEnquiry: Enquiry = {
    ...row,
    id: `pub-enq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created_at: now,
    updated_at: now,
  };
  const store = getGlobalEnquiries();
  store.unshift(newEnquiry);

  revalidatePath("/admin/dashboard");
  revalidatePath("/");

  return {
    success: true,
    enquiryNumber,
  };
}

/**
 * Fetches latest enquiries for live polling on the admin dashboard.
 */
export async function getLatestEnquiriesAction(): Promise<Enquiry[]> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data as Enquiry[];
      }
    } catch (err) {
      console.warn("Supabase live poll failed, falling back to demo store:", err);
    }
  }

  const store = getGlobalEnquiries();
  return [...store];
}

/**
 * Fetches enquiries for the current session (Customer sees theirs, Admin sees all).
 */
export async function getEnquiriesAction(): Promise<Enquiry[]> {
  const session = await getSession();
  if (!session?.user) {
    return [];
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false });

      if (session.user.role !== "admin") {
        query = query.eq("user_id", session.user.id);
      }

      const { data, error } = await query;
      if (!error && data) {
        return data as Enquiry[];
      }
    } catch (err) {
      console.warn("Supabase fetch failed, falling back to demo store:", err);
    }
  }

  const store = getGlobalEnquiries();
  if (session.user.role === "admin") {
    return store;
  }

  return store.filter((e) => e.user_id === session.user.id || e.email === session.user.email);
}

/**
 * Updates the administrative status of an enquiry.
 */
export async function updateEnquiryStatusAction(
  enquiryId: string,
  newStatus: EnquiryStatus
): Promise<{ success: boolean; error?: string }> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return {
      success: false,
      error: "Unauthorized. Administrator rights required.",
    };
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase
        .from("enquiries")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", enquiryId);

      if (error) throw error;

      revalidatePath("/admin/dashboard");
      return { success: true };
    } catch (err: unknown) {
      console.warn("Supabase update error:", err);
    }
  }

  const store = getGlobalEnquiries();
  const target = store.find((e) => e.id === enquiryId);
  if (target) {
    target.status = newStatus;
    target.updated_at = new Date().toISOString();
  }

  revalidatePath("/admin/dashboard");
  return { success: true };
}

/**
 * Updates the estimated budget of a project/enquiry (admin-only inline edit).
 */
export async function updateEnquiryBudgetAction(
  enquiryId: string,
  estimatedBudget: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return {
      success: false,
      error: "Unauthorized. Administrator rights required.",
    };
  }

  const value = estimatedBudget.trim() || null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase
        .from("enquiries")
        .update({ estimated_budget: value, updated_at: new Date().toISOString() })
        .eq("id", enquiryId);

      if (error) throw error;

      revalidatePath("/admin/dashboard");
      return { success: true };
    } catch (err: unknown) {
      console.warn("Supabase budget update error:", err);
      return { success: false, error: "Failed to update budget in database." };
    }
  }

  const store = getGlobalEnquiries();
  const target = store.find((e) => e.id === enquiryId);
  if (target) {
    target.estimated_budget = value;
    target.updated_at = new Date().toISOString();
  }

  revalidatePath("/admin/dashboard");
  return { success: true };
}

/**
 * Updates admin notes/reminders on a project/enquiry (stored in additional_notes).
 */
export async function updateEnquiryNotesAction(
  enquiryId: string,
  notes: string
): Promise<{ success: boolean; error?: string; updatedAt?: string }> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return {
      success: false,
      error: "Unauthorized. Administrator rights required.",
    };
  }

  const value = notes.trim() || null;
  const updatedAt = new Date().toISOString();

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { error } = await supabase
        .from("enquiries")
        .update({ additional_notes: value, updated_at: updatedAt })
        .eq("id", enquiryId);

      if (error) throw error;

      revalidatePath("/admin/dashboard");
      return { success: true, updatedAt };
    } catch (err: unknown) {
      console.warn("Supabase notes update error:", err);
      return { success: false, error: "Failed to save note to database." };
    }
  }

  const store = getGlobalEnquiries();
  const target = store.find((e) => e.id === enquiryId);
  if (target) {
    target.additional_notes = value;
    target.updated_at = updatedAt;
  }

  revalidatePath("/admin/dashboard");
  return { success: true, updatedAt };
}

export interface UpdateEnquiryDetailsInput {
  fullName: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  ownsLand: boolean;
  landSize?: number | null;
  landUnit?: string;
  siteLocation?: string;
  city?: string;
  buildingType: string;
  numberOfFloors?: number | null;
  builtUpArea?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  parkingRequirements?: string;
  constructionStyle?: string;
  specialRequirements?: string;
  estimatedBudget?: string;
  expectedStartDate?: string;
  expectedCompletion?: string;
  preferredContactMethod?: string;
  preferredContactTime?: string;
}

const toPositiveOrNull = (val?: number | null): number | null => {
  if (val === undefined || val === null || !Number.isFinite(val) || val <= 0) return null;
  return val;
};

/**
 * Admin-only Server Action to edit all project/enquiry attributes from the dashboard.
 */
export async function updateEnquiryDetailsAction(
  enquiryId: string,
  input: UpdateEnquiryDetailsInput
): Promise<{ success: boolean; enquiry?: Enquiry; error?: string }> {
  const session = await getSession();
  if (!session?.user || session.user.role !== "admin") {
    return {
      success: false,
      error: "Unauthorized. Administrator rights required.",
    };
  }

  if (!input.fullName?.trim() || input.fullName.trim().length < 2) {
    return { success: false, error: "Client name must be at least 2 characters." };
  }

  const cleanedPhone = (input.phone || "").replace(/[\s\-\(\)\+]/g, "");
  if (cleanedPhone.length < 7) {
    return { success: false, error: "Please enter a valid phone number." };
  }

  const updatedAt = new Date().toISOString();
  const patch = {
    full_name: input.fullName.trim(),
    email: input.email?.trim() || "",
    phone: input.phone.trim(),
    alternate_phone: input.alternatePhone?.trim() || null,
    owns_land: Boolean(input.ownsLand),
    land_size: toPositiveOrNull(input.landSize),
    land_unit: input.landUnit?.trim() || "sq.ft",
    site_location: input.siteLocation?.trim() || null,
    city: input.city?.trim() || null,
    building_type: input.buildingType?.trim() || "Independent Residence",
    number_of_floors: toPositiveOrNull(input.numberOfFloors),
    built_up_area: toPositiveOrNull(input.builtUpArea),
    bedrooms: toPositiveOrNull(input.bedrooms),
    bathrooms: toPositiveOrNull(input.bathrooms),
    parking_requirements: input.parkingRequirements?.trim() || null,
    construction_style: input.constructionStyle?.trim() || null,
    special_requirements: input.specialRequirements?.trim() || null,
    estimated_budget: input.estimatedBudget?.trim() || null,
    expected_start_date: input.expectedStartDate?.trim() || null,
    expected_completion: input.expectedCompletion?.trim() || null,
    preferred_contact_method: input.preferredContactMethod?.trim() || "phone",
    preferred_contact_time: input.preferredContactTime?.trim() || null,
    updated_at: updatedAt,
  };

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("enquiries")
        .update(patch)
        .eq("id", enquiryId)
        .select("*")
        .single();

      if (error) throw error;

      revalidatePath("/admin/dashboard");
      return { success: true, enquiry: data as Enquiry };
    } catch (err) {
      console.error("Supabase details update failed:", err);
      return { success: false, error: "Failed to save project details to database." };
    }
  }

  const store = getGlobalEnquiries();
  const idx = store.findIndex((e) => e.id === enquiryId);
  if (idx === -1) {
    return { success: false, error: "Project not found." };
  }
  const updated: Enquiry = { ...store[idx], ...patch };
  store[idx] = updated;

  revalidatePath("/admin/dashboard");
  return { success: true, enquiry: updated };
}
