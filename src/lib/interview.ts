// Interview practice: a bank of common degree apprenticeship interview questions, and rule-based
// feedback on a spoken answer's transcript. The feedback runs entirely in the browser; it checks
// structure and delivery signals, not the quality of the ideas, and says so to the user.

export type QuestionType = "motivation" | "strengths" | "behavioural" | "situational";

export type InterviewQuestion = { id: string; type: QuestionType; text: string; tip: string };

export const QUESTION_TYPES: { id: QuestionType; label: string; description: string }[] = [
  { id: "motivation", label: "Motivation", description: "Why this apprenticeship, this company and this career." },
  { id: "strengths", label: "Strengths", description: "What you enjoy and what you're good at." },
  { id: "behavioural", label: "Tell me about a time", description: "Competency questions to answer with STAR." },
  { id: "situational", label: "What would you do", description: "Hypothetical workplace situations." },
];

export const QUESTIONS: InterviewQuestion[] = [
  { id: "m1", type: "motivation", text: "Why do you want to do a degree apprenticeship rather than go to university full-time?", tip: "Give two or three real reasons, such as learning by doing or the career it leads to, and link each to something about you." },
  { id: "m2", type: "motivation", text: "Why have you applied to our company?", tip: "Mention something specific: a project, product, value or piece of news. Generic praise like “you're a market leader” doesn't stand out." },
  { id: "m3", type: "motivation", text: "What do you know about the role you've applied for?", tip: "Show you've read the advert: day-to-day work, the qualification you'd study and the team you'd join." },
  { id: "m4", type: "motivation", text: "Where do you see yourself in five years?", tip: "Be ambitious but realistic: finishing the apprenticeship, building expertise and taking on more responsibility here." },
  { id: "m5", type: "motivation", text: "What interests you about this industry?", tip: "Tell the story of how your interest started, and mention a current trend or challenge in the industry." },
  { id: "m6", type: "motivation", text: "How will you balance full-time work with studying for a degree?", tip: "Give evidence you already manage your time well, such as a part-time job alongside A levels, and how you plan your week." },
  { id: "s1", type: "strengths", text: "What do you enjoy doing most, and why?", tip: "There's no wrong answer. Be specific and enthusiastic, and if you can, link it to the role." },
  { id: "s2", type: "strengths", text: "What would your friends or teachers say is your greatest strength?", tip: "Pick one strength, give a short example that proves it, and explain how it would help in the role." },
  { id: "s3", type: "strengths", text: "What is a weakness you're working on?", tip: "Choose a real but manageable weakness, and spend most of the answer on what you're doing to improve it." },
  { id: "s4", type: "strengths", text: "What achievement are you most proud of?", tip: "It doesn't need to be grand. Explain why it mattered to you and what it took to achieve it." },
  { id: "s5", type: "strengths", text: "How do you like to learn something new?", tip: "Apprenticeships mix learning on the job with study, so show you can learn in different ways." },
  { id: "b1", type: "behavioural", text: "Tell me about a time you worked as part of a team to achieve something.", tip: "Use STAR and focus on your own contribution: say “I”, not “we”, for the actions." },
  { id: "b2", type: "behavioural", text: "Describe a time you solved a difficult problem.", tip: "Explain how you worked out what was wrong and why you chose your solution, not just what you did." },
  { id: "b3", type: "behavioural", text: "Tell me about a time you had to meet a tight deadline.", tip: "Show how you planned and prioritised. Finish with the result and what you'd do the same or differently." },
  { id: "b4", type: "behavioural", text: "Give an example of when you showed leadership.", tip: "Leadership isn't only being captain: organising, helping others improve or taking the initiative all count." },
  { id: "b5", type: "behavioural", text: "Tell me about a time you made a mistake. What did you do?", tip: "Own the mistake briefly, then spend most of the answer on how you fixed it and what you learned." },
  { id: "b6", type: "behavioural", text: "Describe a time you had to deal with someone who disagreed with you.", tip: "Show you listened and understood their view, and explain how you reached an outcome together." },
  { id: "b7", type: "behavioural", text: "Tell me about a time you learned a new skill quickly.", tip: "Describe how you went about learning, and give evidence that you got good at it." },
  { id: "b8", type: "behavioural", text: "Give an example of when you went above and beyond what was expected.", tip: "Make clear what was expected first, so the extra effort stands out, and end with the impact." },
  { id: "x1", type: "situational", text: "You're given a task at work but don't understand the instructions. What would you do?", tip: "Show initiative and good judgement: try to work it out, then ask the right person with specific questions." },
  { id: "x2", type: "situational", text: "A university assignment and an urgent work deadline land in the same week. How would you handle it?", tip: "Talk about planning, prioritising and communicating early with your manager and tutor." },
  { id: "x3", type: "situational", text: "You notice a colleague has made an error in some work that's about to go to a client. What would you do?", tip: "Balance getting it right for the client with respect for your colleague: raise it with them quickly and privately." },
  { id: "x4", type: "situational", text: "A customer is unhappy and raising their voice at you. How would you respond?", tip: "Stay calm, listen, acknowledge their frustration, and focus on what you can do or who can help." },
];

