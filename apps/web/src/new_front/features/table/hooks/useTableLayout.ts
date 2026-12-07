import type { SkyjoPublicSeat, SkyjoSnapshot } from "@ft/contracts";
import { useStage } from "../../../shared/hooks/useStage";
import { orderSeats } from "../lib/seatOrder";
import { computeTableLayout } from "../lib/tableLayout";
import type { TableLayout } from "../table.types";

type TableSeats = {
  seats: readonly SkyjoPublicSeat[];
  layout: TableLayout;
};

// Seats in display order (viewer first) with their place on the current stage.
export function useTableLayout(match: SkyjoSnapshot | null): TableSeats {
  const stage = useStage();
  const seats = match ? orderSeats(match.public.seats, match.you?.playerId ?? null) : [];
  const layout = computeTableLayout(seats.map(seat => seat.playerId), stage);

  return { seats, layout };
}
