// The free tools listed on the home page.
import {
  BarChart3Icon,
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
  SearchIcon,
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
  /** Still being polished: shown with a Beta label. */
  beta?: boolean;
};

/** The free tools on the home page, in display order. */
export const ALL_TOOLS: Tool[] = [
  { href: "/roles", title: "Search Roles", description: "Every degree apprenticeship, with filters for sector, level and location.", icon: SearchIcon },
  { href: "/employers", title: "Company Hub", description: "Every employer, with fact files and roles.", icon: Building2Icon },
  { href: "/universities", title: "University Hub", description: "Roles by the university you'd study with.", icon: LandmarkIcon },
  { href: "/insights", title: "Salary Insights", description: "Pay by sector and level, and where the roles are.", icon: BarChart3Icon },
  { href: "/cv", title: "CV Builder", description: "Build your CV and get it scored out of 100.", icon: FileTextIcon },
  { href: "/cover-letter", title: "Cover Letter Builder", description: "Write a tailored cover letter with live checks.", icon: MailIcon },
  { href: "/coach", title: "AI Coach", description: "Mock interviews and feedback from Claude or ChatGPT.", icon: MessageCircleIcon, beta: true },
  { href: "/situational-judgement", title: "Situational Tests", description: "Choose the best response to workplace scenarios.", icon: CompassIcon, beta: true },
  { href: "/numerical-reasoning", title: "Numerical Reasoning Tests", description: "Percentages, ratios and data tables, against the clock.", icon: ChartColumnIcon, beta: true },
  { href: "/verbal-reasoning", title: "Verbal Reasoning Tests", description: "True, false or cannot say, from short passages.", icon: BookOpenTextIcon, beta: true },
  { href: "/logical-reasoning", title: "Logical Reasoning Tests", description: "Shape sequences and deductive logic.", icon: PuzzleIcon, beta: true },
  { href: "/arctic-shores", title: "Arctic Shores Test", description: "Practise the game-based assessments many employers use.", icon: Gamepad2Icon, beta: true },
  { href: "/personality", title: "Personality Test", description: "See how you come across on work-style questionnaires.", icon: BrainIcon, beta: true },
  { href: "/interview", title: "Video Interview", description: "Answer timed questions on camera and watch back.", icon: VideoIcon, beta: true },
  { href: "/course", title: "Course", description: "Short lessons on every stage of applying.", icon: GraduationCapIcon },
  { href: "/ai", title: "Use with AI", description: "Connect Claude or ChatGPT to the listings.", icon: BotIcon },
  { href: "/deadline-calendar", title: "Deadline Calendar", description: "Every closing date in your calendar.", icon: CalendarIcon, beta: true },
  { href: "/open-data", title: "Open Data", description: "Download every listing as CSV or JSON.", icon: DatabaseIcon },
];
