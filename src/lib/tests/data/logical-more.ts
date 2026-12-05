import type { FigureItem, Question, Test } from "@/lib/tests/types";

// More original logical reasoning practice. Grid cells are numbered 0–8, left to right, top to bottom.

type Shape = FigureItem["shape"];
const s = (shape: Shape, cell: number, filled = false, rotate?: number): FigureItem => ({ shape, cell, filled, rotate });
const many = (shape: Shape, n: number) => Array.from({ length: n }, (_, i) => s(shape, i, true));
/** Three squares along the top row, with `on` saying which are shaded. */
const row = (on: [boolean, boolean, boolean]) => on.map((f, i) => s("square", i, f));

/** A number series question: the answer is computed by the caller and checked against the options. */
const series = (terms: number[], options: number[], answer: number, explanation: string): Question => ({
  kind: "choice",
  prompt: `What number comes next? ${terms.join(", ")}, ?`,
  options: options.map(String),
  answer: options.indexOf(answer),
  explanation,
});

export const moreLogicalTests: Test[] = [
  {
    slug: "logical-number-series",
    category: "logical",
    title: "Logical reasoning: number series",
    description: "Find the rule behind each sequence of numbers and work out what comes next.",
    timeLimit: 8 * 60,
    instructions: [
      "Each question shows a sequence of numbers that follows a rule. Work out the rule and choose the number that comes next.",
      "Rules can involve adding, subtracting, multiplying, alternating between two steps, or differences that change each time.",
      "Real number series tests usually allow about 45 seconds per question.",
    ],
    questions: [
      series([3, 7, 11, 15, 19], [21, 22, 23, 24, 27], 23, "Add 4 each time: 19 + 4 = 23."),
      series([2, 6, 18, 54], [72, 108, 148, 162, 216], 162, "Multiply by 3 each time: 54 × 3 = 162."),
      series([1, 4, 9, 16, 25], [30, 34, 36, 49, 41], 36, "These are square numbers: 1², 2², 3², 4², 5². Next is 6² = 36."),
      series([5, 8, 12, 17, 23], [28, 29, 30, 31, 33], 30, "The gaps grow by one each time: +3, +4, +5, +6, so next is +7. 23 + 7 = 30."),
      series([100, 91, 83, 76, 70], [64, 65, 66, 63, 60], 65, "The gaps shrink by one each time: −9, −8, −7, −6, so next is −5. 70 − 5 = 65."),
      series([1, 1, 2, 3, 5, 8], [11, 12, 13, 14, 16], 13, "Each number is the sum of the two before it: 5 + 8 = 13."),
      series([2, 5, 11, 23, 47], [94, 95, 96, 93, 71], 95, "Double the number and add 1: 47 × 2 + 1 = 95."),
      series([64, 32, 48, 24, 36], [12, 18, 24, 54, 72], 18, "The steps alternate: halve, then multiply by 1.5. After 36 comes a halving: 36 ÷ 2 = 18."),
      series([3, 4, 8, 9, 18, 19], [20, 36, 37, 38, 40], 38, "The steps alternate: add 1, then double. After 19 comes a doubling: 19 × 2 = 38."),
      series([1, 2, 6, 24, 120], [240, 480, 600, 720, 840], 720, "Multiply by 2, then 3, then 4, then 5, so next multiply by 6: 120 × 6 = 720."),
    ],
  },
  {
    slug: "logical-deductive-statements",
    category: "logical",
    title: "Logical reasoning: conditions and orders",
    description: "If-then statements, either-or choices, rankings and seating plans.",
    timeLimit: 10 * 60,
    instructions: [
      "Each question gives you some statements. Assume they are all true, even if they seem unlikely.",
      "Choose the conclusion that must follow. A conclusion that could be true, but doesn't have to be, is wrong.",
      "For ordering and seating questions, sketch the positions on rough paper.",
    ],
    questions: [
      {
        kind: "choice",
        prompt: "If it rains, the match is cancelled. The match was not cancelled. Which of these must be true?",
        options: ["It rained.", "It did not rain.", "The match was moved indoors.", "It cannot be determined whether it rained."],
        answer: 1,
        explanation: "Rain always leads to cancellation. Since the match wasn't cancelled, it can't have rained.",
      },
      {
        kind: "choice",
        prompt: "If it rains, the match is cancelled. The match was cancelled. Which of these must be true?",
        options: ["It rained.", "It did not rain.", "It cannot be determined whether it rained.", "The match will be replayed."],
        answer: 2,
        explanation: "Rain is one reason for cancelling, but the statements don't say it's the only one. The match could have been cancelled for another reason.",
      },
      {
        kind: "choice",
        prompt: "Everyone in the IT team has a work laptop. Ravi has a work laptop. Which of these must be true?",
        options: ["Ravi is in the IT team.", "Ravi is not in the IT team.", "Only the IT team have work laptops.", "It cannot be determined whether Ravi is in the IT team."],
        answer: 3,
        explanation: "Everyone in IT has a laptop, but other people may have one too, so Ravi could be in any team.",
      },
      {
        kind: "choice",
        prompt: "Amir finished the race before Bella. Chloe finished after Bella. Dan finished before Amir. Who finished second?",
        options: ["Amir", "Bella", "Chloe", "Dan"],
        answer: 0,
        explanation: "Dan is before Amir, Amir before Bella and Bella before Chloe, so the order is Dan, Amir, Bella, Chloe. Amir is second.",
      },
      {
        kind: "choice",
        prompt: "Some engineers are managers. All managers attend leadership training. Which of these must be true?",
        options: [
          "All engineers attend leadership training.",
          "Some engineers attend leadership training.",
          "No engineers attend leadership training.",
          "Everyone who attends leadership training is a manager.",
        ],
        answer: 1,
        explanation: "The engineers who are managers must attend training, so at least some engineers do. Nothing is said about the others.",
      },
      {
        kind: "choice",
        prompt: "None of the interns have parking permits. Everyone who drives to work has a parking permit. Which of these must be true?",
        options: ["Some interns drive to work.", "No interns drive to work.", "Everyone with a permit is an intern.", "Some people with permits are interns."],
        answer: 1,
        explanation: "Anyone who drives has a permit, and no intern has one, so no intern can drive to work.",
      },
      {
        kind: "choice",
        prompt: "The office is open on weekdays only. Today the office is open. Which of these must be true?",
        options: ["Today is Monday.", "Today is a weekday.", "Today is a weekend day.", "It cannot be determined what day it is."],
        answer: 1,
        explanation: "The office is only open on weekdays, so if it is open today, today must be a weekday. It needn't be Monday.",
      },
      {
        kind: "choice",
        prompt:
          "Five desks are in a row, numbered 1 to 5 from left to right. Priya sits at desk 3. Tom sits immediately to Priya's left. Uma sits at one end of the row, but not next to Tom. Which desk is Uma's?",
        options: ["Desk 1", "Desk 2", "Desk 4", "Desk 5"],
        answer: 3,
        explanation: "Tom is immediately left of desk 3, so he is at desk 2. The ends are desks 1 and 5. Desk 1 is next to Tom, so Uma must be at desk 5.",
      },
      {
        kind: "choice",
        prompt: "Every report was checked by either Jo or Kai. Kai checked none of the finance reports. Which of these must be true?",
        options: ["Jo checked all of the finance reports.", "Kai checked all of the other reports.", "Jo checked only finance reports.", "Some finance reports weren't checked."],
        answer: 0,
        explanation: "Every report was checked by Jo or Kai. Kai checked no finance reports, so Jo must have checked all of them. Nothing says what else either person checked.",
      },
      {
        kind: "choice",
        prompt: "The outage was caused by either the server or the network, but not both. The server was working normally throughout. Which of these must be true?",
        options: ["The server caused the outage.", "The network caused the outage.", "Neither caused the outage.", "It cannot be determined what caused the outage."],
        answer: 1,
        explanation: "One of the two caused it. The server was working normally, so it must have been the network.",
      },
    ],
  },
  {
    slug: "logical-shape-patterns",
    category: "logical",
    title: "Logical reasoning: shape patterns",
    description: "More inductive reasoning: movement, rotation, shading and an odd one out.",
    timeLimit: 8 * 60,
    instructions: [
      "Each question shows a series of figures that follows one or more rules. Work out the rules and choose the figure that comes next.",
      "Rules can involve movement, rotation, the number of shapes, the type of shape or shading. Some questions combine two rules.",
      "The last question asks you to spot the odd one out instead.",
      "Real inductive reasoning tests usually allow about a minute per question.",
    ],
    questions: [
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [[s("square", 8, true)], [s("square", 7, true)], [s("square", 6, true)], [s("square", 3, true)]],
        options: [[s("square", 4, true)], [s("square", 0, true)], [s("square", 1, true)], [s("square", 6, true)], [s("square", 2, true)]],
        answer: 1,
        explanation: "The square moves one place anticlockwise around the edge of the grid each time. After the left-middle square, it moves to the top-left corner.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [many("triangle", 5), many("triangle", 4), many("triangle", 3), many("triangle", 2)],
        options: [many("triangle", 2), many("circle", 1), many("triangle", 1), many("triangle", 3), many("square", 1)],
        answer: 2,
        explanation: "One triangle is removed each time, so the next figure has a single triangle.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [[s("arrow", 4, true, 0)], [s("arrow", 4, true, 270)], [s("arrow", 4, true, 180)], [s("arrow", 4, true, 90)]],
        options: [[s("arrow", 4, true, 90)], [s("arrow", 4, true, 180)], [s("arrow", 4, true, 45)], [s("arrow", 4, true, 0)], [s("arrow", 4, true, 270)]],
        answer: 3,
        explanation: "The arrow turns 90° anticlockwise each time: up, left, down, right. Next it points up again.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [
          [s("circle", 0, true), s("diamond", 4, true)],
          [s("circle", 1, true), s("diamond", 4, false)],
          [s("circle", 2, true), s("diamond", 4, true)],
          [s("circle", 5, true), s("diamond", 4, false)],
        ],
        options: [
          [s("circle", 8, true), s("diamond", 4, false)],
          [s("circle", 7, true), s("diamond", 4, true)],
          [s("circle", 8, true), s("diamond", 4, true)],
          [s("circle", 5, true), s("diamond", 4, true)],
          [s("circle", 6, true), s("diamond", 4, false)],
        ],
        answer: 2,
        explanation:
          "Two rules: the circle moves one place clockwise around the edge, and the diamond in the centre alternates between shaded and empty. Next, the circle is in the bottom-right corner and the diamond is shaded.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [row([true, false, false]), row([false, true, false]), row([false, false, true]), row([true, false, false])],
        options: [row([false, true, false]), row([true, true, false]), row([false, false, true]), row([true, false, false]), row([true, false, true])],
        answer: 0,
        explanation: "The shaded square moves one place to the right each time, going back to the left after the end. Next, the middle square is shaded.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [
          [s("diamond", 1, true)],
          [s("triangle", 4, true)],
          [s("circle", 7, true)],
          [s("diamond", 1, true)],
          [s("triangle", 4, true)],
        ],
        options: [[s("circle", 1, true)], [s("circle", 4, true)], [s("triangle", 7, true)], [s("diamond", 7, true)], [s("circle", 7, true)]],
        answer: 4,
        explanation:
          "Two rules: the shapes repeat diamond, triangle, circle, and the shape moves down the middle column, going back to the top after the bottom. Next is a circle at the bottom.",
      },
      {
        kind: "figures",
        prompt: "Which figure comes next in the series?",
        sequence: [many("circle", 1), many("circle", 3), many("circle", 5), many("circle", 7)],
        options: [many("circle", 8), many("square", 9), many("circle", 9), many("circle", 7), many("circle", 6)],
        answer: 2,
        explanation: "Two circles are added each time, so after seven comes nine.",
      },
      {
        kind: "figures",
        prompt: "Which figure is the odd one out?",
        sequence: [],
        options: [
          [s("square", 0, true), s("circle", 8)],
          [s("square", 2, true), s("circle", 6)],
          [s("square", 8, true), s("circle", 0)],
          [s("square", 0, true), s("circle", 2)],
          [s("square", 6, true), s("circle", 2)],
        ],
        answer: 3,
        explanation:
          "In four of the figures, the circle is in the corner diagonally opposite the shaded square. In the fourth figure it is in the corner next to it, along the top row.",
      },
    ],
  },
];
