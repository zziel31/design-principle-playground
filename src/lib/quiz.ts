export type QuizQuestion = {
  principle: string;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
};

export const QUIZ: QuizQuestion[] = [
  {
    principle: "color-theory",
    prompt: "In the 60-30-10 rule, what is the 10% reserved for?",
    options: ["The background colour", "Body text", "An accent colour for key elements", "White space"],
    answer: 2,
    explanation:
      "60% is the dominant colour, 30% the secondary, and the remaining 10% is the accent — kept small so it draws the eye to what matters most.",
  },
  {
    principle: "typography",
    prompt: "Which choice best supports comfortable reading of body text?",
    options: [
      "Lines of 45–75 characters with line-height near 1.5",
      "All-caps text in a decorative font",
      "Five typefaces for variety",
      "Lines as wide as the screen allows",
    ],
    answer: 0,
    explanation:
      "A moderate line length and generous line-height let the eye return to the next line easily. Very long lines and decorative type tire readers.",
  },
  {
    principle: "layout-grid",
    prompt: "In a grid system, what is a gutter?",
    options: [
      "The outer edge of the page",
      "The space between columns",
      "A column that holds images",
      "The baseline of a line of text",
    ],
    answer: 1,
    explanation:
      "Gutters are the gaps between columns. Margins are the space around the outside of the grid.",
  },
  {
    principle: "visual-balance",
    prompt:
      "A large photo on one side offset by a small, dense block of bold text on the other is an example of…",
    options: ["Symmetrical balance", "Radial balance", "Asymmetrical balance", "No balance at all"],
    answer: 2,
    explanation:
      "Asymmetrical balance uses different elements with equal visual weight. Symmetry would mirror the same elements on both sides.",
  },
  {
    principle: "contrast-accessibility",
    prompt: "What minimum contrast ratio does WCAG level AA require for normal-sized body text?",
    options: ["2:1", "3:1", "7:1", "4.5:1"],
    answer: 3,
    explanation:
      "AA requires 4.5:1 for normal text. 3:1 applies to large text and interface components, and 7:1 is the stricter AAA level.",
  },
  {
    principle: "alignment",
    prompt: "Which alignment is generally easiest to read for long paragraphs in English?",
    options: ["Centred", "Left-aligned", "Right-aligned", "Alternating by paragraph"],
    answer: 1,
    explanation:
      "Left alignment gives every line the same starting edge, so the eye finds the next line without searching.",
  },
  {
    principle: "repetition-consistency",
    prompt:
      "What is the main benefit of repeating the same heading, colour and button styles across pages?",
    options: [
      "Each page becomes a surprise",
      "Files become smaller",
      "People learn the pattern once and the design feels unified",
      "Less content is needed",
    ],
    answer: 2,
    explanation:
      "Repetition creates unity and lets people rely on what they have already learned — the reason style guides and design systems exist.",
  },
  {
    principle: "proximity",
    prompt: "According to the Gestalt principle of proximity, a form label should be…",
    options: [
      "Exactly halfway between two fields",
      "Closer to its own field than to any other",
      "The same colour as the field border",
      "Placed in a separate column",
    ],
    answer: 1,
    explanation:
      "Nearness implies relationship. A label closer to its own field is read as belonging to it, with no extra lines or boxes.",
  },
  {
    principle: "contrast-accessibility",
    prompt: "Why should colour never be the only way to show an error state?",
    options: [
      "Red ink is expensive to print",
      "Some people cannot perceive the colour difference, so the message is lost",
      "Colour slows down page loading",
      "WCAG forbids the colour red",
    ],
    answer: 1,
    explanation:
      "People with colour-vision differences may not see the change. Pair colour with text or an icon so the message always arrives.",
  },
  {
    principle: "color-theory",
    prompt:
      "Colours opposite each other on the colour wheel, such as blue and orange, form which scheme?",
    options: ["Analogous", "Monochromatic", "Complementary", "Triadic"],
    answer: 2,
    explanation:
      "Opposites are complementary and give the strongest contrast. Analogous colours sit next to each other on the wheel.",
  },
];

/** One point per correct answer; `missed` lists each principle with a wrong or unanswered question. */
export function scoreQuiz(answers: readonly (number | undefined)[]) {
  let correct = 0;
  const missed: string[] = [];
  QUIZ.forEach((q, i) => {
    if (answers[i] === q.answer) correct += 1;
    else if (!missed.includes(q.principle)) missed.push(q.principle);
  });
  return { correct, total: QUIZ.length, missed };
}
