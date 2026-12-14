export type Principle = {
  slug: string;
  number: string;
  title: string;
  kicker: string;
  summary: string;
  notes: string[];
  goldenRule: string;
  pitfall: string;
  examples: [string, string];
  exercise: string;
  exam: string[];
  tip: string;
  question: string;
  keywords: string[];
};

export const PRINCIPLES: Principle[] = [
  {
    slug: "color-theory",
    number: "01",
    title: "Color Theory",
    kicker: "Hue, harmony and the 60-30-10 rule",
    summary:
      "Colour sets mood, directs attention and carries meaning before a single word is read. Work from the colour wheel — hue, saturation and value — and choose a deliberate scheme rather than picking colours one at a time.",
    notes: [
      "Hue is the colour family, saturation its intensity, value its lightness. Value does most of the work for legibility.",
      "The 60-30-10 rule: about 60% dominant colour (usually a quiet background), 30% secondary, 10% accent for the things that must be noticed.",
      "Schemes to know: complementary (opposites), analogous (neighbours), triadic (three evenly spaced) and monochromatic (one hue, many values).",
    ],
    goldenRule:
      "Follow 60-30-10: let one colour dominate, one support, and save the accent for the single thing you most want seen.",
    pitfall:
      "Giving every element its own bright colour. When everything shouts, nothing is heard — and the palette stops meaning anything.",
    examples: [
      "This page: warm ivory covers roughly 60% of the surface, deep teal ink carries about 30% in headings and buttons, and terracotta appears only in the 10% that needs your eye — numbers, rules and key marks.",
      "A café menu board: chalk-black background (60), cream lettering (30), and one mustard yellow kept for the day's special (10). Customers find the special in under a second.",
    ],
    exercise:
      "Screenshot an interface or poster you like. Pick its three main colours and estimate each one's share of the area. Is it close to 60-30-10? Now imagine the accent on a different element and note where your eye would go instead.",
    exam: [
      "Hue, saturation, value; schemes: complementary, analogous, triadic, monochromatic.",
      "60-30-10 = dominant / secondary / accent proportions.",
      "Colour carries mood and meaning, but must never be the only way information is conveyed.",
    ],
    tip: "Here's my colour tip: choose three colours, not ten. Sixty percent calm background, thirty percent supporting tone, and ten percent accent for what matters most.",
    question:
      "If you could keep only one accent colour in your design, which single element would deserve it — and why?",
    keywords: [
      "color",
      "colour",
      "hue",
      "palette",
      "60-30-10",
      "60 30 10",
      "60/30/10",
      "saturation",
      "complementary",
      "analogous",
      "triadic",
      "monochrom",
      "tint",
    ],
  },
  {
    slug: "typography",
    number: "02",
    title: "Typography",
    kicker: "Giving words a clear voice",
    summary:
      "Typography is how written language is given a voice. Typeface, size, weight, line length and spacing decide whether text is merely present or actually read.",
    notes: [
      "Limit yourself to two typefaces: one for display, one for reading. Build variety through size and weight instead.",
      "Set a clear type scale (for example 16 / 20 / 28 / 40) so hierarchy is visible at a glance.",
      "Comfortable reading: 45–75 characters per line, with line-height around 1.4–1.6 for body text.",
    ],
    goldenRule:
      "Two typefaces, one clear scale: readers should know what is a heading, what is body and what is a caption without thinking.",
    pitfall:
      "Mixing four or five fonts, or setting long paragraphs in decorative or all-caps type. It looks busy and tires the reader.",
    examples: [
      "This notebook pairs Fraunces, a serif with character, for headings with Plus Jakarta Sans for body copy. Each has one job, so the page stays calm.",
      "A lecture slide with a 40pt bold heading, 24pt body and a 16pt source note — three sizes only. The audience at the back still knows where to look first.",
    ],
    exercise:
      "Take a heading and a paragraph. Set both in one typeface, using only size and weight to separate them. Then narrow the column until each line holds about 60 characters and compare how it reads.",
    exam: [
      "Serif vs sans-serif; display vs body faces; hierarchy through size, weight and spacing.",
      "Legibility (telling letters apart) vs readability (ease of reading passages).",
      "Line length 45–75 characters; line-height about 1.4–1.6; limit typefaces to two.",
    ],
    tip: "My typography tip: pick two typefaces and stop. Then let size and weight do the talking. If a reader can't tell heading from body in one glance, the scale needs more contrast.",
    question:
      "Look at your heading and your body text — what exactly makes them different, and is that difference big enough to notice from across the room?",
    keywords: [
      "typography",
      "typeface",
      "font",
      "serif",
      "kerning",
      "leading",
      "line height",
      "line-height",
      "line length",
      "tracking",
      "type scale",
      "legib",
      "heading",
    ],
  },
  {
    slug: "layout-grid",
    number: "03",
    title: "Layout & Grid Systems",
    kicker: "The invisible scaffolding",
    summary:
      "A grid is the invisible scaffolding of a design. Columns, gutters and margins give every element a logical place, so pages feel related and content is easy to scan.",
    notes: [
      "Common systems: the 12-column grid for screens, modular grids for dense content, and the rule of thirds for images.",
      "Use one spacing unit (such as 8px) and its multiples, so every gap relates to every other gap.",
      "White space is an active part of the layout — it groups, separates and gives the eye a rest.",
    ],
    goldenRule:
      "Decide the grid before placing content, then let every element start and end on it.",
    pitfall:
      "Positioning items by eye, one at a time. Small misalignments pile up and the page feels unsettled, even if nobody can say why.",
    examples: [
      "A news homepage on a 12-column grid: the lead story spans 8 columns, the sidebar 4, and three secondary stories take 4 each below. Different sizes, one underlying rhythm.",
      "The study pages in this app: notes sit in a wide reading column while the tutor keeps a fixed narrow column — the same two-column grid on every page.",
    ],
    exercise:
      "Print or screenshot a magazine spread and draw a line along every edge where content starts or stops. Count the columns you discover, and circle anything that breaks the grid on purpose.",
    exam: [
      "Grid anatomy: columns, gutters, margins, modules.",
      "12-column, modular and baseline grids; rule of thirds.",
      "Consistent spacing units and deliberate white space create rhythm and scannability.",
    ],
    tip: "My layout tip: set up your columns and spacing first, before a single picture goes in. A grid isn't a cage — it's what lets you break a rule on purpose and have it look intentional.",
    question:
      "If you drew a line along every edge in your layout, how many different lines would you need — and could you halve that number?",
    keywords: [
      "layout",
      "grid",
      "column",
      "gutter",
      "margin",
      "white space",
      "whitespace",
      "rule of thirds",
      "composition",
      "wireframe",
    ],
  },
  {
    slug: "visual-balance",
    number: "04",
    title: "Visual Balance",
    kicker: "Distributing visual weight",
    summary:
      "Balance is how visual weight is distributed across a composition. Size, colour, density and position all add weight; a balanced design feels stable, an unbalanced one feels as if it is tipping.",
    notes: [
      "Symmetrical balance mirrors both sides — formal and calm.",
      "Asymmetrical balance offsets one large element with several smaller ones, or with empty space — livelier, and harder to get right.",
      "Radial balance arranges elements around a central point.",
    ],
    goldenRule:
      "Weigh the page: every heavy element needs a counterweight — another element, or deliberate empty space.",
    pitfall:
      "Stacking the image, heading and button in one corner and leaving the rest accidentally empty. The page looks unfinished rather than minimal.",
    examples: [
      "A product page where a large photo on the left is balanced by a compact block on the right: bold heading, two lines of text, one strong button. Smaller, but dense and dark, so it carries equal weight.",
      "A wedding invitation centred on its vertical axis, with names, date and venue mirrored left to right. The symmetry signals formality before a word is read.",
    ],
    exercise:
      "Squint at your design until it blurs into dark and light shapes. Does one side feel heavier? Move or resize one element until the blurred shapes feel level.",
    exam: [
      "Visual weight comes from size, colour and value, texture, density and position.",
      "Types of balance: symmetrical, asymmetrical, radial.",
      "Empty space has weight and can balance a heavy element.",
    ],
    tip: "My balance tip: squint. When the details blur, you'll see the heavy shapes. If one side sinks, give it a counterweight — or more breathing space on the other.",
    question: "Which element on your page is the heaviest, and what is currently balancing it?",
    keywords: ["balance", "symmetr", "visual weight", "radial", "counterweight", "lopsided"],
  },
  {
    slug: "contrast-accessibility",
    number: "05",
    title: "Contrast & Accessibility",
    kicker: "Legible for everyone — WCAG contrast",
    summary:
      "Contrast is difference made visible — light against dark, large against small, bold against fine. It creates emphasis, and between text and background it decides whether people can read your work at all.",
    notes: [
      "WCAG level AA asks for a contrast ratio of at least 4.5:1 for normal text, and 3:1 for large text (about 24px, or 19px bold) and for interface components.",
      "Level AAA raises this to 7:1 for normal text and 4.5:1 for large text.",
      "Never rely on colour alone: pair it with text, icons or patterns so everyone receives the same message.",
    ],
    goldenRule:
      "Check the numbers: body text must reach at least 4.5:1 against its background — if it fails, it isn't finished.",
    pitfall:
      "Pale grey text on a white background, or text set straight onto a busy photo. It may look refined on your monitor and be unreadable on a phone in sunlight.",
    examples: [
      "Warm charcoal text (#1C1917) on this ivory page (#FAF8F5) has a contrast ratio of roughly 16:1 — far above the 4.5:1 minimum. A light grey such as #A8A29E on the same page reaches only about 2.4:1 and fails.",
      "An error on a form shown with a red border, a warning icon and the words 'Enter a valid email'. Three signals, so the message survives even when the red is not perceived.",
    ],
    exercise:
      "Pick three text styles from a site you use. Run each text and background pair through a contrast checker and note which pass AA at 4.5:1. Fix one failing pair by changing only its lightness.",
    exam: [
      "Contrast creates hierarchy and emphasis through value, size, weight, colour and shape.",
      "WCAG AA: 4.5:1 for normal text, 3:1 for large text and UI components. AAA: 7:1 and 4.5:1.",
      "Do not use colour as the only means of conveying information.",
    ],
    tip: "My contrast tip: don't trust your eyes on a good screen. Measure it. Four point five to one for body text is the floor, not the goal.",
    question:
      "Would your text still be readable on a cheap phone, outdoors, by someone who left their glasses at home?",
    keywords: [
      "contrast",
      "accessib",
      "wcag",
      "4.5",
      "a11y",
      "colour blind",
      "color blind",
      "colorblind",
      "colour-blind",
      "ratio",
      "screen reader",
      "alt text",
    ],
  },
  {
    slug: "alignment",
    number: "06",
    title: "Alignment",
    kicker: "Shared lines, deliberate order",
    summary:
      "Alignment connects elements by placing them along shared invisible lines. It is the quickest way to make a design look deliberate and organised.",
    notes: [
      "Edge alignment (left, right, top, bottom) creates a strong line the eye can follow. Left alignment is easiest for long text in left-to-right languages.",
      "Centre alignment suits short, formal content — titles, invitations — not paragraphs.",
      "Nothing should be placed arbitrarily: every item should line up with something else on the page.",
    ],
    goldenRule: "Every element should share an edge or an axis with at least one other element.",
    pitfall:
      "Mixing centred headings, left-aligned text and right-aligned buttons in one block. Each choice is defensible; together they leave no line for the eye to follow.",
    examples: [
      "A CV where dates, job titles and descriptions each start on their own shared left edge. A recruiter can run a finger down one line and read every date.",
      "A card whose image, title, text and button all share the same left edge and padding — it reads as one object, not four.",
    ],
    exercise:
      "Open a design of yours and drag a guide to the left edge of the first text block. Count how many other elements touch that guide. Nudge two strays onto it and compare before and after.",
    exam: [
      "Alignment creates order and visual connection through shared edges or axes.",
      "Types: left, right, centre, justified; edge alignment vs centre alignment.",
      "Avoid mixing alignments within one group; left-align body text for readability.",
    ],
    tip: "My alignment tip: find one strong line and commit to it. If you nudge something and it lines up with nothing, it's in the wrong place.",
    question:
      "If you drew one vertical line down your design, how many elements would start exactly on it?",
    keywords: ["align", "centred", "centered", "justif", "line up", "lined up", "ragged"],
  },
  {
    slug: "repetition-consistency",
    number: "07",
    title: "Repetition & Consistency",
    kicker: "Decide once, reuse everywhere",
    summary:
      "Repetition reuses visual decisions — colours, type styles, shapes, spacing — so a design reads as one coherent whole. Consistency lets people learn a pattern once and rely on it everywhere.",
    notes: [
      "Repeat deliberately: the same heading style, the same button shape, the same icon weight on every page or slide.",
      "A style guide or design system records these decisions so a team can repeat them without guessing.",
      "Break the pattern only to signal that something is genuinely different or important.",
    ],
    goldenRule: "Make a decision once, then reuse it everywhere: same job, same look.",
    pitfall:
      "Styling each slide or screen from scratch — three different button shapes, headings that change size from page to page. People must relearn the design every time.",
    examples: [
      "A slide deck where every slide keeps the title in the same spot, the same two colours and the same footer. By slide three the audience stops decoding the layout and listens to the content.",
      "In this app every module repeats the same order — summary, Golden Rule, Common Pitfall, Practical Example — so by the second one you already know where to look.",
    ],
    exercise:
      "List every distinct button, heading and colour style in a project. Wherever two styles do the same job, merge them into one and note how the pages feel afterwards.",
    exam: [
      "Repetition builds unity, rhythm and brand recognition.",
      "Consistency reduces learning effort — the basis of style guides and design systems.",
      "Intentional variation of a repeated pattern creates emphasis.",
    ],
    tip: "My consistency tip: if two things do the same job, they should look the same. Decide once, write it down, and repeat it without apology.",
    question:
      "How many different button styles does your design have, and how many different jobs do buttons actually do?",
    keywords: [
      "repetition",
      "repeat",
      "consisten",
      "style guide",
      "design system",
      "rhythm",
      "unity",
      "brand",
    ],
  },
  {
    slug: "proximity",
    number: "08",
    title: "Proximity",
    kicker: "Gestalt grouping through space",
    summary:
      "Proximity is the Gestalt idea that things placed close together are seen as belonging together. Spacing alone can group, separate and explain relationships — no boxes or lines needed.",
    notes: [
      "Related items go near each other; unrelated items get clear space between them.",
      "Space inside a group should be smaller than the space between groups.",
      "It sits beside the other Gestalt grouping laws: similarity, continuity, closure and common region.",
    ],
    goldenRule:
      "Closer means related: keep the space within a group tighter than the space between groups.",
    pitfall:
      "Even spacing everywhere. When a label sits exactly halfway between two fields, nobody knows which one it describes.",
    examples: [
      "A sign-up form where each label sits 4px above its own field and 24px below the previous one. No borders needed — the spacing says which label belongs to which box.",
      "A business card with name and role together, then a gap, then phone, email and address as a second cluster. Two groups instead of seven loose lines.",
    ],
    exercise:
      "Take a cluttered flyer and, without adding lines or boxes, regroup its content into three clusters using only spacing. Check that each cluster could be named in two words.",
    exam: [
      "Gestalt law of proximity: nearness implies relationship.",
      "Within-group spacing is smaller than between-group spacing.",
      "Related Gestalt principles: similarity, continuity, closure, common region, figure–ground.",
    ],
    tip: "My proximity tip: space is a sentence. Put related things close, push unrelated things apart, and your reader understands the structure before reading a word.",
    question:
      "Looking only at the gaps, how many groups does your design appear to have — and is that the number you intended?",
    keywords: ["proximity", "gestalt", "grouping", "close together", "cluster", "nearness"],
  },
];

export const GENERAL_TOPIC = "general";

export function findPrinciple(slug: string | undefined): Principle | undefined {
  return PRINCIPLES.find((p) => p.slug === slug);
}
