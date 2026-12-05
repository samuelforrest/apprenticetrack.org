import type { Metadata } from "next";
import { Suspense } from "react";

import { CareerCoach } from "@/components/coach/career-coach";
import { getRoles } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Free AI career coach for degree apprenticeships",
  description:
    "Mock interviews, CV feedback, application plans and help choosing roles, from the AI assistant you already use, briefed with real degree apprenticeship listings. Free.",
  alternates: { canonical: "/coach" },
};

export default function CoachPage() {
  const roles = getRoles().map((o) => ({
    id: o.id,
    title: o.title,
    company: o.company,
    level: o.level,
    salary: o.salary,
    closes: o.closes,
    locations: o.locations,
    eligibility: o.eligibility,
    qualification: o.qualification,
  }));
  return (
    // useSearchParams (a role passed from a listing) needs a Suspense boundary so the page can pre-render.
    <Suspense>
      <CareerCoach roles={roles} />
    </Suspense>
  );
}
