import type { SkyjoPublicSeat } from "@ft/contracts";

// The lowest total wins. Several players can share it.
export function findWinners(seats: readonly SkyjoPublicSeat[]): SkyjoPublicSeat[] {
  const lowest = Math.min(...seats.map(seat => seat.totalScore));
  return seats.filter(seat => seat.totalScore === lowest);
}
