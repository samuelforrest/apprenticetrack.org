import type { Metadata } from "next";

import { CvBuilder } from "@/components/cv/cv-builder";

export const metadata: Metadata = {
  title: "Free CV builder for degree apprenticeships",
  description:
    "Build a one-page school-leaver CV from examples for software, engineering and business roles, get it scored out of 100 with suggested rewrites, and download a PDF. Free, no sign-up, and nothing leaves your browser.",
  alternates: { canonical: "/cv" },
};

export default function CvPage() {
  return <CvBuilder />;
}
