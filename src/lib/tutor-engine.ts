import type { TeachingStyle } from "./avatar";
import { PRINCIPLES, findPrinciple, type Principle } from "./curriculum";

export type ReplySource = "builtin" | "proxy" | "gemini" | "openrouter";
export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatMessage = ChatTurn & { id: string; source?: ReplySource; note?: string };

export const SOURCE_LABEL: Record<ReplySource, string> = {
  builtin: "Built-in curriculum assistant",
  proxy: "Backend proxy",
  gemini: "Session Gemini API",
  openrouter: "Session OpenRouter API",
};

export type Intent =
  | "example"
  | "pitfall"
  | "exercise"
  | "summary"
  | "rule"
  | "explain"
  | "greeting"
  | "thanks"
  | "list";

export function detectPrinciple(text: string): Principle | undefined {
  const t = text.toLowerCase();
  let best: Principle | undefined;
  let bestScore = 0;
  for (const p of PRINCIPLES) {
    let score = t.includes(p.title.toLowerCase()) ? 3 : 0;
    for (const k of p.keywords) if (t.includes(k)) score += 1;
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  return best;
}

export function detectIntent(text: string): Intent {
  const t = text.toLowerCase().trim();
  if (t.length < 40 && /^(hi|hello|hey|salam|good (morning|afternoon|evening))\b/.test(t)) return "greeting";
  if (/\b(thanks|thank you|terima kasih|cheers)\b/.test(t)) return "thanks";
  if (/\b(exam|summary|summarise|summarize|revision|revise|recap|key points|cheat ?sheet)\b/.test(t)) return "summary";
  if (/\b(exercise|practise|activity|task|drill|homework)\b/.test(t)) return "exercise";
  if (/\b(pitfall|mistake|mistakes|avoid|go wrong|goes wrong)\b/.test(t)) return "pitfall";
  if (/\b(example|examples|case study|show me|real[- ]world)\b/.test(t)) return "example";
  if (/\b(golden rule|rule of thumb|main rule|key rule)\b/.test(t)) return "rule";
  if (/\b(all|list|eight|8)\b.*\b(principles|topics)\b|\bwhat (can|do) you (teach|cover)\b/.test(t)) return "list";
  return "explain";
}

function contextPrinciple(messages: readonly ChatTurn[], topic: string): Principle | undefined {
  const last = messages.at(-1);
  const fromText = last ? detectPrinciple(last.content) : undefined;
  if (fromText) return fromText;
  const selected = findPrinciple(topic);
  if (selected) return selected;
  for (let i = messages.length - 2; i >= 0; i--) {
    const m = messages[i];
    if (m?.role !== "user") continue;
    const p = detectPrinciple(m.content);
    if (p) return p;
  }
  return undefined;
}

const bullets = (items: readonly string[]) => items.map((i) => `- ${i}`).join("\n");

const INDEX = PRINCIPLES.map((p) => `- **${p.number} ${p.title}** — ${p.kicker}`).join("\n");

const GENERAL: Record<"example" | "pitfall" | "exercise" | "summary" | "explain", string> = {
  explain: `**The eight principles at a glance.** Good multimedia design isn't decoration — it's a set of decisions that help people see, read and understand.\n\n${INDEX}\n\nThey work as a team: a grid gives you alignment, proximity groups what the grid holds, and contrast tells the eye where to start.`,
  example: `**A practical example — one event poster, eight decisions.**\n\n- Colour: cream background, navy type, one coral accent on the date (60-30-10).\n- Typography: one serif for the title, one sans for details.\n- Grid and alignment: everything starts on the same left edge of a three-column grid.\n- Balance: a large title top-left, countered by a dense detail block bottom-right.\n- Contrast: navy on cream passes 4.5:1 comfortably.\n- Repetition: each detail line uses the same label style.\n- Proximity: date, time and venue sit together, well apart from the sponsor logos.`,
  pitfall:
    "**The most common pitfall across all eight.** Decorating before organising. Adding colours, fonts and effects to make a design 'pop' before deciding what should be read first. Start with hierarchy — what is first, second, third — and let every principle serve that order.",
  exercise:
    "**A quick exercise — the eight-point audit.** Take any slide, poster or screen and give it one mark out of two for each principle: colour proportions, typefaces, grid, balance, contrast ratio, alignment, repetition, proximity. Anything scoring zero is your first fix.",
  summary: `**Exam summary — all eight principles**\n${bullets(PRINCIPLES.map((p) => `${p.title}: ${p.goldenRule}`))}`,
};

function body(intent: Intent, p: Principle | undefined, style: TeachingStyle, exampleIndex: number): string {
  if (intent === "greeting")
    return "Hello, and welcome to the studio. Ask me about any of the eight design principles — or pick a topic above and use the quick prompts for an example, a pitfall, an exercise or an exam summary.";
  if (intent === "thanks")
    return "You're welcome. When you're ready, try the Practice Quiz — or ask me for an exercise and we'll put this to work.";
  if (intent === "list") return GENERAL.explain;
  if (!p) return GENERAL[intent === "rule" ? "summary" : intent];
  switch (intent) {
    case "example":
      return `**Practical example — ${p.title}.** ${p.examples[exampleIndex % 2 === 0 ? 0 : 1]}`;
    case "pitfall":
      return `**Common pitfall — ${p.title}.** ${p.pitfall}\n\n**How to avoid it:** ${p.goldenRule}`;
    case "exercise":
      return `**Quick exercise — ${p.title}.** ${p.exercise}`;
    case "summary":
      return `**Exam summary — ${p.title}**\n${bullets([...p.exam, `Golden Rule: ${p.goldenRule}`])}`;
    case "rule":
      return `**Golden Rule — ${p.title}.** ${p.goldenRule}`;
    case "explain":
      return style === "lecturer"
        ? `**${p.title}**\n${bullets(p.notes)}\n\n**Golden Rule:** ${p.goldenRule}`
        : `**${p.title}.** ${p.summary}\n\n${bullets(p.notes)}\n\n**Golden Rule:** ${p.goldenRule}`;
  }
}

const MENTOR_OPENERS: Record<Intent, string> = {
  explain: "Good place to start.",
  example: "Let's make it concrete.",
  pitfall: "Almost everyone trips on this at first, so you're in good company.",
  exercise: "Here's one you can do in ten minutes.",
  summary: "Here's what I'd keep on a revision card.",
  rule: "If you remember one thing, make it this.",
  greeting: "",
  thanks: "",
  list: "Happy to lay out the map.",
};

function shape(text: string, intent: Intent, p: Principle | undefined, style: TeachingStyle): string {
  if (intent === "greeting" || intent === "thanks") return text;
  const parts: string[] = [];
  if (style === "mentor") {
    parts.push(MENTOR_OPENERS[intent], text);
    parts.push(
      p
        ? `Would you like a real example, a common pitfall or a quick exercise on ${p.title} next?`
        : "Tell me which principle you'd like to open first.",
    );
  } else if (style === "socratic") {
    parts.push("Let me give you a little, then hand it back.", text);
    parts.push(
      `**Your turn:** ${p ? p.question : "Which of the eight do you think your current project is weakest on — and what makes you say so?"}`,
    );
  } else if (style === "critic") {
    parts.push("Imagine the work pinned up on the studio wall.", text);
    if (p) parts.push(intent === "pitfall" ? `**What I'd look for in the fix:** ${p.question}` : `**What I'd mark up first:** ${p.pitfall}`);
  } else {
    parts.push(text);
  }
  return parts.filter(Boolean).join("\n\n");
}

/** The built-in curriculum assistant: answers from the study notes, with no network or key. */
export function builtInReply(input: { messages: readonly ChatTurn[]; topic: string; style: TeachingStyle }): string {
  const last = input.messages.at(-1);
  const text = last?.content ?? "";
  const intent = detectIntent(text);
  const p = contextPrinciple(input.messages, input.topic);
  const earlierExamples = input.messages
    .slice(0, -1)
    .filter((m) => m.role === "user" && detectIntent(m.content) === "example").length;
  let reply = shape(body(intent, p, input.style, earlierExamples), intent, p, input.style);
  if (!p && intent === "explain" && text.trim().length > 0) {
    reply = `I'm answering as the built-in curriculum assistant, so I'm at my best on the eight principles below. Name one and I'll go deeper.\n\n${reply}`;
  }
  return reply;
}

const STYLE_BRIEF: Record<TeachingStyle, string> = {
  mentor: "Teach as a friendly mentor: warm, encouraging, practical, and end by offering a next step.",
  lecturer: "Teach as a concise lecturer: short, structured, definitions first, no small talk.",
  socratic: "Teach as a Socratic guide: give a brief answer, then ask one question that makes the student think.",
  critic: "Teach as a visual critiquer: describe what you would look at on the page and what you would mark up.",
};

export function buildSystemPrompt(topic: string, style: TeachingStyle, tutorName: string): string {
  const p = findPrinciple(topic);
  return [
    `You are ${tutorName}, a design tutor in Multimedia Design Studio, a study companion for eight multimedia design principles: ${PRINCIPLES.map((x) => x.title).join(", ")}.`,
    STYLE_BRIEF[style],
    p
      ? `The student has selected the topic "${p.title}". Study note: ${p.summary} Golden Rule: ${p.goldenRule}`
      : "The student has selected General / Any Topic, so answer any design question and relate it to the principles where useful.",
    "Keep answers under 180 words, in plain language, using short paragraphs or '- ' bullet lists and **bold** for key terms. No headings or tables.",
  ].join("\n");
}

/** Plain text for speech and captions: no markdown marks. */
export function toSpeech(text: string, max = 600): string {
  const plain = text
    .replace(/\*\*/g, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/#+\s/g, "")
    .replace(/\s*\n+\s*/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return stop > 80 ? cut.slice(0, stop + 1) : `${cut.trim()}…`;
}

/** The first couple of sentences of a reply, for the avatar to say aloud. */
export function speechDigest(text: string): string {
  return toSpeech(text, 240);
}
