// The career coach builds a detailed prompt from a goal, an optional role and what the student tells us,
// then hands it to the AI assistant they already use. We don't run or pay for a model, and nothing is
// sent to us: the prompt goes straight from the browser to the assistant they choose.
import { site } from "@/config/site";

export type CoachRole = {
  id: string;
  title: string;
  company: string;
  level: number;
  salary: number | null;
  closes: string | null;
  locations: string[];
  eligibility: string | null;
  qualification: string | null;
};

export type CoachGoal = {
  id: string;
  label: string;
  description: string;
  needsRole: boolean;
  /** The task, written to the assistant. */
  task: string;
};

export const GOALS: CoachGoal[] = [
  {
    id: "find",
    label: "Find roles that suit me",
    description: "Get a shortlist of open degree apprenticeships that match your grades and interests.",
    needsRole: false,
    task: `Help me find degree apprenticeships that suit me. Ask me up to three short questions first if you need more information. Then suggest 5 to 8 open roles from ${site.name}, explain why each fits me, and flag any entry requirements I might not meet.`,
  },
  {
    id: "mock",
    label: "Mock interview",
    description: "A realistic practice interview for a role, one question at a time, with feedback.",
    needsRole: true,
    task: "Run a realistic mock interview for this role. Ask one question at a time and wait for my answer. After each answer, give brief feedback: what worked, what to improve, and a score out of 10. Mix motivation, strengths and competency (STAR) questions, and ask a follow-up question when my answer is vague. After 6 questions, summarise my strengths and the three things to work on.",
  },
  {
    id: "prepare",
    label: "Prepare for an application",
    description: "Research the employer and plan answers to likely questions for a role.",
    needsRole: true,
    task: "Help me prepare for this application. Summarise what the employer looks for, the stages I'm likely to go through (online tests, video interview, assessment centre), and 8 questions I'm likely to be asked. Then help me plan strong answers using examples from my own experience: ask me for them rather than inventing any.",
  },
  {
    id: "cv",
    label: "Improve my CV or cover letter",
    description: "Detailed feedback and rewrites, tailored to a role if you choose one.",
    needsRole: false,
    task: "Review my CV or cover letter, which I'll paste next. Give it a score out of 100 with reasons, then suggest specific rewrites for the weakest parts. Keep it truthful: don't add skills or experience I haven't mentioned. Wait for me to paste it before you start.",
  },
  {
    id: "plan",
    label: "Plan my applications",
    description: "A month-by-month plan for applications, tests and interviews.",
    needsRole: false,
    task: `Help me plan my degree apprenticeship applications for this year. Ask me which sectors and locations I'm interested in, then make a month-by-month plan covering research, applications, online tests and interviews, using closing dates from ${site.name}. Remind me that many roles close early when they get enough applicants.`,
  },
  {
    id: "decide",
    label: "Decide between options",
    description: "Weigh up apprenticeships, university or offers you already have.",
    needsRole: false,
    task: "Help me decide between my options, which I'll describe next (for example a degree apprenticeship offer, a university place, or two offers). Ask me what matters most to me, then compare the options honestly, including salary, debt, qualification, location, progression and workload. Don't make the decision for me.",
  },
];

const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;

export function describeRole(o: CoachRole) {
  return [
    `Role: ${o.title} at ${o.company} (Level ${o.level} degree apprenticeship)`,
    o.locations.length ? `Locations: ${o.locations.join(", ")}` : null,
    o.salary !== null ? `Salary: ${gbp(o.salary)}` : null,
    o.closes ? `Applications close: ${o.closes}` : null,
    o.qualification ? `Qualification: ${o.qualification}` : null,
    o.eligibility ? `Entry requirements: ${o.eligibility}` : null,
    `Listing: ${site.url}/roles/${o.id}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildPrompt(goal: CoachGoal, role: CoachRole | null, about: string) {
  return [
    `You're a friendly, honest careers coach for UK students applying for degree apprenticeships (Level 6 and 7). Use British English and keep answers practical.`,
    goal.task,
    role ? `The role:\n${describeRole(role)}` : null,
    about.trim() ? `About me:\n${about.trim()}` : null,
    `Use ${site.name} for listings and advice: every role is at ${site.url}/roles.json and course lessons are listed at ${site.url}/llms.txt (or use the ${site.name} MCP server at ${site.url}/mcp if it's connected). Always include links to listings you mention, and remind me to check details on the employer's own site.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export const ASSISTANTS = [
  { id: "claude", label: "Open in Claude", url: (prompt: string) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}` },
  { id: "chatgpt", label: "Open in ChatGPT", url: (prompt: string) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}` },
] as const;
