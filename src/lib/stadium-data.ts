// Simulated stadium data for FIFA World Cup 2026 prototype scenarios.
// All values are illustrative demo data — clearly labeled as such in the UI.

export type CongestionLevel = "low" | "medium" | "high" | "critical";

export interface Gate {
  id: string;
  name: string;
  x: number; // % on the SVG map
  y: number;
  queueMinutes: number;
  congestion: CongestionLevel;
  accessible: boolean;
  capacityPerMin: number;
}

export interface Section {
  id: string;
  label: string;
  x: number;
  y: number;
  tier: "lower" | "middle" | "upper";
  accessible: boolean;
}

export type FacilityType =
  | "medical"
  | "restroom"
  | "accessible_restroom"
  | "food"
  | "elevator"
  | "exit"
  | "water_refill";

export interface Facility {
  id: string;
  type: FacilityType;
  name: string;
  x: number;
  y: number;
  nearSection?: string;
  queueMinutes?: number;
  accessible?: boolean;
}

export interface TransportOption {
  id: string;
  mode: "metro" | "bus" | "shuttle" | "taxi" | "walk";
  name: string;
  etaMinutes: number;
  crowd: CongestionLevel;
  accessible: boolean;
  note?: string;
}

export interface Incident {
  id: string;
  time: string;
  type: "medical" | "lost_person" | "security" | "accessibility" | "infrastructure";
  location: string;
  severity: "info" | "warning" | "critical";
  status: "open" | "resolved" | "in_progress";
  summary: string;
}

export interface CrowdSnapshot {
  zone: string;
  density: number; // 0..100
  trend: number[]; // recent history
}

export interface SustainabilityMetrics {
  publicTransportAdoption: number; // %
  recyclingRate: number; // %
  energyUsageMwh: number;
  waterRefills: number;
  carbonSavedKg: number;
}

export const GATES: Gate[] = [
  { id: "G1", name: "Gate 1 — North", x: 50, y: 8, queueMinutes: 6, congestion: "low", accessible: true, capacityPerMin: 40 },
  { id: "G2", name: "Gate 2 — NE", x: 82, y: 20, queueMinutes: 12, congestion: "medium", accessible: false, capacityPerMin: 35 },
  { id: "G3", name: "Gate 3 — East", x: 92, y: 50, queueMinutes: 19, congestion: "critical", accessible: true, capacityPerMin: 30 },
  { id: "G4", name: "Gate 4 — SE", x: 82, y: 80, queueMinutes: 9, congestion: "medium", accessible: false, capacityPerMin: 35 },
  { id: "G5", name: "Gate 5 — South", x: 50, y: 92, queueMinutes: 3, congestion: "low", accessible: true, capacityPerMin: 45 },
  { id: "G6", name: "Gate 6 — SW", x: 18, y: 80, queueMinutes: 7, congestion: "low", accessible: true, capacityPerMin: 40 },
  { id: "G7", name: "Gate 7 — West", x: 8, y: 50, queueMinutes: 14, congestion: "high", accessible: true, capacityPerMin: 30 },
  { id: "G8", name: "Gate 8 — NW", x: 18, y: 20, queueMinutes: 5, congestion: "low", accessible: false, capacityPerMin: 35 },
];

export const SECTIONS: Section[] = [
  { id: "A1", label: "A1", x: 40, y: 30, tier: "lower", accessible: true },
  { id: "A2", label: "A2", x: 60, y: 30, tier: "lower", accessible: true },
  { id: "B12", label: "B12", x: 68, y: 45, tier: "middle", accessible: true },
  { id: "B7", label: "B7", x: 32, y: 45, tier: "middle", accessible: false },
  { id: "C4", label: "C4", x: 35, y: 62, tier: "upper", accessible: false },
  { id: "C9", label: "C9", x: 65, y: 62, tier: "upper", accessible: true },
  { id: "D1", label: "D1", x: 50, y: 72, tier: "upper", accessible: true },
];

