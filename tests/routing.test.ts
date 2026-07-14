import { describe, expect, it } from "vitest";
import {
  congestionRank,
  filterAccessibleGates,
  nearestFacilities,
  recommendAlternativeGate,
  recommendRoute,
} from "../src/lib/routing";
import { GATES } from "../src/lib/stadium-data";

describe("recommendRoute", () => {
  it("returns a route between a gate and a section", () => {
    const r = recommendRoute("G4", "B12", false);
    expect(r).not.toBeNull();
    expect(r!.walkMinutes).toBeGreaterThan(0);
    expect(r!.distanceMeters).toBeGreaterThan(0);
    expect(r!.waypoints[0].label).toContain("Gate 4");
  });

  it("inserts an elevator waypoint in accessible mode", () => {
    const normal = recommendRoute("G4", "B12", false)!;
    const accessible = recommendRoute("G4", "B12", true)!;
    expect(accessible.waypoints.length).toBeGreaterThan(normal.waypoints.length);
    expect(accessible.waypoints.some((w) => w.label.toLowerCase().includes("elevator"))).toBe(true);
  });

  it("returns null for unknown ids", () => {
    expect(recommendRoute("XX", "YY", false)).toBeNull();
  });

  it("flags congestion warning near critical gates", () => {
    const r = recommendRoute("G3", "B12", false)!;
    expect(r.congestionWarning).toBeTruthy();
  });
});

describe("recommendAlternativeGate", () => {
  it("suggests a different gate with lower/similar wait", () => {
    const alt = recommendAlternativeGate("G3");
    expect(alt).not.toBeNull();
    expect(alt!.id).not.toBe("G3");
  });

  it("returns null for unknown gate", () => {
    expect(recommendAlternativeGate("ZZ")).toBeNull();
  });

  it("respects accessibility filter", () => {
    const alt = recommendAlternativeGate("G3", true);
    expect(alt!.accessible).toBe(true);
  });
});

describe("nearestFacilities", () => {
  it("returns closest facilities of a type", () => {
    const list = nearestFacilities("G1", "medical", { limit: 2 });
    expect(list.length).toBeLessThanOrEqual(2);
    expect(list.every((f) => f.type === "medical")).toBe(true);
  });

  it("filters accessible restrooms", () => {
    const list = nearestFacilities("G1", "accessible_restroom", { accessible: true });
    expect(list.every((f) => f.accessible)).toBe(true);
  });
});

describe("filterAccessibleGates", () => {
  it("returns only accessible gates", () => {
    const list = filterAccessibleGates();
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((g) => g.accessible)).toBe(true);
    expect(list.length).toBeLessThan(GATES.length);
  });
});

describe("congestionRank", () => {
  it("orders congestion levels", () => {
    expect(congestionRank("low")).toBeLessThan(congestionRank("medium"));
    expect(congestionRank("medium")).toBeLessThan(congestionRank("high"));
    expect(congestionRank("high")).toBeLessThan(congestionRank("critical"));
  });
});
