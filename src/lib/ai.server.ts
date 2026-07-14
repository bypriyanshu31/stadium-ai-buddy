// Server-only helper for the Lovable AI Gateway (Gemini).
// Never import from client code.
import { CROWD, GATES, INCIDENTS, STADIUM_META, SUSTAINABILITY } from "./stadium-data";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-3-flash-preview";

export function isAiConfigured(): boolean {
  return Boolean(process.env.LOVABLE_API_KEY);
}

export function buildStadiumContext(): string {
  const gates = GATES.map(
    (g) =>
      `${g.name} (id ${g.id}) queue=${g.queueMinutes}min congestion=${g.congestion} accessible=${g.accessible}`,
  ).join("; ");
  const crowd = CROWD.map((c) => `${c.zone}=${c.density}%`).join("; ");
  const incidents = INCIDENTS.map((i) => `${i.time} ${i.type} @ ${i.location} [${i.severity}]`).join("; ");
  return [
    `Venue: ${STADIUM_META.name}. Attendance ${STADIUM_META.currentAttendance}/${STADIUM_META.totalCapacity}.`,
    `Gates: ${gates}.`,
    `Zone density: ${crowd}.`,
    `Facilities: medical posts near sections B7 and C9; accessible restrooms north (AR1) and south (AR2); elevators east/west; emergency exits N/E/S/W; food courts north/east/south; water refill stations north/south.`,
    `Recent incidents: ${incidents}.`,
    `Sustainability: public-transport adoption ${SUSTAINABILITY.publicTransportAdoption}%, recycling ${SUSTAINABILITY.recyclingRate}%, carbon saved ${SUSTAINABILITY.carbonSavedKg}kg.`,
  ].join("\n");
}

export function baseSystemPrompt(language: string): string {
  return `You are StadiumAI 26, a smart stadium copilot for a simulated FIFA World Cup 2026 venue.
Rules:
- Use ONLY the provided stadium context for location-specific facts (gate names, section IDs, facility locations, queue times, congestion levels).
- If the context does not contain the information, say clearly that it is not available in the current stadium data.
- Prioritize accessibility and safety. For any life-threatening emergency, instruct the user to contact on-site stadium staff or local emergency services immediately.
- Never invent emergency evacuation routes. Only reference the emergency exits listed in the context (N, E, S, W).
- Keep answers concise, actionable, and formatted with short bullet steps when useful.
- Respond in language code: ${language}. If the user writes in another language, mirror theirs.`;
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function callGemini(messages: ChatMessage[], language: string): Promise<string> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("AI not configured");

  const body = {
    model: DEFAULT_MODEL,
    messages: [
      { role: "system", content: baseSystemPrompt(language) },
      { role: "system", content: `Stadium context (simulated demo data):\n${buildStadiumContext()}` },
      ...messages,
    ],
  };

  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gateway ${res.status}: ${text.slice(0, 400)}`);
  }
  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = json.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error("Empty AI response");
  return content;
}
