import type { SkyjoSnapshot } from "../skyjo.js";

const alexId = "00000000-0000-4000-8000-000000000001";
const samId = "00000000-0000-4000-8000-000000000002";

export const skyjoSnapshotSample = {
  matchId: "sample-match",
  roomId: "d3db54b8-c522-4aeb-ae55-05c1179ca047",
  revision: 18,
  public: {
    roundNumber: 1,
    phase: { kind: "turn", playerId: alexId, step: "resolve-draw" },
    seats: [
      {
        playerId: alexId,
        username: "Alex", avatarId: "panda",
        totalScore: 0,
        currentTotal: 0,
        board: [
          { kind: "removed" }, { kind: "revealed", value: -1 }, { kind: "hidden" }, { kind: "hidden" },
          { kind: "removed" }, { kind: "revealed", value: 5 }, { kind: "hidden" }, { kind: "hidden" },
          { kind: "removed" }, { kind: "hidden" }, { kind: "revealed", value: 8 }, { kind: "hidden" },
        ],
      },
      {
        playerId: samId,
        username: "Sam", avatarId: "fox",
        totalScore: 0,
        currentTotal: 0,
        board: [
          { kind: "hidden" }, { kind: "revealed", value: 5 }, { kind: "hidden" }, { kind: "hidden" },
          { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "revealed", value: 6 },
          { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" }, { kind: "hidden" },
        ],
      },
    ],
    drawPileCount: 119,
    discardTop: 7,
    finisherId: null,
    history: [],
  },
  you: { playerId: alexId, deckTop: null, drawnCard: { source: "deck", value: 2 } },
} as const satisfies SkyjoSnapshot;
