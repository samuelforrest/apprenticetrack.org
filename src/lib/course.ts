// The free course: the lessons (content/guides) in a sensible order, grouped into modules, each with a hands-on
// tool to practise with. Progress is kept in the browser (see components/course/progress.tsx).

export type Lesson = { slug: string };
export type Practice = { href: string; label: string };
export type Module = { id: string; title: string; summary: string; lessons: Lesson[]; practice: Practice[] };

export const MODULES: Module[] = [
  {
    id: "choose",
    title: "1. Is a degree apprenticeship right for you?",
    summary: "How degree apprenticeships work, how they compare with university, and how to keep both options open.",
    lessons: [
      { slug: "what-is-a-degree-apprenticeship" },
      { slug: "degree-apprenticeship-vs-university" },
      { slug: "applying-to-uni-and-apprenticeships" },
    ],
    practice: [{ href: "/roles", label: "Browse open roles and save a shortlist" }],
  },
  {
    id: "plan",
    title: "2. Plan your applications",
    summary: "When to apply, and how to explain why you want each role.",
    lessons: [{ slug: "application-timeline" }, { slug: "why-this-apprenticeship" }],
    practice: [{ href: "/saved", label: "Track your applications" }],
  },
  {
    id: "apply",
    title: "3. CVs and cover letters",
    summary: "Write a one-page CV and a cover letter that's clearly written for one employer.",
    lessons: [{ slug: "writing-a-cv" }, { slug: "cover-letters" }],
    practice: [
      { href: "/cv", label: "Build your CV and get it scored" },
      { href: "/cover-letter", label: "Write a cover letter" },
    ],
  },
  {
    id: "tests",
    title: "4. Online assessments",
    summary: "Reasoning tests, situational judgement, games and personality questionnaires.",
    lessons: [{ slug: "online-assessments" }, { slug: "personality-questionnaires" }],
    practice: [
      { href: "/situational-judgement", label: "Take a situational judgement test" },
      { href: "/numerical-reasoning", label: "Try numerical reasoning" },
      { href: "/personality", label: "Try the personality questionnaire" },
      { href: "/arctic-shores", label: "Play the assessment games" },
    ],
  },
  {
    id: "interviews",
    title: "5. Interviews and assessment centres",
    summary: "Answer competency questions with STAR, perform on camera and make the most of an assessment day.",
    lessons: [{ slug: "interview-questions-star" }, { slug: "video-interviews" }, { slug: "assessment-centres" }],
    practice: [
      { href: "/interview", label: "Practise a video interview" },
      { href: "/coach", label: "Do a mock interview with an AI coach" },
    ],
  },
];

export const COURSE_SLUGS = MODULES.flatMap((m) => m.lessons.map((l) => l.slug));

/** The lesson after this one in the course, if any. */
export function nextLesson(slug: string) {
  const i = COURSE_SLUGS.indexOf(slug);
  return i >= 0 && i < COURSE_SLUGS.length - 1 ? COURSE_SLUGS[i + 1] : null;
}
