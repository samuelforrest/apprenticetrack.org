import type { Metadata } from "next";

import { CourseResearcher } from "@/components/courses/course-researcher";
import { PageHeader, PageShell } from "@/components/site/page-header";
import { formatMonths, getStandardSummaries } from "@/lib/standards";

export const metadata: Metadata = {
  title: "Course Researcher: every degree apprenticeship course",
  description:
    "Research every Level 6 and 7 degree apprenticeship course: what you'd learn, the skills you'd build, specialisms, job titles, length, and which employers and universities offer it.",
  alternates: { canonical: "/courses", types: { "text/markdown": "/courses.md" } },
};

export default function CoursesPage() {
  const courses = getStandardSummaries().map((c) => ({ ...c, duration: formatMonths(c.durationMonths) }));
  return (
    <PageShell>
      <PageHeader
        title="Course Researcher"
        description={`Every degree apprenticeship follows an official course. Explore all ${courses.length} at Level 6 and 7: what you'd learn, the jobs they lead to, and who's hiring for each one.`}
      />
      <CourseResearcher courses={courses} />
      <p className="text-center text-xs text-muted-foreground">
        Course content from{" "}
        <a href="https://skillsengland.education.gov.uk/apprenticeships" target="_blank" rel="noopener noreferrer" className="underline">
          Skills England
        </a>
        , under the{" "}
        <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener noreferrer" className="underline">
          Open Government Licence
        </a>
        . Roles are matched to courses automatically from each listing.
      </p>
    </PageShell>
  );
}
