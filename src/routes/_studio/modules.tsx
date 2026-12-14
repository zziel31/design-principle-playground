import { Link, createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Volume2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PRINCIPLES } from "@/lib/curriculum";
import { useStudio } from "@/lib/studio";

const DESCRIPTION =
  "Study notes for the eight multimedia design principles, each with a Golden Rule, a Common Pitfall and a Practical Example.";

export const Route = createFileRoute("/_studio/modules")({
  head: () => ({
    meta: [
      { title: "Learning Modules — Multimedia Design Studio" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Learning Modules — Multimedia Design Studio" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ModulesPage,
});

function Note({ label, text, tone }: { label: string; text: string; tone: "rule" | "pitfall" | "example" }) {
  const border = tone === "rule" ? "border-primary" : tone === "pitfall" ? "border-terracotta" : "border-border";
  return (
    <div className={`border-l-2 ${border} pl-4`}>
      <p className="eyebrow text-muted-foreground">{label}</p>
      <p className="mt-1.5 leading-relaxed">{text}</p>
    </div>
  );
}

function ModulesPage() {
  const { say } = useStudio();
  return (
    <div>
      <p className="eyebrow text-terracotta">Learning Modules</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">Study notes for the eight principles</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Each module follows the same order, so you always know where to look: what it is, the one rule to remember,
        the mistake to avoid and an example to picture.
      </p>
      <nav aria-label="Modules" className="mt-6 flex flex-wrap gap-2">
        {PRINCIPLES.map((p) => (
          <a key={p.slug} href={`#${p.slug}`} className="rounded-full border bg-card px-3 py-1.5 text-sm hover:bg-accent">
            <span className="text-terracotta">{p.number}</span> {p.title}
          </a>
        ))}
      </nav>

      <div className="mt-10 space-y-8">
        {PRINCIPLES.map((p) => (
          <article key={p.slug} id={p.slug} className="scroll-mt-28 rounded-lg border bg-card p-6 sm:p-8">
            <header className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-4 border-b pb-5">
              <span className="font-display text-5xl text-terracotta">{p.number}</span>
              <div className="min-w-0">
                <h2 className="text-3xl">{p.title}</h2>
                <p className="text-sm text-muted-foreground">{p.kicker}</p>
              </div>
            </header>
            <p className="mt-5 text-lg leading-relaxed">{p.summary}</p>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
              {p.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <div className="mt-6 space-y-5">
              <Note label="Golden Rule" text={p.goldenRule} tone="rule" />
              <Note label="Common Pitfall" text={p.pitfall} tone="pitfall" />
              <Note label="Practical Example" text={p.examples[0]} tone="example" />
            </div>
            <div className="mt-6 flex flex-wrap gap-3 border-t pt-5">
              <Button asChild>
                <Link to="/tutor" search={{ topic: p.slug }} aria-label={`Ask AI Tutor about ${p.title}`}>
                  <MessageCircle aria-hidden="true" /> Ask AI Tutor
                </Link>
              </Button>
              <Button variant="outline" className="bg-card" onClick={() => say(p.tip, "explaining")} aria-label={`Hear Avatar Tip for ${p.title}`}>
                <Volume2 aria-hidden="true" /> Hear Avatar Tip
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
