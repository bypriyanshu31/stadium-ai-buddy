import { Link, useLocation } from "@tanstack/react-router";
import {
  Accessibility,
  AlertTriangle,
  BarChart3,
  Bot,
  Leaf,
  Map,
  Menu,
  ShieldAlert,
  Sparkles,
  Train,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { LANGUAGES, t, type Language } from "@/lib/i18n";
import { usePreferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/assistant", label: "assistant", icon: Bot },
  { to: "/map", label: "map", icon: Map },
  { to: "/crowd", label: "crowd", icon: BarChart3 },
  { to: "/accessibility", label: "accessibility", icon: Accessibility },
  { to: "/transport", label: "transport", icon: Train },
  { to: "/sustainability", label: "sustainability", icon: Leaf },
  { to: "/organizer", label: "organizer", icon: ShieldAlert },
  { to: "/emergency", label: "emergency", icon: AlertTriangle },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { prefs, setPrefs } = usePreferences();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-dvh flex flex-col">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 glass border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 h-14 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 font-semibold">
            <span className="grid place-items-center h-8 w-8 rounded-md bg-gradient-to-br from-[var(--neon-blue)] to-[var(--neon-violet)] text-primary-foreground">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-gradient">StadiumAI 26</span>
          </Link>
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 ml-4">
            {NAV.map((n) => {
              const active = location.pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors",
                    active && "text-foreground bg-secondary/70",
                  )}
                >
                  {t(prefs.language, n.label as never)}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <label className="sr-only" htmlFor="lang-select">
              Language
            </label>
            <select
              id="lang-select"
              value={prefs.language}
              onChange={(e) => setPrefs({ language: e.target.value as Language })}
              className="bg-secondary/70 border border-border rounded-md text-sm px-2 py-1.5"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
            <button
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden p-2 rounded-md border border-border bg-secondary/60"
              aria-label="Toggle navigation"
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            aria-label="Mobile"
            className="lg:hidden border-t border-border/60 px-4 py-3 grid grid-cols-2 gap-2"
          >
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-md bg-secondary/60 text-sm"
              >
                <n.icon className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden />
                {t(prefs.language, n.label as never)}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border/60 mt-10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted-foreground flex flex-wrap items-center gap-3 justify-between">
          <span>© 2026 StadiumAI 26 — original hackathon prototype. Not affiliated with FIFA.</span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--neon-cyan)] animate-pulse" />
            {t(prefs.language, "demoBadge")}
          </span>
        </div>
      </footer>
    </div>
  );
}
