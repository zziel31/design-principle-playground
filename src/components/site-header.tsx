import { Link } from "@tanstack/react-router";
import { Settings2 } from "lucide-react";

import { useStudio } from "@/lib/studio";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/modules", label: "Learning Modules" },
  { to: "/tutor", label: "AI Avatar Tutor" },
  { to: "/quiz", label: "Practice Quiz" },
] as const;

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="12" fill="var(--primary)" />
      <rect x="14" y="14" width="36" height="36" fill="none" stroke="var(--primary-foreground)" strokeWidth="3" />
      <path d="M14 38h22V14" fill="none" stroke="var(--primary-foreground)" strokeWidth="3" />
      <circle cx="43" cy="44" r="6" fill="var(--terracotta)" />
    </svg>
  );
}

export function SiteHeader() {
  const { setSettingsOpen } = useStudio();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 lg:grid-cols-[auto_minmax(0,1fr)_auto]">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <BrandMark className="size-8 shrink-0" />
            <span className="truncate font-display text-lg font-medium tracking-tight">Multimedia Design Studio</span>
          </Link>
          <nav aria-label="Main" className="order-last col-span-2 -mx-1 flex gap-1 overflow-x-auto lg:order-none lg:col-span-1 lg:justify-center">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "border-terracotta! text-foreground!" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-accent"
          >
            <Settings2 className="size-4" aria-hidden="true" />
            Settings
          </button>
        </div>
      </div>
    </header>
  );
}
