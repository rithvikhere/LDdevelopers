import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { getSession } from "@/lib/auth-helpers";
import { getEnquiriesAction } from "@/app/actions/enquiries";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin Console",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session?.user || session.user.role !== "admin") {
    notFound();
  }

  const enquiries = await getEnquiriesAction();

  return (
    <div
      className={`${plexSans.variable} ${plexMono.variable} [font-family:var(--font-plex-sans),ui-sans-serif,system-ui,sans-serif] [&_.font-mono]:[font-family:var(--font-plex-mono),ui-monospace,monospace]`}
    >
      <AdminDashboardClient
        initialEnquiries={enquiries}
        adminName={session.user.fullName}
        adminEmail={session.user.email}
      />
    </div>
  );
}
