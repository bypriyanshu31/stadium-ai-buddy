import { describe, expect, it } from "vitest";
import { z } from "zod";

// Mirrors the schema in src/routes/api/ai/chat.ts to validate input rules.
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

describe("chat input validation", () => {
  it("accepts a valid payload", () => {
    const r = Schema.safeParse({
      language: "en",
      messages: [{ role: "user", content: "hi" }],
    });
    expect(r.success).toBe(true);
  });

  it("rejects empty message content", () => {
    const r = Schema.safeParse({
      messages: [{ role: "user", content: "" }],
    });
    expect(r.success).toBe(false);
  });

  it("rejects too-long content", () => {
    const r = Schema.safeParse({
      messages: [{ role: "user", content: "x".repeat(2001) }],
    });
    expect(r.success).toBe(false);
  });

  it("rejects unknown language", () => {
    const r = Schema.safeParse({
      language: "de",
      messages: [{ role: "user", content: "hi" }],
    });
    expect(r.success).toBe(false);
  });

  it("rejects empty message list", () => {
    const r = Schema.safeParse({ messages: [] });
    expect(r.success).toBe(false);
  });
});
