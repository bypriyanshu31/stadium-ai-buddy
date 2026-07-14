import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Activity, AlertTriangle, Bot, Loader2, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CROWD, GATES, INCIDENTS, STADIUM_META, SUSTAINABILITY, congestionColor } from "@/lib/stadium-data";
import { toast } from "sonner";

export const Route = createFileRoute("/organizer")({
  head: () => ({
    meta: [
      { title: "Organizer Command Center — StadiumAI 26" },
      { name: "description", content: "Consolidated operations view with an on-demand AI operations brief." },
    ],
  }),
  component: OrganizerPage,
});

function OrganizerPage() {
  const brief = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/operations-brief", { method: "POST" });
      if (!res.ok) throw new Error("Brief unavailable");
      return (await res.json()) as { brief: string; mode: "live" | "demo" };
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const occupancy = Math.round((STADIUM_META.currentAttendance / STADIUM_META.totalCapacity) * 100);
  const openIncidents = INCIDENTS.filter((i) => i.status !== "resolved");

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Organizer Command Center</h1>
            <p className="mt-1 text-sm text-muted-foreground">{STADIUM_META.name}</p>
          </div>
          <button
            onClick={() => brief.mutate()}
            disabled={brief.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium neon-ring disabled:opacity-50"
          >
            {brief.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Bot className="h-4 w-4" aria-hidden />}
            Generate AI Operations Brief
          </button>
        </header>

        {brief.data && (
          <div className="mt-4 glass rounded-2xl p-5 border-l-4 border-l-[var(--neon-cyan)]" aria-live="polite">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-[var(--neon-cyan)]">
              <Bot className="h-3.5 w-3.5" aria-hidden />
              AI operations brief · {brief.data.mode === "live" ? "Live AI" : "Demo Mode"}
            </div>
            <pre className="mt-3 whitespace-pre-wrap text-sm font-sans text-foreground/90">{brief.data.brief}</pre>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Users} label="Attendance" value={STADIUM_META.currentAttendance.toLocaleString()} sub={`${occupancy}% of ${STADIUM_META.totalCapacity.toLocaleString()}`} />
          <Stat icon={Activity} label="Open incidents" value={openIncidents.length} sub={`${INCIDENTS.length} total today`} />
          <Stat icon={AlertTriangle} label="Critical gates" value={GATES.filter((g) => g.congestion === "critical").length} sub={`${GATES.filter((g) => g.congestion === "high").length} high`} />
          <Stat icon={Bot} label="Sustainability" value={`${SUSTAINABILITY.publicTransportAdoption}%`} sub="Public-transport adoption" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-2xl p-4">
            <h2 className="font-semibold">Gate status</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {GATES.map((g) => (
                <li key={g.id} className="flex items-center justify-between">
                  <span>{g.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{g.queueMinutes}m</span>
                    <span className={`text-xs rounded-full border px-2 py-0.5 ${congestionColor(g.congestion)}`}>{g.congestion}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-2xl p-4">
            <h2 className="font-semibold">Zone density</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {CROWD.map((z) => (
                <li key={z.zone}>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{z.zone}</span><span>{z.density}%</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-violet)]"
                      style={{ width: `${z.density}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-2xl p-4 lg:col-span-2">
            <h2 className="font-semibold">Recent incidents</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted-foreground">
                  <tr className="text-left">
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Location</th>
                    <th className="py-2 pr-4">Severity</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {INCIDENTS.map((i) => (
                    <tr key={i.id}>
                      <td className="py-2 pr-4 tabular-nums text-muted-foreground">{i.time}</td>
                      <td className="py-2 pr-4">{i.type.replace("_", " ")}</td>
                      <td className="py-2 pr-4">{i.location}</td>
                      <td className="py-2 pr-4">
                        <span
                          className={`text-xs rounded-full border px-2 py-0.5 ${
                            i.severity === "critical"
                              ? "border-rose-400/40 text-rose-300 bg-rose-400/10"
                              : i.severity === "warning"
                                ? "border-amber-300/40 text-amber-300 bg-amber-300/10"
                                : "border-border text-muted-foreground"
                          }`}
                        >
                          {i.severity}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-muted-foreground">{i.status}</td>
                      <td className="py-2 text-muted-foreground">{i.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ icon: Icon, label, value, sub }: { icon: typeof Users; label: string; value: string | number; sub?: string }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}
