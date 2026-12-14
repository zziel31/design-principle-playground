export type VoiceLike = { name: string; lang: string; voiceURI: string };

const NATURAL = /natural|neural/i;
const ENHANCED = /online|google|premium|enhanced|siri/i;
const FEMALE =
  /female|woman|aria|jenny|sonia|libby|samantha|zira|hazel|susan|karen|moira|tessa|victoria|yasmin|natasha|emma|ava|michelle|clara|luna|maisie/i;
const MALE =
  /\bmale\b|\bman\b|guy|ryan|daniel|david|george|mark|james|william|thomas|alex|fred|oliver|liam|brian|andrew|eric|osman|christopher/i;

/** True for voices that browsers label as natural, neural or cloud-enhanced. */
export function isNaturalVoice(v: VoiceLike): boolean {
  return NATURAL.test(v.name) || ENHANCED.test(v.name);
}

export function voiceGender(v: VoiceLike): "female" | "male" | "unknown" {
  if (FEMALE.test(v.name)) return "female";
  if (MALE.test(v.name)) return "male";
  return "unknown";
}

export function scoreVoice(v: VoiceLike, persona: "female" | "male"): number {
  const lang = v.lang.toLowerCase().replace("_", "-");
  let score = 0;
  if (lang.startsWith("en")) score += 40;
  if (/^en-(gb|my|sg|au)/.test(lang)) score += 5;
  if (NATURAL.test(v.name)) score += 50;
  else if (ENHANCED.test(v.name)) score += 25;
  const gender = voiceGender(v);
  if (gender === persona) score += 20;
  else if (gender !== "unknown") score -= 15;
  if (/espeak|compact/i.test(v.name)) score -= 30;
  return score;
}

export function rankVoices<T extends VoiceLike>(voices: readonly T[], persona: "female" | "male"): T[] {
  return [...voices].sort((a, b) => scoreVoice(b, persona) - scoreVoice(a, persona));
}

export function pickVoice<T extends VoiceLike>(
  voices: readonly T[],
  voiceURI: string,
  persona: "female" | "male",
): T | undefined {
  if (voiceURI !== "auto") {
    const chosen = voices.find((v) => v.voiceURI === voiceURI);
    if (chosen) return chosen;
  }
  return rankVoices(voices, persona)[0];
}
