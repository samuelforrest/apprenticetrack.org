import type { Metadata } from "next";

import { TestPage, testMetadata, testStaticParams } from "@/components/tests/category-page";

// Anything not pre-rendered is a real 404, not a soft one.
export const dynamicParams = false;

export const generateStaticParams = () => testStaticParams("logical");

export async function generateMetadata({ params }: PageProps<"/logical-reasoning/[test]">): Promise<Metadata> {
  return testMetadata("logical", (await params).test);
}

export default async function LogicalReasoningTestPage({ params }: PageProps<"/logical-reasoning/[test]">) {
  return <TestPage id="logical" sub={(await params).test} />;
}