const words = (text: string) => text.toLowerCase().match(/[a-z']+/g) ?? [];

const count = (text: string, patterns: RegExp[]) => patterns.reduce((n, p) => n + (text.match(p)?.length ?? 0), 0);

const FILLERS = [/\b(um+|uh+|erm+|er|ah+|hmm+)\b/g, /\byou know\b/g, /\bsort of\b/g, /\bkind of\b/g, /\bbasically\b/g, /\bliterally\b/g, /\bi mean\b/g, /\blike,/g];

const STAR = {
  situation: [/\bwhen i was\b/, /\b(at|in) my\b/, /\bduring\b/, /\blast (year|summer|term)\b/, /\bin year \d+\b/, /\bthere was\b/, /\bat (school|college|work)\b/, /\bwhile i\b/],
  task: [/\bi (needed|had) to\b/, /\bmy (role|job|task|responsibility) was\b/, /\bi was (responsible|asked|given|in charge)\b/, /\b(the|our|my) (goal|aim|challenge|problem) was\b/, /\bwe (needed|had) to\b/],
  action: [/\bi (decided|organised|organized|created|spoke|made|set up|suggested|started|built|led|wrote|took|planned|researched|asked|explained|offered|changed|arranged|split|contacted|tested|used)\b/, /\bso i\b/, /\bfirst(ly)?,? i\b/, /\bthen i\b/],
  result: [/\bas a result\b/, /\bin the end\b/, /\bwhich meant\b/, /\b(result|outcome)\b/, /\b(improved|increased|reduced|achieved|won|finished|saved|raised|completed)\b/, /\b(learned|learnt|taught me|next time|would do differently)\b/],
};

const MOTIVATION = {
  reasons: [/\bbecause\b/, /\bthe (main |first |other )?reason\b/, /\b(firstly|secondly|also|another)\b/, /\bthat's why\b/],
  evidence: [/\bi('ve| have) (been|done|built|worked|enjoyed|always)\b/, /\bwhen i\b/, /\bfor example\b/, /\bsuch as\b/],
  future: [/\b(want|hope|aim|plan|looking forward|excited) to\b/, /\b(career|future|long[- ]term|develop|grow)\b/],
};

export type Check = { label: string; ok: boolean; detail: string };

export type Feedback = {
  score: number;
  wordCount: number;
  wpm: number | null;
  fillers: number;
  checks: Check[];
};

/**
 * Rule-based feedback on a transcript. `seconds` is how long the answer lasted.
 * Weighting: structure 40, content 25, delivery 25, length 10.
 */
export function analyseAnswer(question: InterviewQuestion, transcript: string, seconds: number): Feedback {
  const text = transcript.toLowerCase();
  const w = words(text);
  const wordCount = w.length;
  const minutes = seconds / 60;
  const wpm = minutes > 0.1 && wordCount > 0 ? Math.round(wordCount / minutes) : null;
  const fillers = count(text, FILLERS);
  const has = (ps: RegExp[]) => ps.some((p) => p.test(text));

  const checks: Check[] = [];
  let structure = 0;

  if (question.type === "behavioural") {
    const parts = [
      ["Situation", STAR.situation, "set the scene"],
      ["Task", STAR.task, "say what you needed to achieve"],
      ["Action", STAR.action, "explain what you did"],
      ["Result", STAR.result, "finish with the outcome or what you learned"],
    ] as const;
    for (const [label, ps, advice] of parts) {
      const ok = has([...ps]);
      if (ok) structure += 10;
      checks.push({ label: `STAR: ${label}`, ok, detail: ok ? "Covered." : `Not obvious: ${advice}.` });
    }
  } else {
    const parts = [
      ["Gives clear reasons", MOTIVATION.reasons, "Say why, using words like “because” or “the main reason is”."],
      ["Backs it up with an example", MOTIVATION.evidence, "Add something you've done that proves your point."],
      ["Looks ahead", MOTIVATION.future, "Link your answer to what you want to do or learn next."],
    ] as const;
    for (const [label, ps, advice] of parts) {
      const ok = has([...ps]);
      if (ok) structure += 40 / 3;
      checks.push({ label, ok, detail: ok ? "Covered." : advice });
    }
  }

  // Content: ownership, specifics, and (for behavioural) saying "I" more than "we".
  let content = 0;
  const iCount = w.filter((x) => x === "i" || x === "i'm" || x === "i've" || x === "my").length;
  const weCount = w.filter((x) => x === "we" || x === "we're" || x === "our").length;
  const ownership = iCount >= weCount;
  if (ownership) content += 10;
  checks.push({
    label: "Talks about your own part",
    ok: ownership,
    detail: ownership ? "You focus on what you did." : `You said “we” ${weCount} times and “I” ${iCount} times. Interviewers want to know what you did.`,
  });
  const specific = /\d/.test(text) || /\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|percent|weeks?|months?)\b/.test(text);
  if (specific) content += 15;
  checks.push({
    label: "Includes specifics",
    ok: specific,
    detail: specific ? "Numbers and details make it believable." : "Add a number, timescale or concrete detail, such as “for 15 players” or “in two weeks”.",
  });

  // Delivery: pace and fillers.
  let delivery = 0;
  if (wpm !== null) {
    const goodPace = wpm >= 110 && wpm <= 170;
    delivery += goodPace ? 12.5 : wpm >= 90 && wpm <= 190 ? 6 : 0;
    checks.push({
      label: "Speaking pace",
      ok: goodPace,
      detail: goodPace ? `${wpm} words a minute: clear and steady.` : wpm < 110 ? `${wpm} words a minute: a little slow, or lots of pauses.` : `${wpm} words a minute: slow down a little and pause between points.`,
    });
  }
  const perMinute = minutes > 0 ? fillers / minutes : 0;
  const fewFillers = perMinute <= 3;
  delivery += fewFillers ? 12.5 : perMinute <= 6 ? 6 : 0;
  checks.push({
    label: "Filler words",
    ok: fewFillers,
    detail: fewFillers
      ? `${fillers} found. Speech recognition hides some, so listen back too.`
      : `${fillers} found (“um”, “basically”, “you know”…). Pause instead: it sounds more confident.`,
  });

  // Length: most one-way interviews allow 1 to 3 minutes; under 45 seconds is usually too thin.
  const longEnough = seconds >= 45 && wordCount >= 80;
  const length = longEnough ? 10 : seconds >= 25 ? 5 : 0;
  checks.push({
    label: "Length",
    ok: longEnough,
    detail: longEnough ? `${Math.round(seconds)} seconds, ${wordCount} words.` : `${Math.round(seconds)} seconds, ${wordCount} words. Aim for at least a minute so there's room for detail.`,
  });

  const score = Math.round(Math.min(100, structure + content + delivery + length));
  return { score, wordCount, wpm, fillers, checks };
}

/** A random set: one question from each type, then extra behavioural ones up to `n`. */
export function mixedSet(n: number, random = Math.random): InterviewQuestion[] {
  const pick = <T,>(xs: T[]) => xs[Math.floor(random() * xs.length)];
  const set = QUESTION_TYPES.map((t) => pick(QUESTIONS.filter((q) => q.type === t.id)));
  const rest = QUESTIONS.filter((q) => !set.includes(q)).sort(() => random() - 0.5);
  return [...set, ...rest].slice(0, n);
}
