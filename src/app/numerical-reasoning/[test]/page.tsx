import type { Metadata } from "next";

import { TestPage, testMetadata, testStaticParams } from "@/components/tests/category-page";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export const generateStaticParams = () => testStaticParams("numerical");

export async function generateMetadata({ params }: PageProps<"/numerical-reasoning/[test]">): Promise<Metadata> {
  return testMetadata("numerical", (await params).test);
}

export default async function NumericalReasoningTestPage({ params }: PageProps<"/numerical-reasoning/[test]">) {
  return <TestPage id="numerical" sub={(await params).test} />;
}
