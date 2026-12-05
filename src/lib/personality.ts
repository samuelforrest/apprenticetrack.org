// A practice work-style questionnaire built on the five broad personality traits most workplace
// questionnaires measure. The statements are original and the scoring is simple (an average per
// trait), so results are a guide for reflection, not a validated psychometric score.

export type TraitId = "openness" | "conscientiousness" | "extraversion" | "agreeableness" | "composure";

export type Trait = {
  id: TraitId;
  label: string;
  measures: string;
  high: string;
  low: string;
  /** How employers tend to look at this trait in early-careers assessments. */
  atWork: string;
};

export const TRAITS: Trait[] = [
  {
    id: "openness",
    label: "Curiosity",
    measures: "How much you seek out new ideas, ways of working and experiences.",
    high: "You enjoy new ideas and are quick to suggest a different way of doing things. Watch that you still finish the routine parts of a task.",
    low: "You prefer proven, practical methods and value getting things right over trying something new. Show that you can still adapt when things change.",
    atWork: "Useful in roles with problem-solving, design or changing technology. Employers look for a willingness to learn, whatever your score.",
  },
  {
    id: "conscientiousness",
    label: "Organisation",
    measures: "How planned, thorough and reliable you are with tasks and deadlines.",
    high: "You plan ahead, keep promises and pay attention to detail. Watch for perfectionism slowing you down when speed matters more.",
    low: "You're flexible and comfortable improvising. Show employers the systems you use to meet deadlines, such as lists or calendars.",
    atWork: "One of the strongest predictors of success in apprenticeships, where you balance work and study. Most employers want to see it.",
  },
  {
    id: "extraversion",
    label: "Sociability",
    measures: "How much energy you get from people, conversation and being in the spotlight.",
    high: "You're comfortable speaking up, meeting new people and leading groups. Make sure you leave room for quieter teammates.",
    low: "You prefer focused, independent work and think before you speak. Prepare examples of times you've worked well in a team.",
    atWork: "Neither end is better. Sales and client roles suit higher scores; analytical and technical roles often suit either.",
  },
  {
    id: "agreeableness",
    label: "Cooperation",
    measures: "How much you prioritise harmony, helping others and seeing their point of view.",
    high: "You're supportive, trusting and easy to work with. Practise raising concerns or disagreeing politely when it matters.",
    low: "You're direct and comfortable challenging ideas. Show that you can disagree respectfully and still work as part of a team.",
    atWork: "Teamwork shows up in almost every assessment centre, so employers look for cooperation alongside the confidence to speak up.",
  },
  {
    id: "composure",
    label: "Composure",
    measures: "How calm and steady you stay under pressure, criticism or uncertainty.",
    high: "You stay calm under pressure and bounce back from setbacks. Make sure you still take risks and problems seriously.",
    low: "You feel pressure strongly, which often comes with caring about doing well. Prepare examples of how you've handled a stressful time.",
    atWork: "Apprenticeships mean juggling a job and a degree, so employers value people who handle pressure and feedback well.",
  },
];

/** `reverse` statements count against the trait: strongly agreeing lowers its score. */
export type Statement = { id: string; trait: TraitId; text: string; reverse?: boolean };

