import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { z } from "zod";

import {
  AvatarConfigSchema,
  DEFAULT_AVATAR,
  PRESETS,
  presetConfig,
  type AvatarConfig,
  type AvatarStatus,
  type PresetId,
} from "./avatar";
import { playCloudSpeech } from "./cloud-tts";
import { pickVoice } from "./speech";
import { toSpeech, type ChatMessage, type ReplySource } from "./tutor-engine";

const SettingsSchema = z.object({
  proxyUrl: z.string().catch(""),
  sessionProvider: z.enum(["gemini", "openrouter"]).catch("gemini"),
  geminiModel: z.string().min(1).catch("gemini-3.8-flash"),
  openrouterModel: z.string().min(1).catch("openai/gpt-4o-mini"),
  cloudTts: z.boolean().catch(false),
  ttsVoice: z.string().min(1).catch("Kore"),
  ttsEndpoint: z.string().catch(""),
});
export type StudioSettings = z.infer<typeof SettingsSchema>;

export const DEFAULT_SETTINGS: StudioSettings = {
  proxyUrl: "",
  sessionProvider: "gemini",
  geminiModel: "gemini-3.8-flash",
  openrouterModel: "openai/gpt-4o-mini",
  cloudTts: false,
  ttsVoice: "Kore",
  ttsEndpoint: "",
};

const AVATAR_KEY = "mds.avatar.v1";
const SETTINGS_KEY = "mds.settings.v1";
const SESSION_KEY = "mds.session-api-key";

function readStored<T>(key: string, schema: z.ZodType<T>): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

type SayOptions = { silent?: boolean };

type Studio = {
  avatar: AvatarConfig;
  updateAvatar: (patch: Partial<AvatarConfig>) => void;
  applyPreset: (id: PresetId) => void;
  status: AvatarStatus;
  speaking: boolean;
  caption: string | null;
  /** Shows the text as the tutor's caption and speaks it, unless muted or silent. */
  say: (text: string, status?: AvatarStatus, options?: SayOptions) => void;
  think: () => void;
  hush: () => void;
  voices: SpeechSynthesisVoice[];
  settings: StudioSettings;
  saveSettings: (settings: StudioSettings, sessionKey: string) => void;
  sessionKey: string;
  activeMode: ReplySource;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  messages: ChatMessage[];
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
};

const StudioContext = createContext<Studio | null>(null);

export function useStudio(): Studio {
  const value = useContext(StudioContext);
  if (!value) throw new Error("useStudio must be used inside StudioProvider");
  return value;
}

