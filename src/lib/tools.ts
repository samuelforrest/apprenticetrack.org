// The free application tools, shared by the home page and /tools so both list the same things.
import {
  BookmarkIcon,
  BrainIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  MailIcon,
  MessageCircleIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";

export type Tool = { href: string; title: string; description: string; icon: LucideIcon };

export const TOOLS: Tool[] = [
  { href: "/cv", title: "CV builder and CV check", description: "Start from an example for your route, choose a layout, and get your CV scored out of 100 with suggested rewrites.", icon: FileTextIcon },
  { href: "/cover-letter", title: "Cover letter builder", description: "Write a tailored cover letter paragraph by paragraph, with guidance and live checks.", icon: MailIcon },
  { href: "/tests", title: "Practice tests", description: "Situational judgement, numerical, verbal and logical reasoning, with an explanation for every answer.", icon: ClipboardCheckIcon },
  { href: "/tests/games", title: "Assessment games", description: "Practise game-based assessments like Arctic Shores: risk, memory, attention and reasoning.", icon: Gamepad2Icon },
  { href: "/tests/personality", title: "Personality questionnaire", description: "Practise the work-style questionnaires employers use, and see your profile across five traits.", icon: BrainIcon },
  { href: "/interview", title: "Video interview practice", description: "Answer timed questions on camera, then watch back with a transcript and instant feedback.", icon: VideoIcon },
  { href: "/coach", title: "AI career coach", description: "Mock interviews, CV feedback and application plans from Claude or ChatGPT, briefed with real listings.", icon: MessageCircleIcon },
  { href: "/saved", title: "Application tracker", description: "Save roles and track each application from first draft to offer, with notes.", icon: BookmarkIcon },
];

export const COURSE_TOOL: Tool = {
  href: "/course",
  title: "The course",
  description: "Short lessons on every stage of applying, in order, with your progress saved.",
  icon: GraduationCapIcon,
};
