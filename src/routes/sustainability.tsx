import { createFileRoute } from "@tanstack/react-router";
import { Droplet, Leaf, Recycle, TrainFront, Zap } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SUSTAINABILITY } from "@/lib/stadium-data";

export const Route = createFileRoute("/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability — StadiumAI 26" },
      { name: "description", content: "Simulated public transport adoption, recycling, energy, water refills and carbon savings." },
    ],
  }),
  component: SustainabilityPage,
});

function SustainabilityPage() {
  const m = SUSTAINABILITY;
  const suggestions = [
    "Extend the free-shuttle window by 30 minutes after final whistle — projected +6% metro adoption.",
    "Direct concession vendors to reduce single-use packaging at Food Court East where waste is 22% above target.",
    "Highlight the 8 water-refill stations near critical zones — projected 12% single-use bottle reduction.",
  ];

  const cards = [
    { icon: TrainFront, label: "Public transport adoption", value: `${m.publicTransportAdoption}%`, tint: "var(--neon-cyan)" },
    { icon: Recycle, label: "Recycling rate", value: `${m.recyclingRate}%`, tint: "var(--chart-2)" },
    { icon: Zap, label: "Energy usage", value: `${m.energyUsageMwh} MWh`, tint: "var(--chart-4)" },
    { icon: Droplet, label: "Water refills", value: m.waterRefills.toLocaleString(), tint: "var(--neon-blue)" },
    { icon: Leaf, label: "Carbon saved", value: `${m.carbonSavedKg.toLocaleString()} kg`, tint: "var(--neon-violet)" },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold">Sustainability</h1>
          <p className="mt-1 text-sm text-muted-foreground">Simulated metrics with AI-generated suggestions.</p>
        </header>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((c) => (
            <div key={c.label} className="glass rounded-2xl p-4">
              <c.icon className="h-5 w-5" style={{ color: c.tint }} aria-hidden />
              <p className="mt-3 text-xs text-muted-foreground uppercase tracking-wider">{c.label}</p>
              <p className="mt-1 text-2xl font-bold tabular-nums">{c.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-8 glass rounded-2xl p-5">
          <h2 className="font-semibold">AI sustainability suggestions</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {suggestions.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-[var(--neon-cyan)]" aria-hidden />
                <span className="text-muted-foreground">{s}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
