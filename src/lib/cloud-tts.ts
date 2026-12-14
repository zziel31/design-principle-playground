import { GEMINI_BASE, GeminiReply } from "./tutor-remote";

export type SpeechHandle = { stop: () => void; ended: Promise<void> };

export const CLOUD_VOICES = ["Kore", "Aoede", "Leda", "Puck", "Charon", "Orus"] as const;
const TTS_MODEL = "gemini-2.5-flash-preview-tts";

/**
 * Optional cloud voice. With a TTS endpoint it POSTs { text, voice } and plays the audio file
 * returned; otherwise it asks Gemini for speech with the session key (24 kHz 16-bit PCM).
 */
export async function playCloudSpeech(
  text: string,
  o: { endpoint: string; apiKey: string; voice: string },
): Promise<SpeechHandle> {
  if (o.endpoint) {
    const res = await fetch(o.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice: o.voice }),
    });
    if (!res.ok) throw new Error(`TTS endpoint responded ${res.status}`);
    const url = URL.createObjectURL(await res.blob());
    const audio = new Audio(url);
    const ended = new Promise<void>((resolve) => {
      audio.onended = () => resolve();
      audio.onerror = () => resolve();
    });
    await audio.play();
    return {
      stop: () => {
        audio.pause();
        URL.revokeObjectURL(url);
      },
      ended,
    };
  }

  if (!o.apiKey) throw new Error("No cloud voice configured");
  const res = await fetch(`${GEMINI_BASE}/${TTS_MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": o.apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: o.voice } } },
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini audio responded ${res.status}`);
  const data = GeminiReply.parse(await res.json());
  const b64 = data.candidates[0]?.content.parts.find((p) => p.inlineData)?.inlineData?.data;
  if (!b64) throw new Error("Gemini returned no audio");

  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const samples = Math.floor(bytes.length / 2);
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, samples, 24000);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) channel[i] = view.getInt16(i * 2, true) / 32768;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  const ended = new Promise<void>((resolve) => {
    source.onended = () => resolve();
  });
  source.start();
  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        // already stopped
      }
      void ctx.close();
    },
    ended,
  };
}
