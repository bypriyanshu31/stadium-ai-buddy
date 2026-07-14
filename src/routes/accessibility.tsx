import { createFileRoute } from "@tanstack/react-router";
import { Accessibility, Contrast, Type, Volume2, Zap } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { usePreferences } from "@/lib/preferences";
import { FACILITIES, GATES } from "@/lib/stadium-data";

export const Route = createFileRoute("/accessibility")({
  head: () => ({
    meta: [
      { title: "Accessibility — StadiumAI 26" },
      { name: "description", content: "Accessibility preferences and accessible facilities across the venue." },
    ],
  }),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const { prefs, setPrefs } = usePreferences();

  const toggles = [
    { key: "highContrast" as const, label: "High contrast mode", icon: Contrast, description: "Maximum contrast between text and background." },
    { key: "largeText" as const, label: "Large text", icon: Type, description: "Increase base font size across the app." },
    { key: "reducedMotion" as const, label: "Reduced motion", icon: Zap, description: "Disable non-essential animations and transitions." },
    { key: "wheelchair" as const, label: "Wheelchair routing", icon: Accessibility, description: "Prefer accessible gates, elevators, and step-free paths." },
  ];

  const accessibleGates = GATES.filter((g) => g.accessible);
  const accessibleFacilities = FACILITIES.filter((f) => f.accessible || f.type === "accessible_restroom" || f.type === "elevator");

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold">Accessibility</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Preferences apply instantly and persist to this device.
          </p>
        </header>

        <section aria-labelledby="prefs-h" className="mt-6">
          <h2 id="prefs-h" className="sr-only">Preferences</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {toggles.map((t) => (
              <label
                key={t.key}
                className="glass rounded-xl p-4 flex items-start gap-3 cursor-pointer"
              >
                <t.icon className="h-5 w-5 text-[var(--neon-cyan)] mt-0.5" aria-hidden />
                <div className="flex-1">
                  <p className="font-medium">{t.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.description}</p>
                </div>
                <input
                  type="checkbox"
                  role="switch"
                  checked={prefs[t.key]}
                  onChange={(e) => setPrefs({ [t.key]: e.target.checked })}
                  className="h-5 w-5 accent-[var(--neon-blue)]"
                  aria-label={t.label}
                />
              </label>
            ))}
          </div>
        </section>

        <section aria-labelledby="a11y-facilities" className="mt-8">
          <h2 id="a11y-facilities" className="text-xl font-semibold">Accessible venue map data</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="glass rounded-2xl p-4">
              <h3 className="font-semibold text-sm">Accessible gates</h3>
              <ul className="mt-3 space-y-1.5 text-sm">
                {accessibleGates.map((g) => (
                  <li key={g.id} className="flex justify-between">
                    <span className="text-muted-foreground">{g.name}</span>
                    <span className="text-xs">{g.queueMinutes}m queue</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass rounded-2xl p-4">
              <h3 className="font-semibold text-sm">Elevators & accessible restrooms</h3>
              <ul className="mt-3 space-y-1.5 text-sm">
                {accessibleFacilities.map((f) => (
                  <li key={f.id} className="text-muted-foreground">{f.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-8 glass rounded-2xl p-4 text-sm text-muted-foreground">
          <p className="flex items-center gap-2 text-foreground font-medium">
            <Volume2 className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden />
            Screen reader friendly
          </p>
          <p className="mt-2">Every page uses semantic landmarks, ARIA live regions for dynamic updates, keyboard focus rings, and a skip-to-content link.</p>
        </section>
      </div>
    </AppShell>
  );
}
