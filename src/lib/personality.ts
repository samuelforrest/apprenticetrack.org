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

const WORK_STYLE: Statement[] = [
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

// Workplace scenarios: how you tend to behave in a job rather than in general.
const WORKPLACE: Statement[] = [
  { id: "wo1", trait: "openness", text: "I like being given problems that don't have an obvious answer." },
  { id: "wc1", trait: "conscientiousness", text: "I write down actions from meetings so nothing gets forgotten." },
  { id: "we1", trait: "extraversion", text: "I'm happy to be the one who speaks for the team in a meeting." },
  { id: "wa1", trait: "agreeableness", text: "I make time to answer colleagues' questions, even when I'm busy." },
  { id: "wn1", trait: "composure", text: "I stay calm when a customer or client is unhappy with me." },
  { id: "wo2", trait: "openness", text: "I'd rather follow a clear process than work out my own approach.", reverse: true },
  { id: "wc2", trait: "conscientiousness", text: "I sometimes forget tasks I agreed to do.", reverse: true },
  { id: "we2", trait: "extraversion", text: "I find networking events draining.", reverse: true },
  { id: "wa2", trait: "agreeableness", text: "I get irritated when colleagues ask for help with things they should know.", reverse: true },
  { id: "wn2", trait: "composure", text: "I find it hard to switch off from work worries in the evening.", reverse: true },
  { id: "wo3", trait: "openness", text: "I volunteer for projects that involve learning something new." },
  { id: "wc3", trait: "conscientiousness", text: "I keep my work organised so others could pick it up if I were away." },
  { id: "we3", trait: "extraversion", text: "I enjoy meeting clients or customers face to face." },
  { id: "wa3", trait: "agreeableness", text: "I give credit to the people who helped me." },
  { id: "wn3", trait: "composure", text: "Tight deadlines make me feel panicked.", reverse: true },
  { id: "wo4", trait: "openness", text: "Changes to the way we work usually feel unnecessary to me.", reverse: true },
  { id: "wc4", trait: "conscientiousness", text: "I double-check figures before I share them." },
  { id: "we4", trait: "extraversion", text: "I keep my ideas to myself in large meetings.", reverse: true },
  { id: "wa4", trait: "agreeableness", text: "I'll push for my own way even if it upsets the team.", reverse: true },
  { id: "wn4", trait: "composure", text: "I can take critical feedback without getting defensive." },
  { id: "wo5", trait: "openness", text: "I often suggest improvements to how things are done." },
  { id: "wc5", trait: "conscientiousness", text: "I tend to rush work to get it off my list.", reverse: true },
  { id: "we5", trait: "extraversion", text: "I like roles where I talk to lots of people every day." },
  { id: "wa5", trait: "agreeableness", text: "I try to understand why a colleague disagrees before arguing my case." },
  { id: "wn5", trait: "composure", text: "One mistake can knock my confidence for the rest of the week.", reverse: true },
  { id: "wo6", trait: "openness", text: "I rarely look for new ways to develop my skills.", reverse: true },
  { id: "wc6", trait: "conscientiousness", text: "I set myself small deadlines within big projects." },
  { id: "we6", trait: "extraversion", text: "I prefer to send an email than pick up the phone.", reverse: true },
  { id: "wa6", trait: "agreeableness", text: "I'm comfortable covering for a colleague who needs time off." },
  { id: "wn6", trait: "composure", text: "When several things go wrong at once, I can still prioritise calmly." },
];

// Study and everyday life: useful if you haven't had a job yet.
const STUDY: Statement[] = [
  { id: "so1", trait: "openness", text: "I read or watch things just because a topic sounds interesting." },
  { id: "sc1", trait: "conscientiousness", text: "I revise steadily rather than cramming the night before." },
  { id: "se1", trait: "extraversion", text: "I like being part of clubs, teams or societies." },
  { id: "sa1", trait: "agreeableness", text: "I share notes with classmates who missed a lesson." },
  { id: "sn1", trait: "composure", text: "I can usually sleep well the night before an exam." },
  { id: "so2", trait: "openness", text: "I only learn what I need to pass the course.", reverse: true },
  { id: "sc2", trait: "conscientiousness", text: "I often leave homework until the last minute.", reverse: true },
  { id: "se2", trait: "extraversion", text: "I'd rather revise alone than in a group.", reverse: true },
  { id: "sa2", trait: "agreeableness", text: "In group projects, I'd rather do things my way than agree on a plan.", reverse: true },
  { id: "sn2", trait: "composure", text: "A bad mark makes me doubt whether I'm good enough.", reverse: true },
  { id: "so3", trait: "openness", text: "I enjoy subjects where there's more than one right answer." },
  { id: "sc3", trait: "conscientiousness", text: "I keep track of deadlines in a planner or app." },
  { id: "se3", trait: "extraversion", text: "I'm usually one of the first to answer questions in class." },
  { id: "sa3", trait: "agreeableness", text: "I notice when friends are having a hard time." },
  { id: "sn3", trait: "composure", text: "I get flustered if I'm asked a question I wasn't expecting.", reverse: true },
  { id: "so4", trait: "openness", text: "I'm not very interested in art, music or new ideas.", reverse: true },
  { id: "sc4", trait: "conscientiousness", text: "I finish what I start, even when it gets boring." },
  { id: "se4", trait: "extraversion", text: "Meeting new people makes me nervous.", reverse: true },
  { id: "sa4", trait: "agreeableness", text: "I can be blunt in a way that upsets people.", reverse: true },
  { id: "sn4", trait: "composure", text: "I bounce back quickly after a disappointment." },
  { id: "so5", trait: "openness", text: "I like trying hobbies I've never done before." },
  { id: "sc5", trait: "conscientiousness", text: "My bag, desk or room is usually a mess.", reverse: true },
  { id: "se5", trait: "extraversion", text: "I enjoy giving presentations in front of the class." },
  { id: "sa5", trait: "agreeableness", text: "I try to make new students feel welcome." },
  { id: "sn5", trait: "composure", text: "I can stay focused in an exam even when I'm stuck on a question." },
  { id: "so6", trait: "openness", text: "I prefer familiar routines to trying something different.", reverse: true },
  { id: "sc6", trait: "conscientiousness", text: "I check my answers before handing in a test." },
  { id: "se6", trait: "extraversion", text: "I'd rather stay in than go to a party where I know few people.", reverse: true },
  { id: "sa6", trait: "agreeableness", text: "I'm patient when explaining things to others." },
  { id: "sn6", trait: "composure", text: "I often worry about results long after an exam has finished.", reverse: true },
];

// A short version for a quick practice run.
const QUICK: Statement[] = [
  { id: "qo1", trait: "openness", text: "I enjoy learning new skills." },
  { id: "qc1", trait: "conscientiousness", text: "I plan my week ahead." },
  { id: "qe1", trait: "extraversion", text: "I'm comfortable leading a group." },
  { id: "qa1", trait: "agreeableness", text: "I put the team's needs before my own." },
  { id: "qn1", trait: "composure", text: "I stay calm under pressure." },
  { id: "qo2", trait: "openness", text: "I avoid unfamiliar situations.", reverse: true },
  { id: "qc2", trait: "conscientiousness", text: "I often miss deadlines.", reverse: true },
  { id: "qe2", trait: "extraversion", text: "I prefer to stay out of the spotlight.", reverse: true },
  { id: "qa2", trait: "agreeableness", text: "I find it hard to trust other people.", reverse: true },
  { id: "qn2", trait: "composure", text: "I get anxious easily.", reverse: true },
  { id: "qo3", trait: "openness", text: "I like questioning how things are usually done." },
  { id: "qc3", trait: "conscientiousness", text: "I pay close attention to detail." },
  { id: "qe3", trait: "extraversion", text: "I enjoy chatting to people I've just met." },
  { id: "qa3", trait: "agreeableness", text: "I like helping others succeed." },
  { id: "qn3", trait: "composure", text: "Criticism rarely upsets me for long." },
  { id: "qo4", trait: "openness", text: "I'm happy doing things the way they've always been done.", reverse: true },
  { id: "qc4", trait: "conscientiousness", text: "I'm easily distracted from my work.", reverse: true },
  { id: "qe4", trait: "extraversion", text: "I feel awkward in large groups.", reverse: true },
  { id: "qa4", trait: "agreeableness", text: "I enjoy arguing a point even when it causes tension.", reverse: true },
  { id: "qn4", trait: "composure", text: "Setbacks stay on my mind for a long time.", reverse: true },
];

export type Questionnaire = {
  slug: string;
  title: string;
  description: string;
  statements: Statement[];
};

export const QUESTIONNAIRES: Questionnaire[] = [
  {
    slug: "work-style",
    title: "Work-style questionnaire",
    description: "The full practice questionnaire: 40 statements across five traits.",
    statements: WORK_STYLE,
  },
  {
    slug: "workplace",
    title: "Workplace behaviour",
    description: "30 statements about how you act in a job: meetings, clients, deadlines and feedback.",
    statements: WORKPLACE,
  },
  {
    slug: "study-and-life",
    title: "Study and everyday life",
    description: "30 statements about school, revision and friends. Useful if you haven't had a job yet.",
    statements: STUDY,
  },
  {
    slug: "quick",
    title: "Quick check",
    description: "A short 20-statement version for a fast practice run.",
    statements: QUICK,
  },
];

export const getQuestionnaire = (slug: string) => QUESTIONNAIRES.find((q) => q.slug === slug) ?? null;

/** About nine seconds a statement, rounded up. */
export const questionnaireMinutes = (q: Questionnaire) => Math.ceil((q.statements.length * 9) / 60);

export const SCALE = ["Strongly disagree", "Disagree", "Neither", "Agree", "Strongly agree"] as const;

/** Answers are 1 to 5 per statement id. Returns 0 to 100 per trait. */
export function scorePersonality(answers: Record<string, number>, statements: Statement[]): Record<TraitId, number> {
  const out = {} as Record<TraitId, number>;
  for (const t of TRAITS) {
    const items = statements.filter((s) => s.trait === t.id && answers[s.id]);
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
export function inconsistencies(answers: Record<string, number>, statements: Statement[]) {
  let count = 0;
  for (const t of TRAITS) {
    const items = statements.filter((s) => s.trait === t.id && answers[s.id]);
    const forward = items.filter((s) => !s.reverse).map((s) => answers[s.id]);
    const reverse = items.filter((s) => s.reverse).map((s) => answers[s.id]);
    for (const f of forward) for (const r of reverse) if ((f >= 4 && r >= 4) || (f <= 2 && r <= 2)) count++;
  }
  return count;
}
