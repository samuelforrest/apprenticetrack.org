import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PersonalityQuestionnaire } from "@/components/tests/personality";
import { getQuestionnaire, QUESTIONNAIRES } from "@/lib/personality";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export const generateStaticParams = () => QUESTIONNAIRES.map((q) => ({ slug: q.slug }));

export async function generateMetadata({ params }: PageProps<"/personality/[slug]">): Promise<Metadata> {
  const q = getQuestionnaire((await params).slug);
  if (!q) return {};
  return {
    title: `${q.title}: free personality questionnaire practice`,
    description: `${q.description} Practise the questionnaires employers use, then see your profile across five traits. Free, no sign-up.`,
    alternates: { canonical: `/personality/${q.slug}` },
  };
}

export default async function QuestionnairePage({ params }: PageProps<"/personality/[slug]">) {
  const q = getQuestionnaire((await params).slug);
  if (!q) notFound();
  return <PersonalityQuestionnaire questionnaire={q} />;
}
