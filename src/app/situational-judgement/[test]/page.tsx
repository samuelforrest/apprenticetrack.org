import type { Metadata } from "next";

import { TestPage, testMetadata, testStaticParams } from "@/components/tests/category-page";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export const generateStaticParams = () => testStaticParams("situational");

export async function generateMetadata({ params }: PageProps<"/situational-judgement/[test]">): Promise<Metadata> {
  return testMetadata("situational", (await params).test);
}

export default async function SituationalJudgementTestPage({ params }: PageProps<"/situational-judgement/[test]">) {
  return <TestPage id="situational" sub={(await params).test} />;
}
