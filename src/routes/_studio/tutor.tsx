import { createFileRoute } from "@tanstack/react-router";
import { Mic, MicOff, SendHorizontal, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { PRESETS } from "@/lib/avatar";
import { GENERAL_TOPIC, PRINCIPLES, findPrinciple } from "@/lib/curriculum";
import { useStudio } from "@/lib/studio";
import {
  SOURCE_LABEL,
  buildSystemPrompt,
  builtInReply,
  speechDigest,
  type ChatMessage,
  type ReplySource,
} from "@/lib/tutor-engine";
import { askGemini, askOpenRouter, askProxy } from "@/lib/tutor-remote";

const DESCRIPTION =
  "Talk through any multimedia design principle with a customisable tutor: real examples, common pitfalls, quick exercises and exam summaries.";

export const Route = createFileRoute("/_studio/tutor")({
  validateSearch: (search): { topic?: string } => {
    const topic = search["topic"];
    return typeof topic === "string" && topic ? { topic } : {};
  },
  head: () => ({
    meta: [
      { title: "AI Avatar Tutor — Multimedia Design Studio" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "AI Avatar Tutor — Multimedia Design Studio" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TutorPage,
});

const CHIPS = [
  { label: "Real Example", build: (t: string) => `Give me a real example of ${t}.` },
  { label: "Common Pitfall", build: (t: string) => `What is a common pitfall with ${t}?` },
  { label: "Quick Exercise", build: (t: string) => `Give me a quick exercise on ${t}.` },
  { label: "Exam Summary", build: (t: string) => `Give me an exam summary of ${t}.` },
];

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | undefined {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

let messageCount = 0;
const newId = () => `m${Date.now()}-${(messageCount += 1)}`;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function TutorPage() {
  const { topic } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { avatar, messages, setMessages, say, think, hush, activeMode, settings, sessionKey, setSettingsOpen } = useStudio();
  const principle = findPrinciple(topic);
  const current = principle?.slug ?? GENERAL_TOPIC;
  const tutorName = PRESETS[avatar.preset].name;

  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [canDictate, setCanDictate] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanDictate(recognitionCtor() !== undefined);
    return () => recognition.current?.stop();
  }, []);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const history: ChatMessage[] = [...messages, { id: newId(), role: "user", content: text }];
    setMessages(history);
    setDraft("");
    setBusy(true);
    think();

    const turns = history.map((m) => ({ role: m.role, content: m.content }));
    let reply: string | undefined;
    let source: ReplySource = "builtin";
    let note: string | undefined;
    if (activeMode !== "builtin") {
      const input = { messages: turns, topic: current, teachingStyle: avatar.style, system: buildSystemPrompt(current, avatar.style, tutorName) };
      try {
        reply =
          activeMode === "proxy"
            ? await askProxy(settings.proxyUrl, input)
            : activeMode === "openrouter"
              ? await askOpenRouter(sessionKey, settings.openrouterModel, input)
              : await askGemini(sessionKey, settings.geminiModel, input);
        source = activeMode;
      } catch (error) {
        console.error("Tutor connection failed", error);
        note = `The ${SOURCE_LABEL[activeMode].toLowerCase()} couldn't be reached, so this answer comes from the built-in assistant.`;
      }
    }
    if (reply === undefined) {
      await wait(500);
      reply = builtInReply({ messages: turns, topic: current, style: avatar.style });
    }
    const answer: ChatMessage = { id: newId(), role: "assistant", content: reply, source, ...(note ? { note } : {}) };
    setMessages((prev) => [...prev, answer]);
    setBusy(false);
    say(speechDigest(reply), "explaining");
  };

  const toggleDictation = () => {
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    hush();
    const rec = new Ctor();
    rec.lang = "en-GB";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) transcript += event.results[i]?.[0]?.transcript ?? "";
      setDraft(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognition.current = rec;
    setListening(true);
    rec.start();
  };

  const topicName = principle?.title ?? "the design principles";

  return (
    <div>
      <p className="eyebrow text-terracotta">AI Avatar Tutor</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">
        {principle ? (
          <>
            <span className="text-terracotta">{principle.number}</span> {principle.title}
          </>
        ) : (
          "Ask about any design principle"
        )}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
        {principle ? principle.summary : "An open conversation: ask a question, follow up, and change topic whenever you like."}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="topic" className="block text-sm font-medium">
            Topic
          </label>
          <select
            id="topic"
            className="h-11 w-full rounded-md border border-input bg-card px-3 outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:max-w-sm"
            value={current}
            onChange={(e) => {
              const value = e.target.value;
              void navigate({ to: ".", search: value === GENERAL_TOPIC ? {} : { topic: value }, replace: true });
            }}
          >
            <option value={GENERAL_TOPIC}>General / Any Topic</option>
            {PRINCIPLES.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.number} · {p.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm" data-testid="reply-mode">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5">
            <span className={`size-2 rounded-full ${activeMode === "builtin" ? "bg-primary" : "bg-terracotta"}`} />
            Reply mode: <strong className="font-semibold">{SOURCE_LABEL[activeMode]}</strong>
          </span>
          <button type="button" className="font-medium text-primary underline underline-offset-4" onClick={() => setSettingsOpen(true)}>
            Change
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-lg border bg-card">
        <div ref={log} role="log" aria-label="Conversation" className="h-[min(56vh,540px)] space-y-5 overflow-y-auto p-5 sm:p-6">
          {messages.length === 0 && (
            <div className="border-l-2 border-terracotta pl-4">
              <p className="eyebrow text-muted-foreground">{tutorName}</p>
              <p className="mt-1.5 leading-relaxed">
                {principle
                  ? `We're looking at ${principle.title}. Ask me anything about it, or pick a quick prompt below to begin.`
                  : "Ask me anything about colour, type, layout, balance, contrast, alignment, repetition or proximity — or pick a quick prompt below."}
              </p>
            </div>
          )}
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="ml-auto w-fit max-w-[85%] rounded-lg rounded-br-sm bg-primary px-4 py-2.5 text-primary-foreground">
                {m.content}
              </div>
            ) : (
              <div key={m.id} className="max-w-[92%]">
                <p className="eyebrow mb-1.5 flex flex-wrap gap-x-2 text-muted-foreground">
                  <span className="text-foreground">{tutorName}</span>
                  <span data-testid="reply-source">· {SOURCE_LABEL[m.source ?? "builtin"]}</span>
                </p>
                <RichText text={m.content} />
                {m.note && <p className="mt-2 text-sm text-terracotta">{m.note}</p>}
              </div>
            ),
          )}
          {busy && <p className="text-sm text-muted-foreground">{tutorName} is thinking…</p>}
        </div>

        <div className="border-t p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                disabled={busy}
                onClick={() => void send(chip.build(topicName))}
                className="rounded-full border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-accent disabled:opacity-50"
              >
                {chip.label}
              </button>
            ))}
          </div>
          <form
            className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <label htmlFor="question" className="sr-only">
              Your question
            </label>
            <textarea
              id="question"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              placeholder={listening ? "Listening…" : `Ask about ${topicName}…`}
              className="col-span-2 min-h-12 resize-none rounded-md border border-input bg-background px-3 py-2.5 outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:col-span-1"
            />
            <Button
              type="button"
              variant="outline"
              className="h-12 bg-card"
              disabled={!canDictate}
              aria-pressed={listening}
              onClick={toggleDictation}
              title={canDictate ? "Dictate your question" : "Voice dictation isn't available in this browser"}
            >
              {listening ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
              {listening ? "Stop" : "Dictate"}
            </Button>
            <Button type="submit" className="h-12" disabled={busy || !draft.trim()}>
              <SendHorizontal aria-hidden="true" /> Send
            </Button>
          </form>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{canDictate ? "Press Enter to send, Shift + Enter for a new line." : "Voice dictation isn't available in this browser — typing works everywhere."}</span>
            {messages.length > 0 && (
              <button
                type="button"
                className="inline-flex items-center gap-1 font-medium hover:text-foreground"
                onClick={() => {
                  setMessages([]);
                  hush();
                }}
              >
                <Trash2 className="size-3.5" aria-hidden="true" /> Clear conversation
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