export const FACILITIES: Facility[] = [
  { id: "M1", type: "medical", name: "Medical Post 1", x: 30, y: 40, nearSection: "B7" },
  { id: "M2", type: "medical", name: "Medical Post 2", x: 70, y: 60, nearSection: "C9" },
  { id: "R1", type: "restroom", name: "Restroom A", x: 45, y: 35, queueMinutes: 2 },
  { id: "R2", type: "restroom", name: "Restroom B", x: 62, y: 55, queueMinutes: 8 },
  { id: "AR1", type: "accessible_restroom", name: "Accessible Restroom N", x: 55, y: 25, accessible: true },
  { id: "AR2", type: "accessible_restroom", name: "Accessible Restroom S", x: 48, y: 75, accessible: true },
  { id: "F1", type: "food", name: "Food Court North", x: 42, y: 22, queueMinutes: 4 },
  { id: "F2", type: "food", name: "Food Court East", x: 78, y: 55, queueMinutes: 14 },
  { id: "F3", type: "food", name: "Food Court South", x: 55, y: 82, queueMinutes: 6 },
  { id: "E1", type: "elevator", name: "Elevator West", x: 25, y: 50, accessible: true },
  { id: "E2", type: "elevator", name: "Elevator East", x: 75, y: 50, accessible: true },
  { id: "X1", type: "exit", name: "Emergency Exit N", x: 50, y: 5 },
  { id: "X2", type: "exit", name: "Emergency Exit E", x: 95, y: 50 },
  { id: "X3", type: "exit", name: "Emergency Exit S", x: 50, y: 95 },
  { id: "X4", type: "exit", name: "Emergency Exit W", x: 5, y: 50 },
  { id: "W1", type: "water_refill", name: "Water Refill N", x: 48, y: 28 },
  { id: "W2", type: "water_refill", name: "Water Refill S", x: 52, y: 78 },
];

export const TRANSPORT: TransportOption[] = [
  { id: "T1", mode: "metro", name: "Metro Line Blue — Stadium Station", etaMinutes: 4, crowd: "high", accessible: true, note: "Elevator access at platform 2" },
  { id: "T2", mode: "metro", name: "Metro Line Red — North Plaza", etaMinutes: 9, crowd: "medium", accessible: true },
  { id: "T3", mode: "bus", name: "Bus Route 42 — Downtown", etaMinutes: 7, crowd: "low", accessible: true },
  { id: "T4", mode: "shuttle", name: "Team Shuttle — East Lot", etaMinutes: 3, crowd: "low", accessible: true },
  { id: "T5", mode: "taxi", name: "Rideshare Zone — Gate 5", etaMinutes: 5, crowd: "medium", accessible: false },
  { id: "T6", mode: "walk", name: "Riverside Walk — 12 min", etaMinutes: 12, crowd: "low", accessible: false },
];

export const INCIDENTS: Incident[] = [
  { id: "I1", time: "19:42", type: "medical", location: "Section C4", severity: "warning", status: "in_progress", summary: "Fan requiring first aid, medical team dispatched." },
  { id: "I2", time: "19:31", type: "lost_person", location: "Gate 2 concourse", severity: "info", status: "open", summary: "Lost child, 8 y/o, blue jersey. Announcements underway." },
  { id: "I3", time: "19:15", type: "security", location: "Gate 3", severity: "warning", status: "in_progress", summary: "Bag inspection backlog contributing to queue growth." },
  { id: "I4", time: "18:58", type: "accessibility", location: "Elevator East", severity: "info", status: "resolved", summary: "Wheelchair user assistance completed." },
];

export const CROWD: CrowdSnapshot[] = [
  { zone: "North Concourse", density: 42, trend: [30, 34, 38, 40, 41, 42] },
  { zone: "East Concourse", density: 88, trend: [55, 62, 71, 78, 84, 88] },
  { zone: "South Concourse", density: 35, trend: [22, 25, 28, 31, 34, 35] },
  { zone: "West Concourse", density: 66, trend: [40, 48, 55, 60, 63, 66] },
  { zone: "Food Courts", density: 71, trend: [45, 50, 58, 64, 68, 71] },
];

export const SUSTAINABILITY: SustainabilityMetrics = {
  publicTransportAdoption: 78,
  recyclingRate: 64,
  energyUsageMwh: 12.4,
  waterRefills: 4820,
  carbonSavedKg: 6120,
};

export const STADIUM_META = {
  name: "Aurora Arena (Simulated Venue)",
  city: "Host City · FIFA World Cup 2026 scenario",
  totalCapacity: 82000,
  currentAttendance: 71340,
};

export function congestionColor(level: CongestionLevel): string {
  switch (level) {
    case "low":
      return "text-emerald-400 border-emerald-400/40 bg-emerald-400/10";
    case "medium":
      return "text-amber-300 border-amber-300/40 bg-amber-300/10";
    case "high":
      return "text-orange-400 border-orange-400/40 bg-orange-400/10";
    case "critical":
      return "text-rose-400 border-rose-400/40 bg-rose-400/10";
  }
}

export function levelFromDensity(d: number): CongestionLevel {
  if (d >= 85) return "critical";
  if (d >= 65) return "high";
  if (d >= 40) return "medium";
  return "low";
}
