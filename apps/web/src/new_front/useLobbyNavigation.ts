import { useEffect, useRef } from "react";
import { useLocation, useMatch, useNavigate, useParams } from "react-router-dom";
import type { ChooseMode } from "./features/choose/choose.types";

export function useLobbyEntry() {
  const { code } = useParams();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const atLobby = useMatch("/lobby") !== null;
  const choice = code ? "join" : state?.chooseMode;
  const mode: ChooseMode = choice === "host" || choice === "join" ? choice : "menu";

  function chooseMode(next: ChooseMode) {
    void navigate("/lobby", { replace: true, state: { chooseMode: next } });
  }

  return { code, mode, chooseMode, atWelcome: pathname === "/", atLobbyMenu: atLobby && mode === "menu" };
}

// A fresh invitation may have no seat yet. Leave its URL alone until this player
// is admitted. Clear a room URL only if the player actually occupied that room.
export function useSeatAddress(code: string | undefined, seatCode: string | null) {
  const previousSeat = useRef<string | null>(null);
  const navigate = useNavigate();
  useEffect(() => {
    const previous = previousSeat.current;
    previousSeat.current = seatCode;
    if (seatCode && !code) void navigate(`/lobby/${seatCode}`, { replace: true });
    else if (!seatCode && code && previous === code) void navigate("/lobby", { replace: true });
  }, [code, seatCode, navigate]);
}
