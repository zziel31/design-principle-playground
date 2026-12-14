import { Outlet, createFileRoute, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";

import { AvatarPanel } from "@/components/avatar-panel";
import { useStudio } from "@/lib/studio";

const GREETINGS: Record<string, string> = {
  "/modules": "These are the study notes. Tap 'Hear Avatar Tip' on any module and I'll give you my one-line take.",
  "/tutor": "This is our workspace. Ask me anything, or use the quick prompts to get started.",
  "/quiz": "Ten questions, no pressure. I'll explain every answer as we go.",
};

export const Route = createFileRoute("/_studio")({
  component: StudioLayout,
});

function StudioLayout() {
  const pathname = useLocation({ select: (l) => l.pathname });
  const { say } = useStudio();

  // The tutor acknowledges each page change with a caption, without speaking over the visitor.
  useEffect(() => {
    const greeting = GREETINGS[pathname];
    if (greeting) say(greeting, "encouraging", { silent: true });
  }, [pathname, say]);

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-12">
      <aside className="min-w-0 lg:order-2">
        <AvatarPanel />
      </aside>
      <div className="min-w-0 lg:order-1">
        <Outlet />
      </div>
    </div>
  );
}
