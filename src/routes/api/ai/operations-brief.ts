import { createFileRoute } from "@tanstack/react-router";
import { callGemini, isAiConfigured } from "@/lib/ai.server";
import { demoOperationsBrief } from "@/lib/ai-demo";

export const Route = createFileRoute("/api/ai/operations-brief")({
  server: {
    handlers: {
      POST: async () => {
        if (!isAiConfigured()) {
          return Response.json({ brief: demoOperationsBrief(), mode: "demo" });
        }
        try {
          const brief = await callGemini(
            [
              {
                role: "user",
                content:
                  "Generate a concise operations brief (max 6 bullets) for the current stadium state. Focus on gate congestion, redirect recommendations, open incidents, accessibility status, and sustainability. Use markdown bullets.",
              },
            ],
            "en",
          );
          return Response.json({ brief, mode: "live" });
        } catch (err) {
          console.error("brief error", err);
          return Response.json({ brief: demoOperationsBrief(), mode: "demo", fallback: true });
        }
      },
    },
  },
});
