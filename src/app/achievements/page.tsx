import type { Metadata } from "next";
import { PageShell } from "@/components/pages/PageShell";
import { AchievementsSection } from "@/components/landing/AchievementsSection";

export const metadata: Metadata = {
  title: "Achievements & Milestones",
  description:
    "Completed projects, experience, homeowners served, and total built-up area by Lakshmi Builders & Developers in Hosur and Bengaluru.",
  alternates: { canonical: "/achievements" },
};

/** Warm ivory → sand → soft yellow gradient applied to the whole page so there is no seam below the header bar. */
const ACHIEVEMENTS_BG =
  "radial-gradient(ellipse 75% 55% at 15% 8%, #FFFBE3 0%, transparent 68%), radial-gradient(ellipse 68% 62% at 88% 85%, rgba(232, 194, 88, 0.6) 0%, transparent 72%), linear-gradient(160deg, #FBF2CC 0%, #F2DF9B 50%, #E5C86C 100%)";

export default function AchievementsPage() {
  return (
    <PageShell background={ACHIEVEMENTS_BG}>
      <AchievementsSection compact />
    </PageShell>
  );
}
