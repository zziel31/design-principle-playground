<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Tutor replies and speech resolve in the browser in this order: user-configured backend proxy, session-only key (sessionStorage), built-in engine (`src/lib/tutor-engine.ts`). Why: the app must work with no key and never ship a secret in source.
- Curriculum and quiz content are data in `src/lib/curriculum.ts` and `src/lib/quiz.ts`; pages and the built-in tutor both read them. Why: one source of truth for the principles.
- Shared tutor state (avatar config, status, speech, chat, settings) lives in `StudioProvider` (`src/lib/studio.tsx`), mounted in `__root.tsx`. Why: the avatar persists and reacts across pages.
- Study pages live under the pathless layout `src/routes/_studio.tsx`, which renders the avatar panel; the Overview stays outside it. Why: Overview is full-width without the avatar.
- The avatar is layered inline SVG (`src/components/tutor-avatar.tsx`) driven by `--ax/--ay` CSS variables; presets are data in `src/lib/avatar.ts`. Why: no image assets, easy to add characters.
