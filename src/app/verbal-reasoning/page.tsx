import { CategoryPage, categoryMetadata } from "@/components/tests/category-page";

export const metadata = categoryMetadata("verbal");

export default function VerbalReasoningPage() {
  return <CategoryPage id="verbal" />;
}
