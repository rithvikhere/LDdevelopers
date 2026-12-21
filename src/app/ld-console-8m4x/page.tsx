import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";

export const metadata: Metadata = {
  title: "Studio Console",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivateAdminLoginPage() {
  return <AdminLoginForm />;
}
