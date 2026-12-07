import type { SkyjoSnapshot } from "@ft/contracts";
import type { Message } from "../table.types";

// The short label shown next to the logo while a match is on.
export function phaseMessage(match: SkyjoSnapshot): Message {
  const { phase, roundNumber: round, seats } = match.public;
  switch (phase.kind) {
    case "setup":
      return { key: "phaseSetup", values: { round } };
    case "turn": {
      if (phase.playerId === match.you?.playerId) return { key: "phaseMyTurn", values: { round } };
      const name = seats.find(seat => seat.playerId === phase.playerId)?.username ?? "";
      return { key: "phaseOtherTurn", values: { round, name } };
    }
    case "round-end":
      return { key: "phaseRoundEnd", values: { round } };
    case "match-end":
      return { key: "phaseMatchEnd" };
  }
}
