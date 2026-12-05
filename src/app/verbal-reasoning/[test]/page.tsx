import type { Metadata } from "next";

import { TestPage, testMetadata, testStaticParams } from "@/components/tests/category-page";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export const generateStaticParams = () => testStaticParams("verbal");

export async function generateMetadata({ params }: PageProps<"/verbal-reasoning/[test]">): Promise<Metadata> {
  return testMetadata("verbal", (await params).test);
}

export default async function VerbalReasoningTestPage({ params }: PageProps<"/verbal-reasoning/[test]">) {
  return <TestPage id="verbal" sub={(await params).test} />;
}
