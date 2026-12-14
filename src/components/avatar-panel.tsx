import { ChevronDown, Square, Volume2, VolumeX } from "lucide-react";
import { useMemo, useState } from "react";

import { TutorAvatar } from "@/components/tutor-avatar";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { PRESETS, PRESET_LIST, SKIN_TONES, STATUS_LABEL, TEACHING_STYLES, type TeachingStyle } from "@/lib/avatar";
import { isNaturalVoice, rankVoices } from "@/lib/speech";
import { useStudio } from "@/lib/studio";
import { cn } from "@/lib/utils";

const field =
  "h-10 w-full rounded-md border border-input bg-card px-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const BARS = [0.5, 0.9, 0.6, 1, 0.7, 0.4, 0.85, 0.55, 0.95, 0.65, 0.45, 0.8];

function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export function AvatarPanel() {
  const { avatar, updateAvatar, applyPreset, status, speaking, caption, say, hush, voices } = useStudio();
  const [open, setOpen] = useState(false);
  const preset = PRESETS[avatar.preset];
  const ranked = useMemo(
    () => rankVoices(voices, preset.gender).filter((v) => v.lang.toLowerCase().startsWith("en")),
    [voices, preset.gender],
  );
  const naturalCount = ranked.filter(isNaturalVoice).length;
  const text = caption ?? `Hello, I'm ${preset.name}. Pick a principle and I'll walk you through it.`;
  const active = status !== "ready";

  return (
    <section
      aria-label="Tutor avatar"
      className="rounded-lg border bg-card lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"
    >
      <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-4 p-4 lg:grid-cols-1">
        <TutorAvatar config={avatar} status={status} speaking={speaking} className="w-full lg:mx-auto lg:max-w-[220px]" />
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display text-xl leading-tight">{preset.name}</p>
              <p className="text-xs text-muted-foreground">{preset.role}</p>
            </div>
            <span
              data-testid="avatar-status"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                active ? "border-terracotta/40 bg-terracotta-soft text-foreground" : "bg-secondary text-secondary-foreground",
              )}
            >
              <span className={cn("size-1.5 rounded-full", active ? "bg-terracotta" : "bg-primary")} />
              {STATUS_LABEL[status]}
            </span>
          </div>

          <p aria-live="polite" data-testid="avatar-caption" className="border-l-2 border-terracotta pl-3 text-sm leading-relaxed">
            {text}
          </p>

          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="flex h-6 flex-1 items-center gap-[3px]">
              {BARS.map((h, i) => (
                <span
                  key={i}
                  data-on={speaking}
                  className="wave-bar w-1 rounded-full bg-primary/70"
                  style={{ height: `${h * 100}%`, animationDelay: `${i * 0.07}s` }}
                />
              ))}
            </div>
            {speaking && (
              <button type="button" onClick={hush} className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium hover:bg-accent">
                <Square className="size-3" aria-hidden="true" /> Stop
              </button>
            )}
            <button
              type="button"
              aria-pressed={avatar.muted}
              onClick={() => updateAvatar({ muted: !avatar.muted })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium hover:bg-accent",
                avatar.muted && "border-terracotta/40 bg-terracotta-soft",
              )}
            >
              {avatar.muted ? <VolumeX className="size-3.5" aria-hidden="true" /> : <Volume2 className="size-3.5" aria-hidden="true" />}
              {avatar.muted ? "Voice muted" : "Voice on"}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t p-4">
        <p className="eyebrow mb-2 text-muted-foreground">Choose your tutor</p>
        <div className="grid grid-cols-4 gap-2">
          {PRESET_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={avatar.preset === p.id}
              onClick={() => {
                applyPreset(p.id);
                say(`Hello, I'm ${p.name} — your ${p.role.toLowerCase()}.`, "encouraging", { silent: true });
              }}
              className={cn(
                "rounded-md border px-1 py-2 text-sm font-medium transition-colors hover:bg-accent",
                avatar.preset === p.id && "border-primary bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-accent"
        >
          Customise tutor
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
        {open && (
          <div className="space-y-5 px-4 pb-5">
            <div>
              <p className="mb-2 text-sm font-medium">Skin tone</p>
              <div className="flex gap-2">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone.hex}
                    type="button"
                    aria-label={`Skin tone: ${tone.label}`}
                    aria-pressed={avatar.skin === tone.hex}
                    onClick={() => updateAvatar({ skin: tone.hex })}
                    style={{ backgroundColor: tone.hex }}
                    className={cn(
                      "size-8 rounded-full border outline-offset-2",
                      avatar.skin === tone.hex && "outline-2 outline-primary",
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Toggle id="opt-sigah" label="Sigah headgear" checked={avatar.sigah} onChange={(v) => updateAvatar({ sigah: v })} />
              <Toggle id="opt-linangkit" label="Linangkit motif" checked={avatar.linangkit} onChange={(v) => updateAvatar({ linangkit: v })} />
              <Toggle id="opt-hijab" label="Hijab layer" checked={avatar.hijab} onChange={(v) => updateAvatar({ hijab: v })} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="teaching-style" className="block text-sm font-medium">
                Teaching style
              </label>
              <select
                id="teaching-style"
                className={field}
                value={avatar.style}
                onChange={(e) => {
                  const next = TEACHING_STYLES.find((s) => s.id === e.target.value);
                  if (next) updateAvatar({ style: next.id satisfies TeachingStyle });
                }}
              >
                {TEACHING_STYLES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span id="pitch-label" className="font-medium">Voice pitch</span>
                <span className="text-muted-foreground">{avatar.pitch.toFixed(2)}</span>
              </div>
              <Slider aria-labelledby="pitch-label" min={0.5} max={1.5} step={0.05} value={[avatar.pitch]} onValueChange={([v]) => v !== undefined && updateAvatar({ pitch: v })} />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span id="rate-label" className="font-medium">Speech rate</span>
                <span className="text-muted-foreground">{avatar.rate.toFixed(2)}×</span>
              </div>
              <Slider aria-labelledby="rate-label" min={0.6} max={1.4} step={0.05} value={[avatar.rate]} onValueChange={([v]) => v !== undefined && updateAvatar({ rate: v })} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="voice-persona" className="block text-sm font-medium">
                Smart Neural Voice Persona
              </label>
              <select id="voice-persona" className={field} value={avatar.voiceURI} onChange={(e) => updateAvatar({ voiceURI: e.target.value })}>
                <option value="auto">Auto — best match for {preset.name}</option>
                {ranked.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {isNaturalVoice(v) ? "★ " : ""}
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                {ranked.length === 0
                  ? "This browser offers no English speech voices, so the tutor will use captions only."
                  : `${naturalCount} natural voice${naturalCount === 1 ? "" : "s"} found (★) out of ${ranked.length}. Auto picks the most natural one that suits ${preset.name}.`}
              </p>
              <button
                type="button"
                onClick={() => say(`This is how I sound. I'm ${preset.name}, and I'm glad you're here.`, "explaining")}
                className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                Test voice
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
