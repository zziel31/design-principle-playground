import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { CLOUD_VOICES } from "@/lib/cloud-tts";
import { DEFAULT_SETTINGS, useStudio, type StudioSettings } from "@/lib/studio";
import { SOURCE_LABEL } from "@/lib/tutor-engine";

const field =
  "h-10 w-full rounded-md border border-input bg-card px-3 text-sm outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function SettingsDialog() {
  const { settingsOpen, setSettingsOpen, settings, sessionKey, saveSettings, activeMode } = useStudio();
  const [draft, setDraft] = useState<StudioSettings>(settings);
  const [key, setKey] = useState(sessionKey);

  useEffect(() => {
    if (settingsOpen) {
      setDraft(settings);
      setKey(sessionKey);
    }
  }, [settingsOpen, settings, sessionKey]);

  const set = (patch: Partial<StudioSettings>) => setDraft((d) => ({ ...d, ...patch }));
  const save = () => {
    saveSettings(
      {
        ...draft,
        proxyUrl: draft.proxyUrl.trim(),
        ttsEndpoint: draft.ttsEndpoint.trim(),
        geminiModel: draft.geminiModel.trim() || DEFAULT_SETTINGS.geminiModel,
        openrouterModel: draft.openrouterModel.trim() || DEFAULT_SETTINGS.openrouterModel,
      },
      key.trim(),
    );
    setSettingsOpen(false);
  };

  return (
    <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Settings</DialogTitle>
          <DialogDescription>
            The tutor works straight away with its built-in curriculum assistant. Connect an AI model here if you want
            open-ended answers.
          </DialogDescription>
        </DialogHeader>

        <p className="rounded-md border bg-secondary px-3 py-2 text-sm">
          Replies currently come from: <strong className="font-semibold">{SOURCE_LABEL[activeMode]}</strong>
        </p>

        <div className="space-y-6">
          <section className="space-y-2">
            <h3 className="text-lg">1. Backend proxy endpoint</h3>
            <p className="text-sm text-muted-foreground">
              Recommended for a live site. Your own server keeps the API key; the app sends it the conversation as{" "}
              <code className="text-xs">{"{ messages, topic, teachingStyle, system }"}</code> and expects{" "}
              <code className="text-xs">{"{ reply }"}</code> back.
            </p>
            <label className="block text-sm font-medium" htmlFor="proxy-url">
              Proxy URL
            </label>
            <input
              id="proxy-url"
              type="url"
              inputMode="url"
              placeholder="https://your-server.example/api/tutor"
              className={field}
              value={draft.proxyUrl}
              onChange={(e) => set({ proxyUrl: e.target.value })}
            />
          </section>

          <section className="space-y-2 border-t pt-5">
            <h3 className="text-lg">2. Temporary session key</h3>
            <p className="text-sm text-muted-foreground">
              For testing on your own computer only. An API key entered here stays in this browser tab and is forgotten
              when the tab closes. It is never saved into the app.
            </p>
            <label className="block text-sm font-medium" htmlFor="session-provider">
              Provider
            </label>
            <select
              id="session-provider"
              className={field}
              value={draft.sessionProvider}
              onChange={(e) => set({ sessionProvider: e.target.value === "openrouter" ? "openrouter" : "gemini" })}
            >
              <option value="gemini">Google Gemini</option>
              <option value="openrouter">OpenRouter</option>
            </select>
            <label className="block text-sm font-medium" htmlFor="session-key">
              {draft.sessionProvider === "openrouter" ? "OpenRouter API key" : "Gemini API key"}
            </label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <input
                id="session-key"
                type="password"
                autoComplete="off"
                placeholder={
                  draft.sessionProvider === "openrouter" ? "Paste sk-or-... key for this session" : "Paste a key for this session"
                }
                className={field}
                value={key}
                onChange={(e) => setKey(e.target.value)}
              />
              <Button type="button" variant="outline" className="h-10" onClick={() => setKey("")} disabled={!key}>
                Clear key
              </Button>
            </div>
            {draft.sessionProvider === "openrouter" ? (
              <>
                <label className="block text-sm font-medium" htmlFor="openrouter-model">
                  OpenRouter model
                </label>
                <input
                  id="openrouter-model"
                  placeholder="openai/gpt-4o-mini"
                  className={field}
                  value={draft.openrouterModel}
                  onChange={(e) => set({ openrouterModel: e.target.value })}
                />
              </>
            ) : (
              <>
                <label className="block text-sm font-medium" htmlFor="gemini-model">
                  Gemini model
                </label>
                <input
                  id="gemini-model"
                  className={field}
                  value={draft.geminiModel}
                  onChange={(e) => set({ geminiModel: e.target.value })}
                />
              </>
            )}
          </section>

          <section className="space-y-3 border-t pt-5">
            <h3 className="text-lg">3. Cloud voice (optional)</h3>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <label htmlFor="cloud-tts" className="text-sm">
                <span className="font-medium">Use Gemini audio for the tutor's voice</span>
                <span className="block text-muted-foreground">
                  Needs the session key above or a voice endpoint. Otherwise the tutor uses your browser's voices.
                </span>
              </label>
              <Switch id="cloud-tts" checked={draft.cloudTts} onCheckedChange={(v) => set({ cloudTts: v })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="tts-voice">
                  Cloud voice
                </label>
                <select id="tts-voice" className={field} value={draft.ttsVoice} onChange={(e) => set({ ttsVoice: e.target.value })}>
                  {CLOUD_VOICES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium" htmlFor="tts-endpoint">
                  Voice endpoint (optional)
                </label>
                <input
                  id="tts-endpoint"
                  type="url"
                  placeholder="https://your-server.example/api/speak"
                  className={field}
                  value={draft.ttsEndpoint}
                  onChange={(e) => set({ ttsEndpoint: e.target.value })}
                />
              </div>
            </div>
          </section>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={() => { setDraft(DEFAULT_SETTINGS); setKey(""); }}>
            Reset to built-in
          </Button>
          <Button type="button" onClick={save}>
            Save settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
