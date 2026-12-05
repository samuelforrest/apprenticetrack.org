import type { Metadata } from "next";

import { PersonalityQuestionnaire } from "@/components/tests/personality";

export const metadata: Metadata = {
  title: "Free personality questionnaire practice",
  description:
    "Practise the work-style and personality questionnaires employers use in degree apprenticeship applications, then see your profile across five traits. Free, no sign-up.",
  alternates: { canonical: "/tests/personality" },
};

export default function PersonalityPage() {
  return <PersonalityQuestionnaire />;
}
