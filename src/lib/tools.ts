// Everything beyond the role directory lives on /tools; the page and the header both read from here.
import {
  BarChart3Icon,
  BookmarkIcon,
  BotIcon,
  BrainIcon,
  Building2Icon,
  CalendarIcon,
  BookOpenTextIcon,
  ChartColumnIcon,
  CompassIcon,
  PuzzleIcon,
  DatabaseIcon,
  FileTextIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  LandmarkIcon,
  MailIcon,
  MessageCircleIcon,
  RssIcon,
  SparklesIcon,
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


export const HUBS: Tool[] = [
  { href: "/employers", title: "Company hub", description: "Every employer, with fact files and roles.", icon: Building2Icon },
  { href: "/universities", title: "University hub", description: "Roles by the university you'd study with.", icon: LandmarkIcon },
  { href: "/insights", title: "Salaries and trends", description: "Pay by sector and level, and where the roles are.", icon: BarChart3Icon },
  { href: "/recent", title: "Recently added", description: "The newest listings.", icon: SparklesIcon },
];

export const TOOLS: Tool[] = [
  { href: "/cv", title: "CV builder and CV check", description: "Build your CV and get it scored out of 100.", icon: FileTextIcon },
  { href: "/cover-letter", title: "Cover letter builder", description: "Write a tailored cover letter with live checks.", icon: MailIcon },
  { href: "/saved", title: "Application tracker", description: "Track each application from draft to offer.", icon: BookmarkIcon },
  { href: "/coach", title: "AI career coach", description: "Mock interviews and feedback from Claude or ChatGPT.", icon: MessageCircleIcon },
];

export const PRACTICE: Tool[] = [
  { href: "/situational-judgement", title: "Situational judgement tests", description: "Choose the best response to workplace scenarios.", icon: CompassIcon },
  { href: "/numerical-reasoning", title: "Numerical reasoning tests", description: "Percentages, ratios and data tables, against the clock.", icon: ChartColumnIcon },
  { href: "/verbal-reasoning", title: "Verbal reasoning tests", description: "True, false or cannot say, from short passages.", icon: BookOpenTextIcon },
  { href: "/logical-reasoning", title: "Logical reasoning tests", description: "Shape sequences and deductive logic.", icon: PuzzleIcon },
  { href: "/arctic-shores", title: "Arctic Shores practice", description: "Practise the game-based assessments many employers use.", icon: Gamepad2Icon },
  { href: "/personality", title: "Personality questionnaire", description: "See how you come across on work-style questionnaires.", icon: BrainIcon },
  { href: "/interview", title: "Video interview practice", description: "Answer timed questions on camera and watch back.", icon: VideoIcon },
];

export const COURSE_TOOL: Tool = {
  href: "/course",
  title: "The course",
  description: "Short lessons on every stage of applying.",
  icon: GraduationCapIcon,
};

export const DATA: Tool[] = [
  { href: "/ai", title: "Use with AI (MCP)", description: "Connect Claude or ChatGPT to the listings.", icon: BotIcon },
  { href: "/feed.xml", title: "RSS feed", description: "New listings in your feed reader.", icon: RssIcon, external: true },
  { href: "/calendar.ics", title: "Deadline calendar", description: "Every closing date in your calendar.", icon: CalendarIcon, external: true },
  { href: "/roles.csv", title: "Open data", description: "Download every listing as CSV.", icon: DatabaseIcon, external: true },
];

/** Everything on /tools, in display order. */
export const ALL_TOOLS: Tool[] = [...HUBS, ...TOOLS, ...PRACTICE, COURSE_TOOL, ...DATA];
