import { createFileRoute } from "@tanstack/react-router";
import { Accessibility, Info, Navigation } from "lucide-react";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { usePreferences } from "@/lib/preferences";
import { recommendRoute } from "@/lib/routing";
import {
  FACILITIES,
  GATES,
  SECTIONS,
  congestionColor,
  type FacilityType,
} from "@/lib/stadium-data";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Smart Stadium Navigation — StadiumAI 26" },
      { name: "description", content: "Interactive stadium map with congestion-aware, accessible routing." },
    ],
  }),
  component: MapPage,
});

const FACILITY_STYLE: Record<FacilityType, { color: string; symbol: string; label: string }> = {
  medical: { color: "#f87171", symbol: "+", label: "Medical" },
  restroom: { color: "#94a3b8", symbol: "WC", label: "Restroom" },
  accessible_restroom: { color: "#67e8f9", symbol: "♿", label: "Accessible restroom" },
  food: { color: "#fbbf24", symbol: "F", label: "Food" },
  elevator: { color: "#a78bfa", symbol: "↕", label: "Elevator" },
  exit: { color: "#f472b6", symbol: "X", label: "Emergency exit" },
  water_refill: { color: "#60a5fa", symbol: "W", label: "Water" },
};

function MapPage() {
  const { prefs, setPrefs } = usePreferences();
  const [from, setFrom] = useState("G4");
  const [to, setTo] = useState("B12");
  const [visible, setVisible] = useState<Record<FacilityType, boolean>>({
    medical: true,
    restroom: true,
    accessible_restroom: true,
    food: true,
    elevator: true,
    exit: true,
    water_refill: true,
  });

  const route = useMemo(() => recommendRoute(from, to, prefs.wheelchair), [from, to, prefs.wheelchair]);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Smart Stadium Navigation</h1>
            <p className="mt-1 text-sm text-muted-foreground">Simulated venue — Aurora Arena.</p>
          </div>
          <button
            onClick={() => setPrefs({ wheelchair: !prefs.wheelchair })}
            aria-pressed={prefs.wheelchair}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
              prefs.wheelchair
                ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)]"
                : "border-border"
            }`}
          >
            <Accessibility className="h-4 w-4" aria-hidden /> Accessible route
          </button>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="glass rounded-2xl p-4">
            <div className="relative aspect-[4/3] rounded-xl bg-gradient-to-br from-[oklch(0.13_0.03_265)] to-[oklch(0.19_0.05_260)] overflow-hidden border border-border/60">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" role="img" aria-label="Stadium map">
                <defs>
                  <radialGradient id="pitch" cx="50%" cy="50%" r="30%">
                    <stop offset="0%" stopColor="oklch(0.5 0.15 150)" />
                    <stop offset="100%" stopColor="oklch(0.3 0.1 155)" />
                  </radialGradient>
                </defs>
                <ellipse cx="50" cy="50" rx="42" ry="34" fill="none" stroke="oklch(0.4 0.04 260)" strokeWidth="0.6" />
                <ellipse cx="50" cy="50" rx="30" ry="22" fill="none" stroke="oklch(0.4 0.04 260)" strokeWidth="0.4" />
                <ellipse cx="50" cy="50" rx="18" ry="12" fill="url(#pitch)" opacity="0.85" />

                {/* Route */}
                {route && (
                  <>
                    <polyline
                      points={route.waypoints.map((w) => `${w.x},${w.y}`).join(" ")}
                      fill="none"
                      stroke="oklch(0.78 0.17 195)"
                      strokeWidth="1.2"
                      strokeDasharray="2 1.5"
                      strokeLinejoin="round"
                    />
                  </>
                )}

                {/* Gates */}
                {GATES.map((g) => (
                  <g key={g.id}>
                    <circle
                      cx={g.x}
                      cy={g.y}
                      r={2.4}
                      fill={
                        g.congestion === "critical"
                          ? "#f43f5e"
                          : g.congestion === "high"
                            ? "#fb923c"
                            : g.congestion === "medium"
                              ? "#fbbf24"
                              : "#34d399"
                      }
                      stroke="white"
                      strokeWidth="0.3"
                    >
                      <title>{`${g.name} — ${g.queueMinutes} min queue`}</title>
                    </circle>
                    <text x={g.x} y={g.y - 3.5} fontSize="2.2" fill="#e2e8f0" textAnchor="middle">
                      {g.id}
                    </text>
                  </g>
                ))}

                {/* Sections */}
                {SECTIONS.map((s) => (
                  <g key={s.id}>
                    <rect x={s.x - 2.2} y={s.y - 1.4} width="4.4" height="2.8" rx="0.6" fill="oklch(0.35 0.05 260)" stroke="oklch(0.6 0.1 260)" strokeWidth="0.2" />
                    <text x={s.x} y={s.y + 0.7} fontSize="1.8" fill="#e2e8f0" textAnchor="middle">
                      {s.label}
                    </text>
                  </g>
                ))}

                {/* Facilities */}
                {FACILITIES.filter((f) => visible[f.type]).map((f) => {
                  const s = FACILITY_STYLE[f.type];
                  return (
                    <g key={f.id}>
                      <circle cx={f.x} cy={f.y} r="1.5" fill={s.color} opacity="0.9">
                        <title>{f.name}</title>
                      </circle>
                      <text x={f.x} y={f.y + 0.6} fontSize="1.3" fill="#0b1224" textAnchor="middle" fontWeight="700">
                        {s.symbol}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.keys(FACILITY_STYLE) as FacilityType[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setVisible((v) => ({ ...v, [k]: !v[k] }))}
                  aria-pressed={visible[k]}
                  className={`text-xs rounded-full border px-3 py-1 flex items-center gap-1 ${
                    visible[k] ? "border-border bg-secondary/60" : "border-border/40 opacity-50"
                  }`}
                >
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ background: FACILITY_STYLE[k].color }}
                    aria-hidden
                  />
                  {FACILITY_STYLE[k].label}
                </button>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-2xl p-4">
              <h2 className="font-semibold">Plan a route</h2>
              <div className="mt-3 grid gap-3">
                <label className="text-xs text-muted-foreground">
                  From
                  <select value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-full rounded-md bg-secondary/60 border border-border p-2 text-sm">
                    <optgroup label="Gates">
                      {GATES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </optgroup>
                    <optgroup label="Sections">
                      {SECTIONS.map((s) => <option key={s.id} value={s.id}>Section {s.label}</option>)}
                    </optgroup>
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">
                  To
                  <select value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 w-full rounded-md bg-secondary/60 border border-border p-2 text-sm">
                    <optgroup label="Sections">
                      {SECTIONS.map((s) => <option key={s.id} value={s.id}>Section {s.label}</option>)}
                    </optgroup>
                    <optgroup label="Gates">
                      {GATES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </optgroup>
                    <optgroup label="Facilities">
                      {FACILITIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </optgroup>
                  </select>
                </label>
              </div>

              {route ? (
                <div className="mt-4 space-y-2 text-sm" aria-live="polite">
                  <div className="flex items-center gap-2 text-[var(--neon-cyan)]">
                    <Navigation className="h-4 w-4" aria-hidden />
                    <span>{route.walkMinutes} min · {route.distanceMeters} m</span>
                  </div>
                  <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                    {route.waypoints.map((w, i) => <li key={i}>{w.label}</li>)}
                  </ol>
                  {route.congestionWarning && (
                    <p className="text-xs text-amber-300 flex items-start gap-1"><Info className="h-3 w-3 mt-0.5" aria-hidden /> {route.congestionWarning}</p>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">Select a start and destination.</p>
              )}
            </div>

            <div className="glass rounded-2xl p-4">
              <h2 className="font-semibold text-sm">Gate queues</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {GATES.map((g) => (
                  <li key={g.id} className="flex items-center justify-between">
                    <span className="text-muted-foreground">{g.name}</span>
                    <span className={`text-xs rounded-full border px-2 py-0.5 ${congestionColor(g.congestion)}`}>
                      {g.queueMinutes}m
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
