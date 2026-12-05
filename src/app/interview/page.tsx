import type { Metadata } from "next";

import { InterviewPractice } from "@/components/interview/interview-practice";

export const metadata: Metadata = {
  title: "Free video interview practice",
  description:
    "Practise one-way video interviews for degree apprenticeships: timed questions on camera, a transcript of every answer and instant feedback on structure and delivery. Free, no sign-up, nothing uploaded.",
  alternates: { canonical: "/interview" },
};

export default function InterviewPage() {
  return <InterviewPractice />;
}
