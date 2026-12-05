import { CategoryPage, categoryMetadata } from "@/components/tests/category-page";

export const metadata = categoryMetadata("numerical");

export default function NumericalReasoningPage() {
  return <CategoryPage id="numerical" />;
}