export const STATEMENTS: Statement[] = [
  { id: "o1", trait: "openness", text: "I enjoy learning about topics that have nothing to do with my studies." },
  { id: "c1", trait: "conscientiousness", text: "I usually start assignments well before the deadline." },
  { id: "e1", trait: "extraversion", text: "I feel energised after spending time in a large group." },
  { id: "a1", trait: "agreeableness", text: "I go out of my way to help a teammate who is struggling." },
  { id: "n1", trait: "composure", text: "I stay calm when plans change at the last minute." },
  { id: "o2", trait: "openness", text: "I prefer to stick with methods I know work.", reverse: true },
  { id: "c2", trait: "conscientiousness", text: "My notes and files are often disorganised.", reverse: true },
  { id: "e2", trait: "extraversion", text: "I would rather listen than lead a group discussion.", reverse: true },
  { id: "a2", trait: "agreeableness", text: "I find it hard to see things from other people's point of view.", reverse: true },
  { id: "n2", trait: "composure", text: "Criticism of my work stays on my mind for days.", reverse: true },
  { id: "o3", trait: "openness", text: "I like finding new ways to solve familiar problems." },
  { id: "c3", trait: "conscientiousness", text: "I check my work carefully before handing it in." },
  { id: "e3", trait: "extraversion", text: "I'm comfortable starting conversations with people I don't know." },
  { id: "a3", trait: "agreeableness", text: "I trust that people generally mean well." },
  { id: "n3", trait: "composure", text: "I worry a lot about things that might go wrong.", reverse: true },
  { id: "o4", trait: "openness", text: "Abstract ideas and theories bore me.", reverse: true },
  { id: "c4", trait: "conscientiousness", text: "I keep promises, even when it's inconvenient." },
  { id: "e4", trait: "extraversion", text: "I enjoy presenting my ideas to an audience." },
  { id: "a4", trait: "agreeableness", text: "I'm willing to compromise to keep a team working well." },
  { id: "n4", trait: "composure", text: "I recover quickly when something goes badly." },
  { id: "o5", trait: "openness", text: "I seek out opinions that are different from my own." },
  { id: "c5", trait: "conscientiousness", text: "I often leave tasks unfinished when something more interesting comes up.", reverse: true },
  { id: "e5", trait: "extraversion", text: "I prefer working on my own to working in a team.", reverse: true },
  { id: "a5", trait: "agreeableness", text: "Winning an argument matters more to me than keeping the peace.", reverse: true },
  { id: "n5", trait: "composure", text: "I can think clearly under time pressure." },
  { id: "o6", trait: "openness", text: "I'm quick to try new apps, tools or technology." },
  { id: "c6", trait: "conscientiousness", text: "I make a plan before starting a big piece of work." },
  { id: "e6", trait: "extraversion", text: "I tend to stay in the background at social events.", reverse: true },
  { id: "a6", trait: "agreeableness", text: "I make an effort to include people who seem left out." },
  { id: "n6", trait: "composure", text: "Small setbacks can spoil my whole day.", reverse: true },
  { id: "o7", trait: "openness", text: "I enjoy imagining how things could be done differently." },
  { id: "c7", trait: "conscientiousness", text: "I sometimes miss details that other people spot.", reverse: true },
  { id: "e7", trait: "extraversion", text: "I'm happy to take charge when a group has no leader." },
  { id: "a7", trait: "agreeableness", text: "I give honest feedback in a kind way." },
  { id: "n7", trait: "composure", text: "I get nervous before exams or interviews, even when I'm well prepared.", reverse: true },
  { id: "o8", trait: "openness", text: "I rarely question the usual way of doing things.", reverse: true },
  { id: "c8", trait: "conscientiousness", text: "I'm known as someone who can be relied on." },
  { id: "e8", trait: "extraversion", text: "I talk to lots of different people at events." },
  { id: "a8", trait: "agreeableness", text: "I can be impatient with people who work more slowly than me.", reverse: true },
  { id: "n8", trait: "composure", text: "I see difficult situations as a challenge rather than a threat." },
];

export const SCALE = ["Strongly disagree", "Disagree", "Neither", "Agree", "Strongly agree"] as const;

/** Answers are 1 to 5 per statement id. Returns 0 to 100 per trait. */
export function scorePersonality(answers: Record<string, number>): Record<TraitId, number> {
  const out = {} as Record<TraitId, number>;
  for (const t of TRAITS) {
    const items = STATEMENTS.filter((s) => s.trait === t.id && answers[s.id]);
    const values = items.map((s) => (s.reverse ? 6 - answers[s.id] : answers[s.id]));
    const mean = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 3;
    out[t.id] = Math.round(((mean - 1) / 4) * 100);
  }
  return out;
}

export const band = (score: number) => (score >= 65 ? "high" : score <= 35 ? "low" : "balanced");

/**
 * Answers to the same trait that point in opposite directions. Real questionnaires check for
 * this, so a high count is worth knowing about: it can make a profile look inconsistent.
 */
export function inconsistencies(answers: Record<string, number>) {
  let count = 0;
  for (const t of TRAITS) {
    const items = STATEMENTS.filter((s) => s.trait === t.id && answers[s.id]);
    const forward = items.filter((s) => !s.reverse).map((s) => answers[s.id]);
    const reverse = items.filter((s) => s.reverse).map((s) => answers[s.id]);
    for (const f of forward) for (const r of reverse) if ((f >= 4 && r >= 4) || (f <= 2 && r <= 2)) count++;
  }
  return count;
}
