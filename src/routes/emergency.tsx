import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Baby, Flame, HeartPulse, Phone, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { nearestFacilities } from "@/lib/routing";
import { SECTIONS } from "@/lib/stadium-data";

export const Route = createFileRoute("/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Assistance — StadiumAI 26" },
      { name: "description", content: "Guided steps for medical, lost persons, evacuation, security, and accessibility emergencies." },
    ],
  }),
  component: EmergencyPage,
});

const SCENARIOS = [
  {
    key: "medical",
    icon: HeartPulse,
    title: "Medical emergency",
    steps: (loc: string) => [
      "If life-threatening, alert nearest stadium staff or call local emergency services immediately.",
      `Nearest medical post: ${nearestFacilities(loc, "medical", { limit: 1 })[0]?.name ?? "Medical Post 1"}.`,
      "Do not move the person if a spinal injury is possible.",
      "Send someone to flag down the nearest steward while you stay with the patient.",
    ],
  },
  {
    key: "lost",
    icon: Baby,
    title: "Lost child / person",
    steps: () => [
      "Stay where you last saw them — they may return to the same spot.",
      "Report immediately at the nearest gate or Guest Services desk.",
      "Provide clothing description, age, and a recent photo if available.",
      "Announcements can be broadcast venue-wide within 2 minutes.",
    ],
  },
  {
    key: "fire",
    icon: Flame,
    title: "Fire / evacuation",
    steps: () => [
      "Follow lit EXIT signs — do NOT use elevators unless directed.",
      "Nearest emergency exits: North (X1), East (X2), South (X3), West (X4).",
      "Assist those with reduced mobility toward the elevator lobbies (staff will operate them).",
      "Walk, do not run. Follow steward instructions.",
    ],
  },
  {
    key: "security",
    icon: ShieldAlert,
    title: "Security concern",
    steps: () => [
      "Do not confront the individual.",
      "Move calmly to a safer area and alert stadium security immediately.",
      "Note description and last-seen direction.",
    ],
  },
  {
    key: "accessibility",
    icon: AlertTriangle,
    title: "Accessibility emergency",
    steps: (loc: string) => [
      "Alert nearest staff — accessibility teams have priority response.",
      `Nearest accessible restroom: ${nearestFacilities(loc, "accessible_restroom", { accessible: true, limit: 1 })[0]?.name ?? "Accessible Restroom N"}.`,
      "Elevators East and West are staffed during matchday.",
    ],
  },
] as const;

function EmergencyPage() {
  const [location, setLocation] = useState("C4");
  const [active, setActive] = useState<(typeof SCENARIOS)[number]["key"]>("medical");
  const scenario = SCENARIOS.find((s) => s.key === active)!;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="glass rounded-2xl p-4 border-l-4 border-l-rose-400 flex items-start gap-3">
          <Phone className="h-5 w-5 text-rose-400 mt-0.5" aria-hidden />
          <p className="text-sm">
            <span className="font-semibold text-rose-200">If in immediate danger, call local emergency services now.</span>{" "}
            This AI-assisted guidance does not replace on-site personnel.
          </p>
        </div>

        <header className="mt-6">
          <h1 className="text-2xl md:text-3xl font-bold">Emergency Assistance</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a scenario for step-by-step guidance grounded in the stadium map.
          </p>
        </header>

        <div className="mt-6 grid gap-2 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label="Scenario">
          {SCENARIOS.map((s) => (
            <button
              key={s.key}
              role="tab"
              aria-selected={active === s.key}
              onClick={() => setActive(s.key)}
              className={`glass rounded-xl p-3 flex items-center gap-2 text-sm ${
                active === s.key ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/10" : ""
              }`}
            >
              <s.icon className="h-4 w-4 text-rose-300" aria-hidden />
              {s.title}
            </button>
          ))}
        </div>

        <div className="mt-6 glass rounded-2xl p-5">
          <label className="block text-xs uppercase tracking-wide text-muted-foreground">
            Your section
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 block w-full max-w-xs rounded-md bg-secondary/60 border border-border p-2 text-sm"
            >
              {SECTIONS.map((s) => <option key={s.id} value={s.id}>Section {s.label}</option>)}
            </select>
          </label>

          <h2 className="mt-6 text-xl font-semibold flex items-center gap-2">
            <scenario.icon className="h-5 w-5 text-rose-300" aria-hidden />
            {scenario.title} — guided steps
          </h2>
          <ol className="mt-4 space-y-2 text-sm">
            {scenario.steps(location).map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 grid place-items-center h-6 w-6 rounded-full bg-rose-500/20 text-rose-200 text-xs font-semibold shrink-0">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>

          <button
            onClick={() => window.alert("This is a prototype — no live emergency call is placed.")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rose-500 text-white px-4 py-2 text-sm font-medium"
          >
            <Phone className="h-4 w-4" aria-hidden /> Alert stadium staff (demo)
          </button>
        </div>
      </div>
    </AppShell>
  );
}
