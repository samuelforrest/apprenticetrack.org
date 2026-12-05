import type { Test } from "@/lib/tests/types";

// More original scenarios for apprentices, in the same two formats as the first three tests.

const INSTRUCTIONS = [
  "Each question describes a situation you could face as a degree apprentice, followed by possible responses.",
  "Some questions ask you to choose the most and least effective response. Others ask you to rate every response from Counterproductive to Effective.",
  "There are no trick questions: answer as you genuinely think you should act at work, not as you would like to be seen.",
  "You have 9 minutes, about a minute and a half per scenario. Go with your judgement rather than overthinking each one.",
];

export const moreSituationalTests: Test[] = [
  {
    slug: "sjt-customers",
    category: "situational",
    title: "Customers and clients",
    description: "Complaints, difficult requests, promises you can't keep and representing your employer.",
    timeLimit: 9 * 60,
    instructions: INSTRUCTIONS,
    questions: [
      {
        kind: "most-least",
        scenario:
          "A customer calls, clearly angry, because an order they were promised for Monday hasn't arrived. You don't work in deliveries and don't know what has happened.",
        responses: [
          "Explain that deliveries isn't your department and give them another number to call.",
          "Apologise for the problem, take their details and order number, and promise to find out what's happened and call them back by a set time.",
          "Tell them it will definitely arrive tomorrow so they calm down.",
          "Put them on hold while you try to find someone in deliveries, without telling them what you're doing.",
        ],
        most: 1,
        least: 2,
        explanation:
          "Acknowledging the problem, taking ownership and committing to a specific call-back gives the customer confidence that something will happen. Promising a delivery date you can't confirm is least effective: if it's wrong, the customer is let down twice and trust is lost. Passing them on or leaving them on hold without explanation adds to their frustration.",
      },
      {
        kind: "rate",
        scenario:
          "A client asks you to add an extra feature to a project. It sounds small, but you suspect it would take several days and isn't in the agreed scope.",
        responses: [
          {
            text: "Agree straight away to keep the client happy.",
            rating: 1,
            why: "Commits the team to unplanned work and cost without checking, which can put the whole project at risk.",
          },
          {
            text: "Thank them, say you'll check what it would involve with your manager, and come back to them with an answer.",
            rating: 4,
            why: "Keeps the client relationship positive while making sure the decision is made with the right information and authority.",
          },
          {
            text: "Tell the client firmly that it's out of scope and can't be done.",
            rating: 2,
            why: "May be accurate, but it closes the conversation without exploring options such as a change request.",
          },
          {
            text: "Estimate the work yourself and send the client a rough timeline.",
            rating: 2,
            why: "Shows initiative, but you may not have the authority or information to commit to timelines on the team's behalf.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "During a site visit, a client makes a joke about one of your colleagues that you think is inappropriate. Your colleague isn't there.",
        responses: [
          "Laugh along so the visit stays friendly.",
          "Calmly steer the conversation back to the work, then mention what happened to your manager afterwards.",
          "Tell the client in front of everyone that their comment was offensive.",
          "Say nothing now, but tell your colleague exactly what the client said.",
        ],
        most: 1,
        least: 0,
        explanation:
          "Moving the conversation on avoids endorsing the comment, and telling your manager means it can be handled properly with the client. Laughing along is least effective, as it suggests the comment is acceptable. A public challenge may escalate the situation, and repeating the remark to your colleague could upset them without resolving anything.",
      },
      {
        kind: "rate",
        scenario:
          "You promised to send a client a report by 5pm today, but a data problem means it won't be ready until tomorrow morning.",
        responses: [
          {
            text: "Contact the client before 5pm, explain the delay briefly and give them a new time you're confident you can meet.",
            rating: 4,
            why: "Managing expectations early, with a realistic new deadline, protects trust even when a deadline slips.",
          },
          {
            text: "Send an incomplete report at 5pm without mentioning the gaps.",
            rating: 1,
            why: "The client may rely on unfinished work, and the missing parts will damage trust when discovered.",
          },
          {
            text: "Send the report tomorrow morning without contacting the client today.",
            rating: 2,
            why: "The work arrives, but the client was left waiting without explanation.",
          },
          {
            text: "Tell your manager about the delay and ask whether they'd like to contact the client themselves.",
            rating: 3,
            why: "Sensible if the client relationship is sensitive, but it may add a step when you could explain the delay yourself.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "A customer posts a negative review online about your team's service, with some details that aren't accurate.",
        responses: [
          "Reply publicly pointing out every inaccuracy in their review.",
          "Ignore it: online reviews don't really matter.",
          "Tell your manager or whoever handles online responses, with the facts of what actually happened.",
          "Ask friends to post positive reviews to balance it out.",
        ],
        most: 2,
        least: 3,
        explanation:
          "Passing it to the person responsible for responses, with accurate facts, means the reply is handled professionally and consistently. Arranging fake positive reviews is least effective: it is dishonest and can breach consumer law and platform rules. Arguing publicly can look defensive, and ignoring it misses a chance to put things right.",
      },
      {
        kind: "rate",
        scenario:
          "A regular customer offers you a £50 gift voucher as a thank you for helping them with a difficult problem.",
        responses: [
          {
            text: "Thank them, and check your employer's gifts policy or ask your manager before accepting.",
            rating: 4,
            why: "Many employers have rules on gifts. Checking first protects you and the organisation.",
          },
          {
            text: "Accept it: you did go out of your way to help.",
            rating: 2,
            why: "Kind of them, but accepting without checking could breach policy or look like a conflict of interest.",
          },
          {
            text: "Refuse it in a way that makes the customer feel they've done something wrong.",
            rating: 1,
            why: "Declining may be right, but making a well-meaning customer uncomfortable damages the relationship.",
          },
          {
            text: "Politely decline, explaining that you're not able to accept gifts, and thank them for the kind thought.",
            rating: 3,
            why: "A safe and courteous response, though checking the policy first might show a small gift is allowed.",
          },
        ],
      },
    ],
  },
  {
    slug: "sjt-integrity",
    category: "situational",
    title: "Doing the right thing",
    description: "Honesty, rule-breaking, confidentiality and speaking up.",
    timeLimit: 9 * 60,
    instructions: INSTRUCTIONS,
    questions: [
      {
        kind: "rate",
        scenario:
          "You notice that a colleague regularly records more hours on their timesheet than they actually work.",
        responses: [
          {
            text: "Mention it to your manager, sticking to the facts of what you've seen.",
            rating: 3,
            why: "Raises a genuine concern through the right channel. Speaking to the colleague first may also be appropriate.",
          },
          {
            text: "Ignore it: it's not your business.",
            rating: 1,
            why: "Falsifying timesheets is dishonest and costs the organisation. Ignoring it lets it continue.",
          },
          {
            text: "Talk to your colleague privately about what you've noticed, and encourage them to correct it.",
            rating: 3,
            why: "Gives them the chance to put it right, though you may still need to raise it if it carries on.",
          },
          {
            text: "Start recording extra hours yourself, since it's clearly allowed.",
            rating: 1,
            why: "Copies the dishonest behaviour and puts your own job at risk.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "You're asked to prepare figures for a presentation. Your manager suggests leaving out a month with poor results to make the trend look better.",
        responses: [
          "Do what your manager asks without comment.",
          "Explain your concern that leaving it out could mislead the audience, and suggest including it with a short explanation of why it was low.",
          "Refuse to work on the presentation.",
          "Leave the month out, but tell the audience about it when they ask questions.",
        ],
        most: 1,
        least: 0,
        explanation:
          "Raising the concern and offering an honest alternative keeps the data accurate while still helping your manager present the story well. Silently going along with it is least effective, as it means knowingly presenting misleading figures. Refusing outright is unhelpful, and relying on someone asking leaves the misleading version in place.",
      },
      {
        kind: "rate",
        scenario:
          "A friend who works for a competitor asks you, casually, how much your company charges a particular client.",
        responses: [
          {
            text: "Tell them, as it's only a friend.",
            rating: 1,
            why: "Pricing is usually confidential. Sharing it could harm your employer and breach your contract.",
          },
          {
            text: "Politely say that it's confidential and change the subject.",
            rating: 4,
            why: "Protects confidential information without making a fuss.",
          },
          {
            text: "Give a vague, rough figure instead of the exact price.",
            rating: 1,
            why: "Still discloses confidential information, just less precisely.",
          },
          {
            text: "Say it's confidential, and mention to your manager that you were asked.",
            rating: 3,
            why: "Right to refuse. Telling your manager can be useful if the questions continue, though it may not be needed after one casual question.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "You realise that a safety check you signed off last week was not done properly, because you rushed it.",
        responses: [
          "Redo the check quietly and say nothing.",
          "Tell your supervisor straight away, redo the check properly and explain how you'll avoid rushing in future.",
          "Wait to see if anything goes wrong before mentioning it.",
          "Ask a colleague to redo the check for you without explaining why.",
        ],
        most: 1,
        least: 2,
        explanation:
          "Safety issues need to be raised immediately, and owning the mistake with a plan to prevent it happening again builds trust. Waiting to see if something goes wrong is least effective: it could put people at risk. Redoing it quietly fixes the check but hides a process problem your supervisor should know about.",
      },
      {
        kind: "rate",
        scenario:
          "You find out that a university assignment you submitted for your apprenticeship accidentally included a paragraph copied from a website without a reference.",
        responses: [
          {
            text: "Contact your tutor, explain what happened and ask how to correct it.",
            rating: 4,
            why: "Being open shows integrity, and tutors can often help put an honest mistake right before it becomes a misconduct case.",
          },
          {
            text: "Say nothing and hope it isn't noticed.",
            rating: 1,
            why: "Plagiarism checks are common. If found, an unreported copy looks deliberate.",
          },
          {
            text: "Make sure you reference everything carefully in future, but leave this assignment as it is.",
            rating: 2,
            why: "Learns the lesson, but leaves an uncredited copy in submitted work.",
          },
          {
            text: "Ask a classmate whether they think it matters.",
            rating: 2,
            why: "Might help you think it through, but your tutor is the person who can actually resolve it.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "In a team meeting, your manager presents an idea you suggested to them as their own. Nobody else knows it was yours.",
        responses: [
          "Interrupt the meeting to say the idea was yours.",
          "Say nothing, ever: credit doesn't matter.",
          "Speak to your manager privately afterwards, mention that you'd like your contributions to be visible, and ask how best to do that.",
          "Tell your colleagues after the meeting that your manager took your idea.",
        ],
        most: 2,
        least: 3,
        explanation:
          "A private, constructive conversation raises the issue without embarrassing anyone and may simply be an oversight. Complaining to colleagues is least effective: it spreads resentment and damages your relationship with your manager without fixing anything. Interrupting publicly is likely to backfire, and saying nothing at all means it may keep happening.",
      },
    ],
  },
  {
    slug: "sjt-communication",
    category: "situational",
    title: "Communication and remote working",
    description: "Emails, video calls, misunderstandings and keeping people informed.",
    timeLimit: 9 * 60,
    instructions: INSTRUCTIONS,
    questions: [
      {
        kind: "most-least",
        scenario:
          "You're working from home and have been stuck on a task for most of the morning. Your team is busy and you don't want to disturb anyone.",
        responses: [
          "Keep trying on your own until the end of the day.",
          "Send a short message to a colleague or your manager explaining what you've tried and asking for ten minutes of their time when they're free.",
          "Move on to something else and come back to it next week.",
          "Post in the main team channel that the task is impossible.",
        ],
        most: 1,
        least: 3,
        explanation:
          "A specific, considerate request for help is the quickest way to get unstuck and shows you've tried first. Declaring the task impossible to the whole team is least effective: it's unprofessional and unlikely to get useful help. Struggling all day or parking it without telling anyone delays work that others may depend on.",
      },
      {
        kind: "rate",
        scenario:
          "An email you sent to the whole team has been misread, and two colleagues think a deadline has moved when it hasn't.",
        responses: [
          {
            text: "Send a short, clear follow-up to everyone correcting the misunderstanding.",
            rating: 4,
            why: "Fixes the confusion quickly for everyone who received the original email.",
          },
          {
            text: "Message only the two colleagues who misread it.",
            rating: 3,
            why: "Corrects the people you know about, but others may also have misread it.",
          },
          {
            text: "Leave it: they should have read the email more carefully.",
            rating: 1,
            why: "The deadline is at risk whoever is at fault, and fixing it takes only a minute.",
          },
          {
            text: "Ask your manager to send a correction on your behalf.",
            rating: 2,
            why: "Gets it corrected, but uses your manager's time for something you can easily do yourself.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "On a video call with a client, you realise you have no idea what one of the technical terms they keep using means.",
        responses: [
          "Nod along and try to work it out later.",
          "Ask them politely to explain what they mean by the term, so you can be sure you understand their requirements.",
          "Search for the term on your phone during the call while they're talking.",
          "Stay quiet for the rest of the call in case you say something wrong.",
        ],
        most: 1,
        least: 3,
        explanation:
          "A brief clarifying question is professional and avoids building work on a misunderstanding. Withdrawing from the call entirely is least effective: you lose the chance to contribute and to understand the client. Nodding along risks getting their requirements wrong, and searching during the call means you miss what is being said.",
      },
      {
        kind: "rate",
        scenario:
          "You've been asked to write a summary of a long technical report for senior managers who have very little time.",
        responses: [
          {
            text: "Start with the main conclusion and what you need from them, then give the key supporting points briefly.",
            rating: 4,
            why: "Busy readers get the most important information first and can stop reading once they have what they need.",
          },
          {
            text: "Follow the same structure as the report, just shorter.",
            rating: 2,
            why: "Shorter, but the key message may still be buried at the end.",
          },
          {
            text: "Include every detail so nobody can say anything was missed.",
            rating: 1,
            why: "Defeats the purpose of a summary for readers with little time.",
          },
          {
            text: "Ask one of the managers what they most need to know before writing it.",
            rating: 3,
            why: "Useful for focusing the summary, as long as it doesn't delay the work too much.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "You need to give a colleague feedback that their part of a shared document has several errors.",
        responses: [
          "Fix the errors yourself without telling them.",
          "Point out the errors in a reply-all email to the whole team.",
          "Talk to them directly, show them the specific errors and offer to help check the rest.",
          "Leave anonymous comments on the document.",
        ],
        most: 2,
        least: 1,
        explanation:
          "Specific, private and supportive feedback helps them fix the problem and learn from it. Calling out errors to the whole team is least effective: it embarrasses them and damages trust. Silently fixing errors means they won't learn, and anonymous comments can feel impersonal.",
      },
      {
        kind: "rate",
        scenario:
          "You'll be on study leave for a week for your degree, and you're in the middle of a project that others depend on.",
        responses: [
          {
            text: "Write a short handover note covering where things are, what's next and who to ask, and share it before you go.",
            rating: 4,
            why: "Keeps the project moving and shows you're thinking about the impact on others.",
          },
          {
            text: "Set an out-of-office reply and leave the rest until you're back.",
            rating: 2,
            why: "Lets people know you're away, but doesn't help them carry on with the work.",
          },
          {
            text: "Tell your manager you're away and let them sort it out.",
            rating: 2,
            why: "Your manager should know, but you're best placed to explain where the work has got to.",
          },
          {
            text: "Keep checking your work emails throughout your study week to answer questions.",
            rating: 2,
            why: "Well meant, but it eats into time that's protected for study. A good handover should make it unnecessary.",
          },
        ],
      },
    ],
  },
  {
    slug: "sjt-priorities",
    category: "situational",
    title: "Priorities and pressure",
    description: "Competing deadlines, interruptions, exams and saying no.",
    timeLimit: 9 * 60,
    instructions: INSTRUCTIONS,
    questions: [
      {
        kind: "most-least",
        scenario:
          "You have a university assignment due in three days and your manager has just asked you to cover for a sick colleague this week.",
        responses: [
          "Agree to cover, and plan to stay up late to finish the assignment.",
          "Explain the assignment deadline to your manager and discuss how you can help without missing it, such as covering part of the work.",
          "Say no without explaining why.",
          "Agree, then ask your tutor for an extension without mentioning it to your manager.",
        ],
        most: 1,
        least: 2,
        explanation:
          "Being open about both commitments lets your manager make a sensible plan, and apprentice employers expect to support your study time. Refusing without explanation is least effective: it looks unhelpful and gives your manager nothing to work with. Staying up late risks both pieces of work, and an extension may not be granted.",
      },
      {
        kind: "rate",
        scenario:
          "A colleague keeps interrupting you with questions while you're trying to finish an urgent piece of work.",
        responses: [
          {
            text: "Explain that you're on a tight deadline, and suggest a time later today when you can help properly.",
            rating: 4,
            why: "Protects your focus while still offering help, and sets expectations kindly.",
          },
          {
            text: "Answer every question as it comes, even though your work is slipping.",
            rating: 2,
            why: "Helpful in the moment, but the urgent work suffers.",
          },
          {
            text: "Put headphones on and ignore them.",
            rating: 1,
            why: "Avoids the interruptions but damages the relationship without explanation.",
          },
          {
            text: "Point them to a colleague or guide who might be able to help in the meantime.",
            rating: 3,
            why: "Keeps them moving without derailing your work, though you should check the person you suggest has time.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "You've been given a task with a deadline you think is unrealistic, but you're new and don't want to seem negative.",
        responses: [
          "Accept the deadline and say nothing, then do your best.",
          "Break the task down, estimate how long each part will take, and share this with your manager to agree a realistic deadline or what to prioritise.",
          "Tell your manager that the deadline is unrealistic and leave it at that.",
          "Ask a colleague to do half of it without telling your manager.",
        ],
        most: 1,
        least: 3,
        explanation:
          "A reasoned estimate turns a worry into a practical discussion and shows good planning. Quietly handing off half the work is least effective: your manager loses track of who is doing what, and it isn't your decision to make. Saying nothing risks missing the deadline, and complaining without evidence or options doesn't help solve the problem.",
      },
      {
        kind: "rate",
        scenario:
          "It's the week before your end-point assessment, and you're feeling very stressed and struggling to sleep.",
        responses: [
          {
            text: "Talk to your manager or apprenticeship coach about how you're feeling and what support might help.",
            rating: 4,
            why: "They want you to succeed and can often adjust workload or offer support you didn't know about.",
          },
          {
            text: "Work longer hours so you feel fully prepared.",
            rating: 1,
            why: "More hours on less sleep usually makes performance worse, not better.",
          },
          {
            text: "Make a simple revision plan, with breaks and regular sleep, and stick to it.",
            rating: 3,
            why: "A practical way to regain control, though talking to someone may help too.",
          },
          {
            text: "Keep it to yourself so nobody thinks you can't cope.",
            rating: 1,
            why: "Hiding stress tends to make it worse, and support is available.",
          },
        ],
      },
      {
        kind: "most-least",
        scenario:
          "Two senior colleagues each ask you to make their task your top priority for today. You can only finish one.",
        responses: [
          "Do the one for the colleague you like more.",
          "Let both colleagues know about the clash and ask them, or your manager, to agree which comes first.",
          "Try to do both at once and finish neither properly.",
          "Do whichever was asked first and tell the other colleague afterwards.",
        ],
        most: 1,
        least: 0,
        explanation:
          "Raising the clash lets the people with the full picture decide what matters most. Choosing based on who you like is least effective: it's unfair and ignores the needs of the work. Splitting your time risks both tasks failing, and first-come-first-served may not reflect which is more urgent.",
      },
      {
        kind: "rate",
        scenario:
          "You've finished all your tasks for the day an hour early.",
        responses: [
          {
            text: "Ask your manager or team if there's anything you can help with.",
            rating: 4,
            why: "Shows initiative and makes good use of your time.",
          },
          {
            text: "Use the time to work on your apprenticeship portfolio or learn something relevant to your role.",
            rating: 3,
            why: "A productive use of time, ideally after checking the team doesn't need help first.",
          },
          {
            text: "Leave early without telling anyone.",
            rating: 1,
            why: "Unprofessional: your working hours are agreed, and colleagues may need you.",
          },
          {
            text: "Look busy until the end of the day.",
            rating: 1,
            why: "Wastes an hour that could have helped the team or your development.",
          },
        ],
      },
    ],
  },
];
