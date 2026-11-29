// DEMONSTRATION DATA. Invented households for mentors to try the flow. Not real customers, bookings or professionals.
// Each mirrors a pattern from the research (see docs/TRACEABILITY.md): a first core-category job that went fine,
// 1–2 bookings in total, and a next need that is usually a different kind of job.
import type { CategoryId } from "./kb";

export type Booking = { category: CategoryId; service: string; daysAgo: number; outcome: "completed" };
export type Household = { id: string; label: string; home: string; people: string; totalBookings: number; anchor: Booking; examples: string[] };

export const HOUSEHOLDS: Household[] = [
  {
    id: "pune-family",
    label: "2BHK in Pune",
    home: "Owned flat",
    people: "Couple with a toddler",
    totalBookings: 1,
    anchor: { category: "cleaning", service: "Bathroom deep cleaning", daysAgo: 12, outcome: "completed" },
    examples: ["Cockroaches near the kitchen sink at night", "Kitchen tap keeps dripping even when closed", "Bathroom tiles still have some old stains"],
  },
  {
    id: "hyd-couple",
    label: "Rented flat in Hyderabad",
    home: "Rented flat",
    people: "Working couple",
    totalBookings: 2,
    anchor: { category: "plumbing", service: "Tap and mixer repair", daysAgo: 20, outcome: "completed" },
    examples: ["Bedroom fan makes a humming noise and is slow", "The tap that was repaired has started dripping again", "Should we get the AC serviced? It works fine"],
  },
  {
    id: "blr-parents",
    label: "Independent house in Bengaluru",
    home: "Owned house",
    people: "Elderly parents",
    totalBookings: 1,
    anchor: { category: "ac_service", service: "Split AC service", daysAgo: 9, outcome: "completed" },
    examples: ["Water drips from the indoor AC unit since yesterday", "RO water tastes a bit salty this week", "Switch in the hall sparked when I turned it on"],
  },
];

export const householdById = (id: string | null | undefined) => HOUSEHOLDS.find((h) => h.id === id) ?? null;
export const isoDaysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
