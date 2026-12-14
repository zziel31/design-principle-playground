import { z } from "zod";

export type AvatarStatus = "ready" | "thinking" | "explaining" | "encouraging" | "celebrating";

export const STATUS_LABEL: Record<AvatarStatus, string> = {
  ready: "Ready",
  thinking: "Thinking",
  explaining: "Explaining",
  encouraging: "Encouraging",
  celebrating: "Celebrating",
};

export const TEACHING_STYLES = [
  { id: "mentor", label: "Friendly Mentor" },
  { id: "lecturer", label: "Concise Lecturer" },
  { id: "socratic", label: "Socratic Guide" },
  { id: "critic", label: "Visual Critiquer" },
] as const;
export type TeachingStyle = (typeof TEACHING_STYLES)[number]["id"];

export const SKIN_TONES = [
  { hex: "#F6D7BD", label: "Light" },
  { hex: "#E8B990", label: "Warm beige" },
  { hex: "#C98E62", label: "Golden tan" },
  { hex: "#9A6240", label: "Brown" },
  { hex: "#6B4226", label: "Deep brown" },
] as const;

export type PresetId = "aiziel" | "zara" | "maya" | "kai";
export type HairStyle = "short" | "long" | "bun" | "swept";

export type Preset = {
  id: PresetId;
  name: string;
  role: string;
  gender: "female" | "male";
  skin: string;
  hair: HairStyle;
  hairColor: string;
  outfit: string;
  shirt: string;
  hijabColor: string;
  glasses: "none" | "round" | "rect";
  sigah: boolean;
  linangkit: boolean;
  hijab: boolean;
  style: TeachingStyle;
  pitch: number;
};

export const PRESETS: Record<PresetId, Preset> = {
  aiziel: {
    id: "aiziel",
    name: "Aiziel",
    role: "Borneo heritage mentor",
    gender: "male",
    skin: "#C98E62",
    hair: "short",
    hairColor: "#1F1A17",
    outfit: "#183A37",
    shirt: "#F3EEE6",
    hijabColor: "#8A5A44",
    glasses: "none",
    sigah: true,
    linangkit: true,
    hijab: false,
    style: "mentor",
    pitch: 0.95,
  },
  zara: {
    id: "zara",
    name: "Zara",
    role: "Academic lecturer",
    gender: "female",
    skin: "#E8B990",
    hair: "long",
    hairColor: "#2A1C16",
    outfit: "#4F5D52",
    shirt: "#F3EEE6",
    hijabColor: "#B8806C",
    glasses: "none",
    sigah: false,
    linangkit: false,
    hijab: true,
    style: "lecturer",
    pitch: 1.05,
  },
  maya: {
    id: "maya",
    name: "Maya",
    role: "Creative studio lead",
    gender: "female",
    skin: "#F6D7BD",
    hair: "bun",
    hairColor: "#5A2E1C",
    outfit: "#A8553A",
    shirt: "#FAF8F5",
    hijabColor: "#6F7F73",
    glasses: "round",
    sigah: false,
    linangkit: false,
    hijab: false,
    style: "critic",
    pitch: 1.1,
  },
  kai: {
    id: "kai",
    name: "Kai",
    role: "UI/UX specialist",
    gender: "male",
    skin: "#9A6240",
    hair: "swept",
    hairColor: "#241B17",
    outfit: "#33404A",
    shirt: "#E6E0D6",
    hijabColor: "#33404A",
    glasses: "rect",
    sigah: false,
    linangkit: false,
    hijab: false,
    style: "socratic",
    pitch: 0.9,
  },
};

export const PRESET_LIST: Preset[] = [PRESETS.aiziel, PRESETS.zara, PRESETS.maya, PRESETS.kai];

export const AvatarConfigSchema = z.object({
  preset: z.enum(["aiziel", "zara", "maya", "kai"]).catch("aiziel"),
  skin: z.string().regex(/^#[0-9a-fA-F]{6}$/).catch(PRESETS.aiziel.skin),
  sigah: z.boolean().catch(true),
  linangkit: z.boolean().catch(true),
  hijab: z.boolean().catch(false),
  style: z.enum(["mentor", "lecturer", "socratic", "critic"]).catch("mentor"),
  pitch: z.number().min(0.5).max(1.5).catch(1),
  rate: z.number().min(0.6).max(1.4).catch(1),
  voiceURI: z.string().catch("auto"),
  muted: z.boolean().catch(false),
});
export type AvatarConfig = z.infer<typeof AvatarConfigSchema>;

export function presetConfig(id: PresetId, keep?: AvatarConfig): AvatarConfig {
  const p = PRESETS[id];
  return {
    preset: id,
    skin: p.skin,
    sigah: p.sigah,
    linangkit: p.linangkit,
    hijab: p.hijab,
    style: p.style,
    pitch: p.pitch,
    rate: keep?.rate ?? 1,
    voiceURI: "auto",
    muted: keep?.muted ?? false,
  };
}

export const DEFAULT_AVATAR: AvatarConfig = presetConfig("aiziel");
