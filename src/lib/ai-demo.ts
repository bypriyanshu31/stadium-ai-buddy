// Deterministic demo-mode responses when the AI gateway isn't reachable.
// Runs on the server too — pure logic.

import { nearestFacilities, recommendAlternativeGate, recommendRoute } from "./routing";
import { GATES, INCIDENTS } from "./stadium-data";

interface DemoReply {
  reply: string;
  matched: string;
}

const RULES: Array<{ test: RegExp; build: (m: RegExpMatchArray) => string }> = [
  {
    test: /gate\s*(\d)[^\d]*section\s*([a-d]\d{1,2})/i,
    build: (m) => {
      const route = recommendRoute(`G${m[1]}`, m[2].toUpperCase(), false);
      if (!route) return "That gate/section pair isn't in the current stadium data.";
      return [
        `From ${route.from} to ${route.to}:`,
        `• Distance ≈ ${route.distanceMeters} m`,
        `• Walk ≈ ${route.walkMinutes} min`,
        route.congestionWarning ? `⚠︎ ${route.congestionWarning}` : `• Congestion along the route: normal`,
      ].join("\n");
    },
  },
  {
    test: /(lowest|shortest|least).*(wait|queue|congest).*(entrance|gate)/i,
    build: () => {
      const best = [...GATES].sort((a, b) => a.queueMinutes - b.queueMinutes)[0];
      return `The shortest wait is at ${best.name} (~${best.queueMinutes} min, congestion: ${best.congestion}).`;
    },
  },
  {
    test: /accessible\s+restroom/i,
    build: () => {
      const list = nearestFacilities("G1", "accessible_restroom", { accessible: true, limit: 2 });
      return `Nearest accessible restrooms:\n${list.map((f) => `• ${f.name}`).join("\n")}`;
    },
  },
  {
    test: /medical.*(section\s*([a-d]\d{1,2})|near\s*me)/i,
    build: (m) => {
      const sectionId = m[2]?.toUpperCase() ?? "C4";
      const list = nearestFacilities(sectionId, "medical", { limit: 1 });
      const near = list[0];
      return near
        ? `Nearest medical post to ${sectionId}: ${near.name}. If it is an emergency, please alert nearest stadium staff or call local emergency services immediately.`
        : "Please alert nearest stadium staff or call local emergency services immediately.";
    },
  },
  {
    test: /safe.*exit|evacuat|emergency\s+exit/i,
    build: () => `Follow lit EXIT signs. Nearest emergency exits: North (X1), East (X2), South (X3), West (X4). Do not run. Assist those with reduced mobility toward the elevators (East/West).`,
  },
  {
    test: /(least|less)\s+crowded.*(route|gate)/i,
    build: () => {
      const alt = recommendAlternativeGate("G3");
      return alt
        ? `Least congested nearby alternative: ${alt.name} (~${alt.queueMinutes} min wait).`
        : `Try Gate 5 — currently the lowest congestion in the venue.`;
    },
  },
  {
    test: /food.*(short|shortest|queue|least)/i,
    build: () =>
      `Shortest food-court queue: Food Court North (~4 min). East is heavy right now (~14 min).`,
  },
  {
    test: /metro|train|subway/i,
    build: () =>
      `Nearest metro: Blue Line — Stadium Station (~4 min walk, elevator access at platform 2). If congestion is high, consider the Red Line via North Plaza (~9 min).`,
  },
  {
    test: /(bengali|bangla|বাংলা)/i,
    build: () => `আপনার প্রশ্ন লিখুন — আমি বাংলায় সাহায্য করব। (Demo mode)`,
  },
  {
    test: /(hindi|हिन्दी)/i,
    build: () => `कृपया अपना प्रश्न लिखें — मैं हिंदी में मदद करूँगा। (Demo mode)`,
  },
];

export function demoReply(prompt: string): DemoReply {
  for (const r of RULES) {
    const m = prompt.match(r.test);
    if (m) return { reply: r.build(m), matched: r.test.source };
  }
  // Generic fallback
  const openIncident = INCIDENTS.find((i) => i.status !== "resolved");
  return {
    reply: `Demo mode is active (no live AI). I can help with navigation between gates and sections, queue times, accessible facilities, nearest medical points, safe exits, food-court waits, and transportation. Try: "How do I get from Gate 4 to Section B12?"${openIncident ? `\n\nCurrent alert: ${openIncident.summary}` : ""}`,
    matched: "fallback",
  };
}

export function demoOperationsBrief(): string {
  const critical = GATES.filter((g) => g.congestion === "critical" || g.congestion === "high");
  const alt = recommendAlternativeGate(critical[0]?.id ?? "G3");
  const openIncidents = INCIDENTS.filter((i) => i.status !== "resolved").length;
  return [
    `**Operations brief — simulated snapshot**`,
    ``,
    `• ${critical.length} gate(s) under strain: ${critical.map((g) => `${g.name} (${g.queueMinutes}min)`).join(", ") || "none"}.`,
    alt ? `• Redirect recommendation: route incoming visitors to ${alt.name} (~${alt.queueMinutes}min wait) to relieve pressure.` : "",
    `• ${openIncidents} open incident(s) requiring monitoring.`,
    `• Accessibility: elevators East/West operating; accessible restrooms N/S available.`,
    `• Sustainability: public-transport adoption is strong — continue directing walk-in flow to metro Blue Line.`,
  ]
    .filter(Boolean)
    .join("\n");
}
