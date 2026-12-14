import { describe, expect, it } from "vitest";

import { PRINCIPLES } from "@/lib/curriculum";
import { QUIZ, scoreQuiz } from "@/lib/quiz";
import { pickVoice } from "@/lib/speech";
import { builtInReply, detectPrinciple } from "@/lib/tutor-engine";

describe("curriculum and quiz", () => {
  it("has 8 principles numbered 01 to 08", () => {
    expect(PRINCIPLES.map((p) => p.number)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08"]);
  });

  it("has 10 quiz questions that cover all 8 principles", () => {
    expect(QUIZ).toHaveLength(10);
    expect(new Set(QUIZ.map((q) => q.principle))).toEqual(new Set(PRINCIPLES.map((p) => p.slug)));
  });

  it("scores one point per correct answer and lists the principles missed", () => {
    const allCorrect = QUIZ.map((q) => q.answer);
    expect(scoreQuiz(allCorrect)).toEqual({ correct: 10, total: 10, missed: [] });
    const oneWrong = allCorrect.map((a, i) => (i === 4 ? (a + 1) % 4 : a));
    expect(scoreQuiz(oneWrong)).toEqual({ correct: 9, total: 10, missed: ["contrast-accessibility"] });
  });
});

describe("built-in tutor", () => {
  it("recognises a principle from the question", () => {
    expect(detectPrinciple("how does the 60-30-10 rule work?")?.slug).toBe("color-theory");
    expect(detectPrinciple("what is WCAG contrast?")?.slug).toBe("contrast-accessibility");
  });

  it("answers without any key and keeps the topic across turns", () => {
    const first = { role: "user" as const, content: "Explain proximity" };
    const reply = builtInReply({ messages: [first], topic: "general", style: "lecturer" });
    expect(reply).toContain("Proximity");
    const followUp = builtInReply({
      messages: [first, { role: "assistant", content: reply }, { role: "user", content: "Give me a real example" }],
      topic: "general",
      style: "lecturer",
    });
    expect(followUp).toContain("Practical example — Proximity");
  });
});

describe("smart voice selection", () => {
  const voices = [
    { name: "Microsoft David - English (United States)", lang: "en-US", voiceURI: "david" },
    { name: "Microsoft Sonia Online (Natural) - English (United Kingdom)", lang: "en-GB", voiceURI: "sonia" },
    { name: "Microsoft Ryan Online (Natural) - English (United Kingdom)", lang: "en-GB", voiceURI: "ryan" },
    { name: "Google français", lang: "fr-FR", voiceURI: "fr" },
  ];

  it("prefers a natural voice that matches the character", () => {
    expect(pickVoice(voices, "auto", "female")?.voiceURI).toBe("sonia");
    expect(pickVoice(voices, "auto", "male")?.voiceURI).toBe("ryan");
  });

  it("uses the voice the person picked", () => {
    expect(pickVoice(voices, "david", "female")?.voiceURI).toBe("david");
  });
});
