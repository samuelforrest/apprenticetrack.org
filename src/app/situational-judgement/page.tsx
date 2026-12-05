import { CategoryPage, categoryMetadata } from "@/components/tests/category-page";

export const metadata = categoryMetadata("situational");

export default function SituationalJudgementPage() {
  return <CategoryPage id="situational" />;
}
