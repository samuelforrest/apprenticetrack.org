import type { Metadata } from "next";

import { PersonalityTaken } from "@/components/tests/personality";
import { PracticeIndex } from "@/components/tests/practice-index";
import { QUESTIONNAIRES, questionnaireMinutes } from "@/lib/personality";

export const metadata: Metadata = {
  title: "Free personality questionnaire practice",
  description:
    "Practise the work-style and personality questionnaires employers use in degree apprenticeship applications, then see your profile across five traits. Free, no sign-up.",
  alternates: { canonical: "/personality" },
};

export default function PersonalityPage() {
  return (
    <PracticeIndex
      title="Personality tests"
      description="Practise the work-style questionnaires employers use, then see your profile across five traits."
      items={QUESTIONNAIRES.map((q) => ({
        href: `/personality/${q.slug}`,
        title: q.title,
        description: q.description,
        meta: `${q.statements.length} statements · ${questionnaireMinutes(q)} min`,
        extra: <PersonalityTaken slug={q.slug} />,
      }))}
      note="Practice questionnaires with original statements. They aren't validated psychometric tests, so use the results for reflection."
    />
  );
}
