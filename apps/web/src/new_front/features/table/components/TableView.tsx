import type { ReactNode } from "react";
import type { SkyjoSnapshot } from "@ft/contracts";
import { Pin } from "../../../shared/components/Pin";
import { cssVars } from "../../../shared/lib/cssVars";
import { useTableLayout } from "../hooks/useTableLayout";
import { useTurn } from "../hooks/useTurn";
import { usePreviousMatch } from "../hooks/usePreviousMatch";
import { boardVars } from "../lib/boardVars";
import { heldOrigin } from "../lib/heldOrigin";
import { boardArrival, findPlacedSlot } from "../lib/placedSlot";
import { ScoreHud } from "./ScoreHud";
import { SeatTable } from "./SeatTable";
import "../table.css";

type TableViewProps = {
  match: SkyjoSnapshot;
  children: ReactNode;
};

// Every table and board of the match. `children` is what stands in the middle.
export function TableView({ match, children }: TableViewProps) {
  const { seats, layout } = useTableLayout(match);
  const { turn, sendCommand } = useTurn(match);
  const history = usePreviousMatch(match);

  const viewerId = match.you?.playerId ?? null;
  const placed = findPlacedSlot(match, history);
  const held = heldOrigin(history, viewerId, layout.featuredScale);
  const placedSeats = layout.seats.flatMap((placement, index) => {
    const seat = seats.find(candidate => candidate.playerId === placement.playerId);
    const vars = boardVars(placement, { layout, seatIndex: index, held });
    const arrival = boardArrival(match, placed, placement.playerId);
    return seat ? [{ seat, placement, board: { vars, arrival } }] : [];
  });

  function handleSlotClick(slotIndex: number) {
    if (turn.slotAction === "swap") sendCommand({ type: "swap", slotIndex });
    if (turn.slotAction === "reveal") sendCommand({ type: "reveal", slotIndex });
  }

  return (
    <>
      {placedSeats.map(({ seat, placement, board }) => (
        <SeatTable
          key={seat.playerId}
          seat={seat}
          placement={placement}
          board={board}
          turn={seat.playerId === viewerId ? turn : null}
          onSlotClick={handleSlotClick}
        />
      ))}
      <Pin x={0} y={layout.centerY} layer="center">
        <div
          className="nf-table-center nf-fade-in"
          style={cssVars({ scale: layout.featuredScale })}
        >
          {children}
        </div>
      </Pin>
      <ScoreHud match={match} turn={turn} />
    </>
  );
}
