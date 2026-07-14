import { createFileRoute } from "@tanstack/react-router";
import { Accessibility, Bus, Car, Footprints, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { usePreferences } from "@/lib/preferences";
import { TRANSPORT, congestionColor } from "@/lib/stadium-data";

export const Route = createFileRoute("/transport")({
  head: () => ({
    meta: [
      { title: "Transportation Assistant — StadiumAI 26" },
      { name: "description", content: "Metro, bus, shuttle, taxi and walking options — ranked with AI recommendations." },
    ],
  }),
  component: TransportPage,
});

const ICON = { metro: Train, bus: Bus, shuttle: Bus, taxi: Car, walk: Footprints } as const;

function TransportPage() {
  const { prefs } = usePreferences();
  const rankedOptions = [...TRANSPORT]
    .filter((o) => !prefs.wheelchair || o.accessible)
    .sort((a, b) => {
      const congestionRank = { low: 0, medium: 1, high: 2, critical: 3 };
      return (
        congestionRank[a.crowd] - congestionRank[b.crowd] || a.etaMinutes - b.etaMinutes
      );
    });

  const top = rankedOptions[0];

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold">Transportation</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ranked by crowd and ETA. Toggle wheelchair routing on the Accessibility page to filter.
          </p>
        </header>

        {top && (
          <div className="mt-6 glass rounded-2xl p-4 border-l-4 border-l-[var(--neon-cyan)]">
            <p className="text-xs text-[var(--neon-cyan)] uppercase tracking-wider">AI recommendation</p>
            <p className="mt-1 font-semibold">{top.name}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              ETA ~{top.etaMinutes} min · crowd {top.crowd}. {top.note ?? "Best current option based on live-looking crowd data."}
            </p>
          </div>
        )}

        <ul className="mt-6 grid gap-3">
          {rankedOptions.map((o) => {
            const Icon = ICON[o.mode];
            return (
              <li key={o.id} className="glass rounded-xl p-4 flex items-center gap-4">
                <div className="grid place-items-center h-10 w-10 rounded-lg bg-gradient-to-br from-[var(--neon-blue)]/40 to-[var(--neon-violet)]/40">
                  <Icon className="h-5 w-5 text-[var(--neon-cyan)]" aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{o.name}</p>
                  {o.note && <p className="text-xs text-muted-foreground mt-0.5">{o.note}</p>}
                </div>
                <div className="text-right text-sm">
                  <p className="tabular-nums">{o.etaMinutes} min</p>
                  <span className={`text-xs rounded-full border px-2 py-0.5 ${congestionColor(o.crowd)}`}>
                    {o.crowd}
                  </span>
                </div>
                {o.accessible && (
                  <Accessibility className="h-4 w-4 text-[var(--neon-cyan)]" aria-label="Accessible" />
                )}
              </li>
            );
          })}
          {rankedOptions.length === 0 && (
            <li className="glass rounded-xl p-6 text-center text-sm text-muted-foreground">
              No accessible options match your filters.
            </li>
          )}
        </ul>
      </div>
    </AppShell>
  );
}
