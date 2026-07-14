import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Accessibility,
  Bot,
  BarChart3,
  Cpu,
  Leaf,
  Map as MapIcon,
  Radio,
  ShieldAlert,
  Sparkles,
  Train,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { STADIUM_META } from "@/lib/stadium-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StadiumAI 26 — One Stadium. Thousands of Decisions." },
      {
        name: "description",
        content:
          "A GenAI-powered stadium intelligence platform helping fans and operations teams navigate crowds, accessibility, safety, transportation, and real-time decisions.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Bot, title: "AI Stadium Copilot", body: "Ask anything: navigation, queues, accessibility, safety, transport — in your language." },
  { icon: MapIcon, title: "Smart Navigation", body: "Interactive venue map with congestion-aware routes and accessible pathfinding." },
  { icon: BarChart3, title: "Crowd Intelligence", body: "Live-looking density, gate queue times, and AI-generated redirect recommendations." },
  { icon: Accessibility, title: "Accessibility First", body: "Wheelchair routing, high-contrast, large text, reduced motion, screen-reader friendly." },
  { icon: Train, title: "Transport Guidance", body: "Metro, bus, shuttle and rideshare — ranked by crowd and accessibility." },
  { icon: ShieldAlert, title: "Emergency Assist", body: "Step-by-step guidance for medical, lost persons, evacuation and security concerns." },
  { icon: Leaf, title: "Sustainability", body: "Transit adoption, recycling, energy, water refills, carbon-saving estimates." },
  { icon: Radio, title: "Organizer Ops", body: "Command center with an on-demand AI operations brief." },
];

function Landing() {
  return (
    <AppShell>
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[var(--neon-cyan)]" aria-hidden />
              Hackathon Prototype • Simulated Operational Data
            </span>
            <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-[1.05]">
              One Stadium.{" "}
              <span className="text-gradient">Thousands of Decisions.</span>{" "}
              One Intelligent Copilot.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-2xl">
              A GenAI-powered stadium intelligence platform helping fans and operations
              teams navigate crowds, accessibility, safety, transportation, and real-time
              decisions across FIFA World Cup 2026 scenarios.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/assistant"
                className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-5 py-3 font-medium neon-ring"
              >
                <Bot className="h-4 w-4" aria-hidden /> Start AI Assistant
              </Link>
              <Link
                to="/organizer"
                className="inline-flex items-center gap-2 rounded-lg border border-border glass px-5 py-3 font-medium"
              >
                <BarChart3 className="h-4 w-4" aria-hidden /> Explore Live Operations
              </Link>
            </div>

            <dl className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ["Venue", STADIUM_META.name.split(" (")[0]],
                ["Capacity", STADIUM_META.totalCapacity.toLocaleString()],
                ["Attendance", STADIUM_META.currentAttendance.toLocaleString()],
                ["Languages", "5"],
              ].map(([label, value]) => (
                <div key={label} className="glass rounded-xl p-4">
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <h2 className="text-2xl md:text-3xl font-semibold">Built for the whole matchday</h2>
        <p className="mt-2 text-muted-foreground max-w-2xl">
          Fans, volunteers, and venue staff — every role gets a purpose-built surface,
          powered by the same intelligent backbone.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <article key={f.title} className="glass rounded-xl p-5 hover:translate-y-[-2px] transition-transform">
              <f.icon className="h-6 w-6 text-[var(--neon-cyan)]" aria-hidden />
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="glass rounded-2xl p-6 md:p-10 grid gap-8 lg:grid-cols-3">
          <div>
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li><span className="text-foreground font-medium">1.</span> Structured stadium context (gates, sections, facilities, crowd, incidents) is compiled server-side.</li>
              <li><span className="text-foreground font-medium">2.</span> Requests are validated, rate-limited, and forwarded to Gemini with strict system rules.</li>
              <li><span className="text-foreground font-medium">3.</span> If AI is unavailable, deterministic Demo Mode responds using the same context.</li>
            </ol>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">AI capabilities</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc list-inside">
              <li>Multilingual (EN · BN · HI · ES · FR)</li>
              <li>Congestion-aware navigation</li>
              <li>Accessible route filtering</li>
              <li>Emergency-safe guidance</li>
              <li>On-demand operations brief</li>
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Organizer preview</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              A dedicated command center consolidates congestion, incidents, transportation and sustainability. One click generates an AI operations brief.
            </p>
            <Link
              to="/organizer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--neon-cyan)] hover:underline"
            >
              <Cpu className="h-4 w-4" aria-hidden /> Open command center
            </Link>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
