import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { recommendAlternativeGate } from "@/lib/routing";
import { CROWD, GATES, congestionColor, levelFromDensity } from "@/lib/stadium-data";

export const Route = createFileRoute("/crowd")({
  head: () => ({
    meta: [
      { title: "Crowd Intelligence — StadiumAI 26" },
      { name: "description", content: "Live-looking crowd density, gate queues, and AI-driven redirect recommendations." },
    ],
  }),
  component: CrowdPage,
});

function CrowdPage() {
  const [snapshot, setSnapshot] = useState(CROWD);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSnapshot((prev) =>
        prev.map((z) => {
          const delta = Math.round((Math.random() - 0.5) * 6);
          const next = Math.max(10, Math.min(98, z.density + delta));
          return { ...z, density: next, trend: [...z.trend.slice(-9), next] };
        }),
      );
      setTick((t) => t + 1);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const critical = GATES.filter((g) => g.congestion === "critical" || g.congestion === "high");
  const alt = critical[0] ? recommendAlternativeGate(critical[0].id) : null;

  const trendData = snapshot[0].trend.map((_, i) => {
    const point: Record<string, number | string> = { t: `t-${snapshot[0].trend.length - i}` };
    for (const z of snapshot) point[z.zone] = z.trend[i];
    return point;
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold">Crowd Intelligence</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Simulated stream — updates every 5s. AI recommendations refresh with the data.
          </p>
        </header>

        {critical.length > 0 && (
          <div className="mt-6 glass border-l-4 border-l-rose-400 rounded-2xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" aria-hidden />
              <div className="text-sm">
                <p className="font-semibold text-rose-200">
                  AI recommendation ({critical[0].name} under strain)
                </p>
                <p className="mt-1 text-muted-foreground">
                  {critical[0].name} congestion is {critical[0].congestion} with a ~{critical[0].queueMinutes} min queue.
                  {alt && ` Redirect incoming visitors to ${alt.name} (~${alt.queueMinutes} min wait) — estimated to relieve pressure by ${Math.round(20 + Math.random() * 20)}%.`}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {snapshot.map((z) => {
            const level = levelFromDensity(z.density);
            return (
              <div key={z.zone} className="glass rounded-2xl p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">{z.zone}</p>
                <p className="mt-2 text-3xl font-bold tabular-nums">{z.density}%</p>
                <span className={`mt-2 inline-block text-xs rounded-full border px-2 py-0.5 ${congestionColor(level)}`}>
                  {level}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-2xl p-4">
            <h2 className="font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden /> Zone density trend
            </h2>
            <div className="mt-4 h-64" key={tick}>
              <ResponsiveContainer>
                <AreaChart data={trendData}>
                  <defs>
                    {snapshot.map((z, i) => (
                      <linearGradient key={z.zone} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={`var(--chart-${(i % 5) + 1})`} stopOpacity={0.6} />
                        <stop offset="95%" stopColor={`var(--chart-${(i % 5) + 1})`} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid stroke="oklch(0.3 0.03 260 / 40%)" strokeDasharray="3 3" />
                  <XAxis dataKey="t" stroke="oklch(0.6 0.02 250)" fontSize={10} />
                  <YAxis stroke="oklch(0.6 0.02 250)" fontSize={10} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "oklch(0.2 0.03 260)", border: "1px solid var(--border)", fontSize: 12 }} />
                  {snapshot.map((z, i) => (
                    <Area
                      key={z.zone}
                      type="monotone"
                      dataKey={z.zone}
                      stroke={`var(--chart-${(i % 5) + 1})`}
                      fill={`url(#grad-${i})`}
                      strokeWidth={2}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <h2 className="font-semibold">Gate queue times</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer>
                <BarChart data={GATES.map((g) => ({ name: g.id, minutes: g.queueMinutes }))}>
                  <CartesianGrid stroke="oklch(0.3 0.03 260 / 40%)" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="oklch(0.6 0.02 250)" fontSize={11} />
                  <YAxis stroke="oklch(0.6 0.02 250)" fontSize={11} />
                  <Tooltip contentStyle={{ background: "oklch(0.2 0.03 260)", border: "1px solid var(--border)", fontSize: 12 }} />
                  <Bar dataKey="minutes" fill="var(--neon-cyan)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
