import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { findPrinciple } from "@/lib/curriculum";
import { QUIZ, scoreQuiz } from "@/lib/quiz";
import { useStudio } from "@/lib/studio";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "A ten-question multiple-choice quiz on the eight multimedia design principles, with an explanation after every answer.";

export const Route = createFileRoute("/_studio/quiz")({
  head: () => ({
    meta: [
      { title: "Practice Quiz — Multimedia Design Studio" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Practice Quiz — Multimedia Design Studio" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuizPage,
});

const PRAISE = ["Yes — exactly right.", "Spot on.", "That's it. Nicely reasoned."];

function verdict(correct: number): string {
  if (correct >= 9) return "Studio-ready.";
  if (correct >= 7) return "Solid work.";
  if (correct >= 5) return "Getting there.";
  return "A good first draft.";
}

function QuizPage() {
  const { say } = useStudio();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [finished, setFinished] = useState(false);

  const total = QUIZ.length;
  const result = scoreQuiz(answers);
  const answered = answers.filter((a) => a !== undefined).length;
  const question = QUIZ[index];
  const chosen = answers[index];

  const restart = () => {
    setIndex(0);
    setAnswers([]);
    setFinished(false);
    say("Fresh page. Take your time with each one.", "encouraging", { silent: true });
  };

  if (finished || !question) {
    const reviewTopic = result.missed[0];
    return (
      <div>
        <p className="eyebrow text-terracotta">Practice Quiz · Summary</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{verdict(result.correct)}</h1>
        <div className="mt-8 rounded-lg border bg-card p-6 sm:p-8">
          <p className="font-display text-6xl" data-testid="final-score">
            {result.correct} <span className="text-3xl text-muted-foreground">out of {total}</span>
          </p>
          {result.missed.length > 0 ? (
            <div className="mt-6 border-t pt-5">
              <p className="eyebrow text-muted-foreground">Worth another look</p>
              <ul className="mt-3 space-y-2">
                {result.missed.map((slug) => {
                  const p = findPrinciple(slug);
                  return p ? (
                    <li key={slug} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline">
                      <span className="font-display text-xl text-terracotta">{p.number}</span>
                      <span>
                        <span className="font-medium">{p.title}</span>{" "}
                        <span className="text-muted-foreground">— {p.goldenRule}</span>
                      </span>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-6 border-t pt-5 leading-relaxed">A clean sheet — every principle answered correctly.</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3 border-t pt-5">
            <Button onClick={restart}>
              <RotateCcw aria-hidden="true" /> Retake quiz
            </Button>
            <Button asChild variant="outline" className="bg-card">
              <Link to="/tutor" search={reviewTopic ? { topic: reviewTopic } : {}}>
                Review with AI Tutor
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const choose = (option: number) => {
    if (chosen !== undefined) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = option;
      return next;
    });
    if (option === question.answer) say(PRAISE[index % PRAISE.length] ?? "Correct.", "celebrating");
    else say("Not quite — read the note below and it will click.", "encouraging");
  };

  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      return;
    }
    setFinished(true);
    say(
      result.correct >= 7
        ? `${result.correct} out of ${total}. That's strong work.`
        : `${result.correct} out of ${total}. Let's review the tricky ones together.`,
      result.correct >= 7 ? "celebrating" : "encouraging",
    );
  };

  const principle = findPrinciple(question.principle);

  return (
    <div>
      <p className="eyebrow text-terracotta">Practice Quiz</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Ten questions, eight principles</h1>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <p className="font-medium" data-testid="quiz-progress">
          Question {index + 1} of {total}
        </p>
        <p className="text-sm text-muted-foreground" data-testid="quiz-score">
          Score: <span className="font-semibold text-foreground">{result.correct}</span> correct of {answered} answered
        </p>
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label="Quiz progress">
        <div className="h-full bg-terracotta transition-[width]" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <div className="mt-6 rounded-lg border bg-card p-6 sm:p-8">
        {principle && (
          <p className="eyebrow text-muted-foreground">
            {principle.number} · {principle.title}
          </p>
        )}
        <h2 className="mt-2 text-2xl leading-snug sm:text-3xl">{question.prompt}</h2>
        <div className="mt-6 grid gap-3">
          {question.options.map((option, i) => {
            const isAnswer = i === question.answer;
            const isChosen = i === chosen;
            const revealed = chosen !== undefined;
            return (
              <button
                key={option}
                type="button"
                disabled={revealed}
                onClick={() => choose(i)}
                className={cn(
                  "grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-md border bg-background px-4 py-3 text-left transition-colors",
                  !revealed && "hover:border-primary hover:bg-accent",
                  revealed && isAnswer && "border-primary bg-secondary",
                  revealed && isChosen && !isAnswer && "border-terracotta bg-terracotta-soft",
                  revealed && !isAnswer && !isChosen && "opacity-60",
                )}
              >
                <span className="font-display text-lg text-muted-foreground">{String.fromCharCode(65 + i)}</span>
                <span>{option}</span>
                {revealed && isAnswer && <Check className="size-5 text-primary" aria-label="Correct answer" />}
                {revealed && isChosen && !isAnswer && <X className="size-5 text-terracotta" aria-label="Your answer" />}
              </button>
            );
          })}
        </div>

        {chosen !== undefined && (
          <div className="mt-6 border-t pt-5" role="status">
            <p className="font-display text-xl">{chosen === question.answer ? "Correct." : "Not quite."}</p>
            <p className="mt-1.5 leading-relaxed text-muted-foreground">{question.explanation}</p>
            <Button className="mt-5" onClick={next}>
              {index + 1 < total ? "Next question" : "See results"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
