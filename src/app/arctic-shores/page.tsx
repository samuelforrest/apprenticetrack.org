import type { Metadata } from "next";

import { BestScore } from "@/components/tests/best-score";
import { PracticeIndex } from "@/components/tests/practice-index";
import { FULL_RUN, GAMES, progressKey } from "@/lib/games";

export const metadata: Metadata = {
  title: "Arctic Shores practice: free game-based assessment practice",
  description:
    "Free practice for game-based assessments like Arctic Shores: balloon risk, arrows, tile sequence, faces, code lock, tickets and more. No sign-up.",
  alternates: { canonical: "/arctic-shores" },
};

export default function GamesPage() {
  const fullMinutes = FULL_RUN.reduce((sum, slug) => sum + (GAMES.find((g) => g.slug === slug)?.minutes ?? 0), 0);
  return (
    <PracticeIndex
      title="Arctic Shores practice"
      description="Practise every common game-based assessment task, one at a time or as a full run."
      items={[
        {
          href: "/arctic-shores/full",
          title: "Full assessment",
          description: `${FULL_RUN.length} tasks back to back, with a summary at the end.`,
          meta: `${fullMinutes} min`,
          featured: true,
        },
        ...GAMES.map((g) => ({
          href: g.href ?? `/arctic-shores/${g.slug}`,
          title: g.title,
          description: g.description,
          meta: `${g.minutes} min`,
          extra: g.href ? undefined : <BestScore slug={progressKey(g.slug)} />,
        })),
      ]}
      note="Original practice tasks, not made by or endorsed by Arctic Shores or any other provider. Real games look and score differently."
    />
  );
}
