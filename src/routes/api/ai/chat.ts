import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { callGemini, isAiConfigured } from "@/lib/ai.server";
import { demoReply } from "@/lib/ai-demo";

const Schema = z.object({
  language: z.enum(["en", "bn", "hi", "es", "fr"]).default("en"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(30),
});

// Very lightweight in-memory rate limit (per-instance, best-effort).
const HITS = new Map<string, { count: number; ts: number }>();
const LIMIT = 30;
const WINDOW_MS = 60_000;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const rec = HITS.get(ip);
  if (!rec || now - rec.ts > WINDOW_MS) {
    HITS.set(ip, { count: 1, ts: now });
    return false;
  }
  rec.count += 1;
  return rec.count > LIMIT;
}

export const Route = createFileRoute("/api/ai/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const ip =
            request.headers.get("cf-connecting-ip") ??
            request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
            "anon";
          if (rateLimited(ip)) {
            return Response.json({ error: "Too many requests" }, { status: 429 });
          }

          const raw = await request.json().catch(() => null);
          const parsed = Schema.safeParse(raw);
          if (!parsed.success) {
            return Response.json({ error: "Invalid request", details: parsed.error.flatten() }, { status: 400 });
          }
          const { messages, language } = parsed.data;
          const lastUser = [...messages].reverse().find((m) => m.role === "user");
          if (!lastUser) {
            return Response.json({ error: "Missing user message" }, { status: 400 });
          }

          if (!isAiConfigured()) {
            const demo = demoReply(lastUser.content);
            return Response.json({ reply: demo.reply, mode: "demo" });
          }

          try {
            const reply = await callGemini(messages, language);
            return Response.json({ reply, mode: "live" });
          } catch (err) {
            console.error("AI call failed:", err);
            const demo = demoReply(lastUser.content);
            return Response.json({ reply: demo.reply, mode: "demo", fallback: true });
          }
        } catch (err) {
          console.error("chat handler error", err);
          return Response.json({ error: "Server error" }, { status: 500 });
        }
      },
    },
  },
});
