import { z } from "zod";
import type { ChatTurn } from "./tutor-engine";

export type RemoteInput = {
  messages: ChatTurn[];
  topic: string;
  teachingStyle: string;
  system: string;
};

const ProxyReply = z.object({
  reply: z.string().optional(),
  text: z.string().optional(),
  message: z.string().optional(),
});

export const GeminiReply = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({
          parts: z.array(
            z.object({
              text: z.string().optional(),
              inlineData: z.object({ data: z.string(), mimeType: z.string().optional() }).optional(),
            }),
          ),
        }),
      }),
    )
    .min(1),
});

export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const OpenRouterReply = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable().optional(),
        }),
      }),
    )
    .min(1),
});

/** POSTs the conversation to the owner's backend proxy, which holds the real key. */
export async function askProxy(url: string, input: RemoteInput): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(`Proxy responded ${res.status}`);
  const data = ProxyReply.parse(await res.json());
  const reply = (data.reply ?? data.text ?? data.message ?? "").trim();
  if (!reply) throw new Error("Proxy returned no reply text");
  return reply;
}

/** Calls Gemini directly with a key that lives only in this browser tab. */
export async function askGemini(apiKey: string, model: string, input: RemoteInput): Promise<string> {
  const res = await fetch(`${GEMINI_BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: input.system }] },
      contents: input.messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
    }),
  });
  if (!res.ok) throw new Error(`Gemini responded ${res.status}`);
  const data = GeminiReply.parse(await res.json());
  const reply = (data.candidates[0]?.content.parts ?? [])
    .map((p) => p.text ?? "")
    .join("")
    .trim();
  if (!reply) throw new Error("Gemini returned no reply text");
  return reply;
}

/** Calls OpenRouter chat completions directly with a key that lives only in this browser tab. */
export async function askOpenRouter(apiKey: string, model: string, input: RemoteInput): Promise<string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    "X-OpenRouter-Title": "Multimedia Design Studio",
  };
  if (typeof window !== "undefined") headers["HTTP-Referer"] = window.location.origin;

  const res = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: input.system },
        ...input.messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter responded ${res.status}`);
  const data = OpenRouterReply.parse(await res.json());
  const reply = (data.choices[0]?.message.content ?? "").trim();
  if (!reply) throw new Error("OpenRouter returned no reply text");
  return reply;
}
