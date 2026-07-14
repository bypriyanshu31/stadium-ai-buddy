// Simple deterministic stadium routing + recommendations.
// Testable pure functions — no framework dependencies.

import {
  FACILITIES,
  GATES,
  SECTIONS,
  type CongestionLevel,
  type Facility,
  type FacilityType,
  type Gate,
} from "./stadium-data";

export interface Point {
  x: number;
  y: number;
}

export interface RouteResult {
  from: string;
  to: string;
  distanceMeters: number;
  walkMinutes: number;
  congestionWarning?: string;
  accessible: boolean;
  waypoints: Array<{ label: string; x: number; y: number }>;
}

// 1 unit on the % map ≈ 2.2m in this simulated venue.
const UNIT_TO_M = 2.2;
const WALK_M_PER_MIN = 70;
const ACCESSIBLE_WALK_M_PER_MIN = 50;

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y) * UNIT_TO_M;
}

export function findNode(id: string): (Point & { label: string; accessible?: boolean }) | null {
  const g = GATES.find((x) => x.id === id);
  if (g) return { x: g.x, y: g.y, label: g.name, accessible: g.accessible };
  const s = SECTIONS.find((x) => x.id === id);
  if (s) return { x: s.x, y: s.y, label: `Section ${s.label}`, accessible: s.accessible };
  const f = FACILITIES.find((x) => x.id === id);
  if (f) return { x: f.x, y: f.y, label: f.name, accessible: f.accessible };
  return null;
}

export function recommendRoute(fromId: string, toId: string, accessible: boolean): RouteResult | null {
  const from = findNode(fromId);
  const to = findNode(toId);
  if (!from || !to) return null;

  const waypoints: RouteResult["waypoints"] = [{ label: from.label, x: from.x, y: from.y }];

  // Insert an elevator waypoint for accessible routes when a tier change is likely.
  if (accessible) {
    const elevators = FACILITIES.filter((f) => f.type === "elevator");
    const bestElevator = elevators
      .map((e) => ({ e, cost: distance(from, e) + distance(e, to) }))
      .sort((a, b) => a.cost - b.cost)[0];
    if (bestElevator) {
      waypoints.push({ label: bestElevator.e.name, x: bestElevator.e.x, y: bestElevator.e.y });
    }
  }

  waypoints.push({ label: to.label, x: to.x, y: to.y });

  let dMeters = 0;
  for (let i = 1; i < waypoints.length; i++) {
    dMeters += distance(waypoints[i - 1], waypoints[i]);
  }
  const speed = accessible ? ACCESSIBLE_WALK_M_PER_MIN : WALK_M_PER_MIN;
  const walkMinutes = Math.max(1, Math.round(dMeters / speed));

  // Congestion warning if route passes near a critical zone.
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const nearCriticalGate = GATES.find(
    (g) => g.congestion === "critical" && Math.hypot(g.x - midX, g.y - midY) < 20,
  );

  return {
    from: from.label,
    to: to.label,
    distanceMeters: Math.round(dMeters),
    walkMinutes,
    accessible,
    congestionWarning: nearCriticalGate
      ? `Heavy congestion near ${nearCriticalGate.name}. Consider an alternative approach.`
      : undefined,
    waypoints,
  };
}

// Alternative gate recommendation given a target gate under high congestion.
export function recommendAlternativeGate(targetId: string, requireAccessible = false): Gate | null {
  const target = GATES.find((g) => g.id === targetId);
  if (!target) return null;
  const candidates = GATES.filter(
    (g) => g.id !== targetId && (!requireAccessible || g.accessible),
  );
  // Score = queue time + adjacency penalty (prefer nearby but not too close).
  const scored = candidates.map((g) => {
    const dist = Math.hypot(g.x - target.x, g.y - target.y);
    const proximityBonus = dist > 20 && dist < 60 ? -3 : 0;
    return { g, score: g.queueMinutes + proximityBonus };
  });
  scored.sort((a, b) => a.score - b.score);
  return scored[0]?.g ?? null;
}

// Return facilities of a given type sorted by proximity + queue.
export function nearestFacilities(
  fromId: string,
  type: FacilityType,
  opts: { accessible?: boolean; limit?: number } = {},
): Facility[] {
  const from = findNode(fromId);
  if (!from) return [];
  const pool = FACILITIES.filter((f) => f.type === type && (!opts.accessible || f.accessible));
  return pool
    .map((f) => ({ f, cost: distance(from, f) + (f.queueMinutes ?? 0) * 5 }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, opts.limit ?? 3)
    .map((x) => x.f);
}

export function filterAccessibleGates(list: Gate[] = GATES): Gate[] {
  return list.filter((g) => g.accessible);
}

export function congestionRank(level: CongestionLevel): number {
  return { low: 0, medium: 1, high: 2, critical: 3 }[level];
}
