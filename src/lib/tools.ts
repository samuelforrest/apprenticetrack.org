// The free tools listed on the home page.
import {
  BarChart3Icon,
  BotIcon,
  BrainIcon,
  CalendarIcon,
  BookOpenTextIcon,
  ChartColumnIcon,
  CompassIcon,
  PuzzleIcon,
  DatabaseIcon,
  FileTextIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  MailIcon,
  MessageCircleIcon,
  SearchIcon,
  TelescopeIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";

export type Tool = {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Plain <a> instead of a client-side link, for feeds and data files. */
  external?: boolean;
};

/** How the tools are grouped in the header, home page and footer. */
export type ToolGroup = { id: string; title: string; description: string; hrefs: string[] };

export const TOOL_GROUPS: ToolGroup[] = [
  { id: "find", title: "Find roles", description: "Search, compare and track every listing.", hrefs: ["/roles", "/insights", "/courses", "/deadline-calendar"] },
  { id: "apply", title: "Apply", description: "Write a strong application and rehearse the interview.", hrefs: ["/cv", "/cover-letter", "/interview", "/coach"] },
  { id: "practise", title: "Practise tests", description: "The online assessments employers use to shortlist.", hrefs: ["/situational-judgement", "/numerical-reasoning", "/verbal-reasoning", "/logical-reasoning", "/arctic-shores", "/personality"] },
  { id: "learn", title: "Learn", description: "Guides, data and AI access.", hrefs: ["/course", "/ai", "/open-data"] },
];

/** A group's tools, in the group's order. */
export const toolsIn = (group: ToolGroup): Tool[] =>
  group.hrefs.map((href) => ALL_TOOLS.find((t) => t.href === href)).filter((t): t is Tool => Boolean(t));

/** The free tools on the home page, in display order. */
export const ALL_TOOLS: Tool[] = [
  { href: "/roles", title: "Search Roles", description: "Every degree apprenticeship, with filters for sector, level and location.", icon: SearchIcon },
  { href: "/insights", title: "Salary Insights", description: "Pay by sector and level, and where the roles are.", icon: BarChart3Icon },
  { href: "/cv", title: "CV Builder", description: "Build your CV and get it scored out of 100.", icon: FileTextIcon },
  { href: "/cover-letter", title: "Cover Letter Builder", description: "Write a tailored cover letter with live checks.", icon: MailIcon },
  { href: "/coach", title: "AI Coach", description: "Mock interviews and feedback from Claude or ChatGPT.", icon: MessageCircleIcon },
  { href: "/situational-judgement", title: "Situational Tests", description: "Choose the best response to workplace scenarios.", icon: CompassIcon },
  { href: "/numerical-reasoning", title: "Numerical Reasoning Tests", description: "Percentages, ratios and data tables, against the clock.", icon: ChartColumnIcon },
  { href: "/verbal-reasoning", title: "Verbal Reasoning Tests", description: "True, false or cannot say, from short passages.", icon: BookOpenTextIcon },
  { href: "/logical-reasoning", title: "Logical Reasoning Tests", description: "Shape sequences and deductive logic.", icon: PuzzleIcon },
  { href: "/arctic-shores", title: "Arctic Shores Test", description: "Practise the game-based assessments many employers use.", icon: Gamepad2Icon },
  { href: "/personality", title: "Personality Test", description: "See how you come across on work-style questionnaires.", icon: BrainIcon },
  { href: "/interview", title: "Video Interview", description: "Answer timed questions on camera and watch back.", icon: VideoIcon },
  { href: "/courses", title: "Course Researcher", description: "What you'd learn on every degree apprenticeship course, and who's hiring for it.", icon: TelescopeIcon },
  { href: "/course", title: "Course", description: "Short lessons on every stage of applying.", icon: GraduationCapIcon },
  { href: "/ai", title: "Use with AI", description: "Connect Claude or ChatGPT to the listings.", icon: BotIcon },
  { href: "/deadline-calendar", title: "Deadline Calendar", description: "Every closing date in your calendar.", icon: CalendarIcon },
  { href: "/open-data", title: "Open Data", description: "Download every listing as CSV or JSON.", icon: DatabaseIcon },
];
