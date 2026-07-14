import { describe, expect, it } from "vitest";
import { demoOperationsBrief, demoReply } from "../src/lib/ai-demo";

describe("demoReply", () => {
  it("routes gate→section prompts to navigation", () => {
    const { reply, matched } = demoReply("From Gate 4 to Section B12?");
    expect(matched).not.toBe("fallback");
    expect(reply.toLowerCase()).toContain("walk");
  });

  it("recommends shortest queue gate", () => {
    const { reply } = demoReply("Which entrance has the shortest wait?");
    expect(reply.toLowerCase()).toMatch(/shortest wait|gate/);
  });

  it("returns accessible restroom info", () => {
    const { reply } = demoReply("Where is the nearest accessible restroom?");
    expect(reply.toLowerCase()).toContain("accessible restroom");
  });

  it("emphasizes emergency escalation for medical", () => {
    const { reply } = demoReply("I need medical help near Section C4");
    expect(reply.toLowerCase()).toContain("emergency");
  });

  it("falls back gracefully for unrelated prompts", () => {
    const { reply, matched } = demoReply("What is the weather like?");
    expect(matched).toBe("fallback");
    expect(reply.toLowerCase()).toContain("demo mode");
  });
});

describe("demoOperationsBrief", () => {
  it("produces a multi-line brief", () => {
    const b = demoOperationsBrief();
    expect(b.split("\n").length).toBeGreaterThan(3);
    expect(b.toLowerCase()).toContain("operations brief");
  });
});
