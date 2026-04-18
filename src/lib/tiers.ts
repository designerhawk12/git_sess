export type TierId = "economy" | "premium" | "luxury";

export interface Tier {
  id: TierId;
  name: string;
  description: string;
  ratePerKm: number; // INR
  speedKmh: number;
  colorVar: string; // tailwind class fragment
}

export const TIERS: Tier[] = [
  {
    id: "economy",
    name: "Economy",
    description: "Shared cabin, smart routing",
    ratePerKm: 10,
    speedKmh: 120,
    colorVar: "tier-economy",
  },
  {
    id: "premium",
    name: "Premium",
    description: "Private cabin, faster routes",
    ratePerKm: 20,
    speedKmh: 160,
    colorVar: "tier-premium",
  },
  {
    id: "luxury",
    name: "Luxury",
    description: "Top-tier cabin, priority airspace",
    ratePerKm: 35,
    speedKmh: 200,
    colorVar: "tier-luxury",
  },
];

export function getTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id)!;
}

export function calcFare(distanceKm: number, tier: Tier): number {
  return Math.round(distanceKm * tier.ratePerKm);
}

export function estimatedMinutes(distanceKm: number, tier: Tier): number {
  return Math.max(2, Math.round((distanceKm / tier.speedKmh) * 60));
}
