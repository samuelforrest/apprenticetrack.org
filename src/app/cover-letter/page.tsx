import type { Metadata } from "next";
import { Suspense } from "react";

import { CoverLetterBuilder } from "@/components/cover-letter/cover-letter-builder";
import { getRoles } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Free cover letter builder for degree apprenticeships",
  description:
    "Write a tailored degree apprenticeship cover letter paragraph by paragraph, with guidance and live checks, then download a PDF. Free, no sign-up, nothing leaves your browser.",
  alternates: { canonical: "/cover-letter" },
};

export default function CoverLetterPage() {
  const roles = getRoles().map((o) => ({ id: o.id, title: o.title, company: o.company }));
  return (
    // useSearchParams (a role passed from a listing) needs a Suspense boundary so the page can pre-render.
    <Suspense>
      <CoverLetterBuilder roles={roles} />
    </Suspense>
  );
}
