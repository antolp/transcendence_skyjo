import type { SkyjoPublicSeat } from "@ft/contracts";

// Turns the seat list so the viewer comes first, keeping the playing order.
// A spectator has no seat: the server order is kept as it is.
export function orderSeats(
  seats: readonly SkyjoPublicSeat[],
  viewerId: string | null,
): SkyjoPublicSeat[] {
  const viewerIndex = seats.findIndex(seat => seat.playerId === viewerId);
  if (viewerIndex <= 0) return [...seats];
  return [...seats.slice(viewerIndex), ...seats.slice(0, viewerIndex)];
}