export function StudioProvider({ children }: { children: ReactNode }) {
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [sessionKey, setSessionKey] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState<AvatarStatus>("ready");
  const [speaking, setSpeaking] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const avatarRef = useRef(avatar);
  const settingsRef = useRef(settings);
  const keyRef = useRef(sessionKey);
  const voicesRef = useRef(voices);
  const token = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const stopAudio = useRef<(() => void) | null>(null);

  // Saved choices are read after the first paint so the server and browser render the same page.
  useEffect(() => {
    const storedAvatar = readStored(AVATAR_KEY, AvatarConfigSchema);
    if (storedAvatar) {
      avatarRef.current = storedAvatar;
      setAvatar(storedAvatar);
    }
    const storedSettings = readStored(SETTINGS_KEY, SettingsSchema);
    if (storedSettings) {
      settingsRef.current = storedSettings;
      setSettings(storedSettings);
    }
    try {
      const key = window.sessionStorage.getItem(SESSION_KEY) ?? "";
      keyRef.current = key;
      setSessionKey(key);
    } catch {
      // storage unavailable
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(AVATAR_KEY, JSON.stringify(avatar));
    } catch {
      // storage unavailable
    }
  }, [avatar, hydrated]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const load = () => {
      const list = synth.getVoices();
      voicesRef.current = list;
      setVoices(list);
    };
    load();
    synth.addEventListener("voiceschanged", load);
    return () => synth.removeEventListener("voiceschanged", load);
  }, []);

  const stopSpeaking = useCallback(() => {
    token.current += 1;
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    timer.current = undefined;
    stopAudio.current?.();
    stopAudio.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const hush = useCallback(() => {
    stopSpeaking();
    setStatus("ready");
  }, [stopSpeaking]);

  const think = useCallback(() => {
    stopSpeaking();
    setStatus("thinking");
    setCaption("Let me think about that…");
  }, [stopSpeaking]);

  const say = useCallback(
    (text: string, next: AvatarStatus = "explaining", options?: SayOptions) => {
      stopSpeaking();
      const mine = token.current;
      const spoken = toSpeech(text);
      setCaption(spoken);
      setStatus(next);

      const finish = () => {
        if (token.current !== mine) return;
        if (timer.current !== undefined) window.clearTimeout(timer.current);
        setSpeaking(false);
        setStatus("ready");
      };
      const hold = (animate: boolean) => {
        if (timer.current !== undefined) window.clearTimeout(timer.current);
        setSpeaking(animate);
        timer.current = window.setTimeout(finish, Math.min(9000, 1800 + spoken.length * 45));
      };

      const cfg = avatarRef.current;
      if (options?.silent) return hold(false);
      if (cfg.muted) return hold(true);

      const browserVoice = () => {
        if (token.current !== mine) return;
        if (!("speechSynthesis" in window)) return hold(true);
        const utterance = new SpeechSynthesisUtterance(spoken);
        const voice = pickVoice(voicesRef.current, cfg.voiceURI, PRESETS[cfg.preset].gender);
        if (voice) utterance.voice = voice;
        utterance.lang = voice?.lang ?? "en-GB";
        utterance.pitch = cfg.pitch;
        utterance.rate = cfg.rate;
        // A browser with no working voice ends or fails at once; keep the caption and mouth going instead.
        const started = Date.now();
        const silentFallback = () => {
          if (token.current === mine) hold(true);
        };
        utterance.onend = () => (Date.now() - started < 400 && spoken.length > 20 ? silentFallback() : finish());
        utterance.onerror = silentFallback;
        setSpeaking(true);
        window.speechSynthesis.speak(utterance);
        // Some browsers never fire the end event; this keeps the avatar from talking forever.
        timer.current = window.setTimeout(finish, Math.min(45000, 5000 + spoken.length * 110));
      };

      const s = settingsRef.current;
      if (s.cloudTts && (s.ttsEndpoint || (s.sessionProvider === "gemini" && keyRef.current))) {
        setSpeaking(true);
        playCloudSpeech(spoken, { endpoint: s.ttsEndpoint, apiKey: keyRef.current, voice: s.ttsVoice })
          .then((handle) => {
            if (token.current !== mine) {
              handle.stop();
              return;
            }
            stopAudio.current = handle.stop;
            void handle.ended.then(finish);
          })
          .catch(browserVoice);
        return;
      }
      browserVoice();
    },
    [stopSpeaking],
  );

  const updateAvatar = useCallback(
    (patch: Partial<AvatarConfig>) => {
      avatarRef.current = { ...avatarRef.current, ...patch };
      setAvatar(avatarRef.current);
      if (patch.muted) hush();
    },
    [hush],
  );

  const applyPreset = useCallback((id: PresetId) => {
    avatarRef.current = presetConfig(id, avatarRef.current);
    setAvatar(avatarRef.current);
  }, []);

  const saveSettings = useCallback((next: StudioSettings, key: string) => {
    settingsRef.current = next;
    keyRef.current = key;
    setSettings(next);
    setSessionKey(key);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      if (key) window.sessionStorage.setItem(SESSION_KEY, key);
      else window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // storage unavailable
    }
  }, []);

  const activeMode: ReplySource = settings.proxyUrl ? "proxy" : sessionKey ? settings.sessionProvider : "builtin";

  const value = useMemo<Studio>(
    () => ({
      avatar,
      updateAvatar,
      applyPreset,
      status,
      speaking,
      caption,
      say,
      think,
      hush,
      voices,
      settings,
      saveSettings,
      sessionKey,
      activeMode,
      settingsOpen,
      setSettingsOpen,
      messages,
      setMessages,
    }),
    [
      avatar,
      updateAvatar,
      applyPreset,
      status,
      speaking,
      caption,
      say,
      think,
      hush,
      voices,
      settings,
      saveSettings,
      sessionKey,
      activeMode,
      settingsOpen,
      messages,
    ],
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
