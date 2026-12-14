import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PRINCIPLES } from "@/lib/curriculum";

const DESCRIPTION =
  "Learn the eight multimedia design principles with clear study notes, a customisable talking tutor and a ten-question practice quiz.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Multimedia Design Studio — Design principles, clearly explained" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Multimedia Design Studio" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const HIGHLIGHTS = [
  {
    title: "Read the notes",
    text: "Every principle comes with a plain summary, a Golden Rule, a Common Pitfall and a Practical Example you can picture.",
  },
  {
    title: "Talk it through",
    text: "Ask the tutor for an example, an exercise or an exam summary — in the teaching style that suits how you learn.",
  },
  {
    title: "Check what stuck",
    text: "Ten questions, an explanation after each answer, and a pointer back to the topics worth another look.",
  },
];

function Index() {
  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:py-24">
        <div className="min-w-0">
          <p className="eyebrow text-terracotta">Studio notebook · Multimedia Design Principles</p>
          <h1 className="mt-5 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Eight principles behind every design that <em className="text-terracotta">reads well</em>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Colour, type, layout, balance, contrast, alignment, repetition and proximity. These are the working rules
            of visual communication — set out here the way a patient mentor would explain them at the studio table.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link to="/modules">
                Open Learning Modules <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 bg-card px-6 text-base">
              <Link to="/tutor">Meet the AI Avatar Tutor</Link>
            </Button>
          </div>
        </div>

        <figure className="min-w-0 rounded-lg border bg-card p-6 sm:p-8">
          <figcaption className="eyebrow flex justify-between text-muted-foreground">
            <span>Fig. 1</span>
            <span>The 60 · 30 · 10 rule</span>
          </figcaption>
          <div className="mt-5 flex h-28 overflow-hidden rounded-sm border">
            <div className="flex w-[60%] items-end bg-background p-3 text-xs font-semibold">60 dominant</div>
            <div className="flex w-[30%] items-end bg-primary p-3 text-xs font-semibold text-primary-foreground">30</div>
            <div className="flex w-[10%] items-end bg-terracotta p-2 text-xs font-semibold text-terracotta-foreground">10</div>
          </div>
          <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-end gap-6 border-t pt-6">
            <p className="font-display text-7xl leading-none">Aa</p>
            <div className="min-w-0 space-y-2">
              <div className="h-2.5 w-3/4 rounded-full bg-primary" />
              <div className="h-1.5 w-full rounded-full bg-border" />
              <div className="h-1.5 w-full rounded-full bg-border" />
              <div className="h-1.5 w-2/3 rounded-full bg-border" />
            </div>
          </div>
          <div className="mt-6 grid grid-cols-12 gap-1.5 border-t pt-6" aria-hidden="true">
            <div className="col-span-8 h-10 rounded-sm bg-secondary" />
            <div className="col-span-4 h-10 rounded-sm bg-terracotta-soft" />
            <div className="col-span-4 h-6 rounded-sm bg-secondary" />
            <div className="col-span-4 h-6 rounded-sm bg-secondary" />
            <div className="col-span-4 h-6 rounded-sm bg-secondary" />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            One quiet colour, one supporting ink, one accent. Two typefaces. One grid.
          </p>
        </figure>
      </section>

      <section aria-label="How you will learn" className="border-y bg-card">
        <div className="mx-auto grid max-w-7xl divide-y px-5 md:grid-cols-3 md:divide-x md:divide-y-0">
          {HIGHLIGHTS.map((h, i) => (
            <div key={h.title} className="py-8 md:px-8 md:first:pl-0 md:last:pr-0">
              <p className="eyebrow text-terracotta">Step {i + 1}</p>
              <h2 className="mt-2 text-2xl">{h.title}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{h.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 lg:py-20">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
          <div>
            <p className="eyebrow text-terracotta">Curriculum index</p>
            <h2 className="mt-3 text-4xl">The eight core principles</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Choose any principle to open it with the tutor, or read them in order in the Learning Modules.
            </p>
          </div>
          <ol className="border-t">
            {PRINCIPLES.map((p) => (
              <li key={p.slug} className="border-b">
                <Link
                  to="/tutor"
                  search={{ topic: p.slug }}
                  className="group grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-baseline gap-3 py-5 transition-colors hover:bg-card sm:px-3"
                >
                  <span className="font-display text-3xl text-terracotta">{p.number}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl">{p.title}</span>
                    <span className="block text-sm text-muted-foreground">{p.kicker}</span>
                  </span>
                  <span className="hidden items-center gap-1 text-sm font-medium text-primary sm:flex">
                    Ask the tutor
                    <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
