import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { AdminLoginForm } from "@/components/auth/AdminLoginForm";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivateAdminLoginPage() {
  return (
    <div className={plexSans.className}>
      <AdminLoginForm />
    </div>
  );
}
