import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import {
  EVENTS, deckSize, minimumDeckSize, type ClientToServerEvents, type LobbyMembership, type LobbySnapshot, type UpdateLobbyOptions,
  type ServerToClientEvents, type SkyjoSnapshot, type SkyjoCommand, type Departure,
} from "@ft/contracts";
import { MatchView } from "../game/MatchView";
import { Avatar } from "../account/Avatar";
import { useLanguage } from "../context/LanguageContext";
import { LobbyOptions } from "./LobbyOptions";
import { addBot, fetchLobbyState, kickPlayer, leaveLobby, LobbyApiError, membershipLost, messageFor, saveLobbyOptions, startMatch } from "./api";

type LobbySocket = Socket<ServerToClientEvents, ClientToServerEvents>;
const departureText: Record<Departure, string> = { left: "left", kicked: "was removed", expired: "timed out" };

//moved out from refresh()
//Only the lobby can start or end a match. A newer frame can update that same match.
function latestMatch(match: SkyjoSnapshot | null, frame?: SkyjoSnapshot | null) {
  if (match && frame && match.matchId === frame.matchId && frame.revision > match.revision) return frame;
  return match;
}

export function MemberLobby({ membership, guestToken, onExit }: {
  membership: LobbyMembership; guestToken: string | undefined; onExit(notice: string): void;
}) {
  const [snapshot, setSnapshot] = useState<LobbySnapshot | null>(null);
  const [connection, setConnection] = useState<"disconnected" | "joining" | "joined">("joining");
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const socketRef = useRef<LobbySocket | null>(null);
  const refreshRef = useRef<() => void>(() => {});
  const commandPending = useRef(false);
  const [commandBusy, setCommandBusy] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const { roomId, playerId, code } = membership;
  const { t } = useLanguage();

  useEffect(() => {
    const abort = new AbortController();
    const seat = { roomId, playerId, code };
    let requestNumber = 0;
    let generation = 0;
    let latestFrame: SkyjoSnapshot | null = null;
    const socket: LobbySocket = io({ path: "/socket.io", auth: guestToken ? { token: guestToken } : {}, autoConnect: false, forceNew: true });
    socketRef.current = socket;

    function exit(notice: string) {
      if (abort.signal.aborted) return;
      abort.abort();
      onExit(notice);
    }

    async function refresh(): Promise<void> {
      if (abort.signal.aborted)
        return;
      requestNumber += 1;
      const request = requestNumber;

      function isRequestObsolete(): boolean {
        return abort.signal.aborted || request !== requestNumber;
      }
      setRefreshing(true);
      try {
        const next = await fetchLobbyState(
          seat,
          guestToken,
          abort.signal
        );
        if (isRequestObsolete()) {
          return;
        }
        // Verify that the player is still in the lobby.
        const isSameRoom = next.roomId === roomId;
        const isSamePlayer = next.you.id === playerId;
        if (!isSameRoom || !isSamePlayer) {
          exit("Your membership has ended.");
          return;
        }
        // Logout stops automatic reconnection.
        // A fresh session can recover this seat.
        if (!socket.active)
          socket.connect();
        // Preserve newer WebSocket data.
        const match = latestMatch(next.match, latestFrame);
        latestFrame = null;
        // Update the React state without overwriting newer data.
        setSnapshot(previous => {
          if (previous && previous.revision > next.revision)
            return previous;
          return {
            ...next,
            match: latestMatch(match, previous?.match)
          };
        });
      } catch (cause: unknown) {
        if (isRequestObsolete())
          return;
        if (cause instanceof LobbyApiError && membershipLost(cause.code))
          exit(cause.message);
        else
          setError(messageFor(cause));
      } finally {
        if (!isRequestObsolete()) {
          setRefreshing(false);
        }
      }
    }
    refreshRef.current = refresh;

    function receive(next: SkyjoSnapshot) {
      if (abort.signal.aborted || next.roomId !== roomId || (next.you && next.you.playerId !== playerId)) 
        return;
      if (latestFrame?.matchId !== next.matchId || latestFrame.revision <= next.revision) 
        latestFrame = next;
      // Only authoritative room state installs or removes a match. Late frames
      // for an aborted game cannot bring its board back.
      setSnapshot(previous => {
        if (!previous?.match || previous.match.matchId !== next.matchId || previous.match.revision > next.revision) return previous;
        return { ...previous, match: next };
      });
    }

    socket.on("connect", () => {
      const current = ++generation;
      setConnection("joining");
      socket.timeout(5000).emit(EVENTS.LOBBY_JOIN, seat, (err, ack) => {
        if (abort.signal.aborted || current !== generation)
          return;
        if (err) { socket.disconnect().connect();
          return;
        }
        if (!ack.ok) {
          if (membershipLost(ack.error.code))
            exit(ack.error.message);
          else {
            setError(ack.error.message);
            setConnection("disconnected");
          }
          return;
        }
        setConnection("joined");
        setError("");
        refresh();
      });
    });

    socket.on("disconnect", () => {
      generation++;
      commandPending.current = false;
      setCommandBusy(false);
      setConnection("disconnected");
    });
    socket.on("connect_error", () => setConnection("disconnected"));
    socket.on(EVENTS.LOBBY_CHANGED, refresh);
    socket.on(EVENTS.GAME_TERMINATED, refresh);
    socket.on(EVENTS.GAME_SNAPSHOT, receive);
    socket.on(EVENTS.LOBBY_REVOKED, event => {
      if (event.playerId === playerId) exit(event.reason === "kicked" ? "The administrator removed you from the lobby."
        : event.reason === "expired" ? "Your disconnected membership expired." : "You left the lobby.");
    });
  
    socket.on(EVENTS.LOBBY_DESTROYED, event => {
      if (event.roomId === roomId) exit(event.reason === "expired" ? "The administrator timed out. The lobby closed." : "The administrator disbanded the lobby.");
    });
    socket.connect();
    refresh();
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 15000);
    return () => {
      abort.abort();
      window.removeEventListener("focus", refresh);
      clearInterval(timer);
      socketRef.current = null;
      refreshRef.current = () => {};
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [roomId, playerId, code, guestToken, onExit]);

  //maybe change to a useRef lock (no)
  //setBusy relies on React state updates so not synchronous assignement
  async function act(work: () => Promise<unknown>, leaving = false) {
    if (busy) 
      return;
    const socket = socketRef.current;
    setBusy(true);
    setError("");
    try {
      await work();
      if (socketRef.current !== socket)
        return;
      if (leaving)
        onExit("You left the lobby.");
      else 
        refreshRef.current();
    } catch (cause) {
      if (socketRef.current !== socket) 
        return;
      if (cause instanceof LobbyApiError && membershipLost(cause.code))
        onExit(cause.message);
      else
        setError(messageFor(cause));
    } finally { if (socketRef.current === socket)
      setBusy(false);
    }
  }

  async function saveDeck(input: UpdateLobbyOptions) {
    const socket = socketRef.current;
    try {
      await saveLobbyOptions(membership, guestToken, input);
    } catch (cause) {
      if (socketRef.current === socket && cause instanceof LobbyApiError && membershipLost(cause.code)) {
        onExit(cause.message);
      }
      throw cause;
    } finally {
      if (socketRef.current === socket) refreshRef.current();
    }
  }

  function leave() {
    if (snapshot?.you.isAdmin && !window.confirm("Leave and disband this lobby for everyone? This ends its match."))
      return;
    void act(() => leaveLobby(membership, guestToken), true);
  }

  //Sends a gameplay action to the server with the current match ID and revision
  function onCommand(command: SkyjoCommand) {
    const socket = socketRef.current;
    const match = snapshot?.match;
    if (!socket?.connected || connection !== "joined" || !match || commandPending.current)
      return;
    const connectionId = socket.id;
    commandPending.current = true;
    setCommandBusy(true);
    setError("");
    socket.timeout(5000).emit(EVENTS.GAME_COMMAND, {
      matchId: match.matchId, expectedRevision: match.revision, command,
    }, (err, ack) => {
      if (socketRef.current !== socket || socket.id !== connectionId) 
          return;
      commandPending.current = false;
      setCommandBusy(false);
      if (err)
        socket.disconnect().connect(); 
      else if (!ack.ok) {
        setError(ack.error.message); 
        refreshRef.current();
      }
    });
  }

  const deckTooSmall = snapshot !== null && deckSize(snapshot.settings.deckCounts) < minimumDeckSize(snapshot.players.length);
  const betweenMatches = !snapshot?.match || snapshot.match.public.phase.kind === "match-end";
  return <>
    <section><h2>Players</h2>
      <p className="connection" role="status">Live connection: {connection}</p>
      {connection === "disconnected" && <p role="status">Reconnecting… Your place is held during the grace period.</p>}
      <button onClick={() => refreshRef.current()} disabled={refreshing}>{refreshing ? "Refreshing…" : "Refresh players"}</button>
      {snapshot ? <>
        <p>Signed in as <strong>{snapshot.you.username}</strong>{snapshot.you.isAdmin ? " (admin)" : ""}.</p>
        <button aria-haspopup="dialog" onClick={() => setOptionsOpen(true)}>Lobby options</button>
        <ol className="players">{snapshot.players.map(player => <li key={player.id}>
          <Avatar id={player.avatarId} />{" "}
          <span>{player.username}{player.isAdmin ? " (admin)" : ""}{player.id === membership.playerId ? " (you)" : ""}</span>
          {" · "}{player.isBot ? t("computerPlayer") : t(player.connected ? "joined" : "disconnected")}
          {snapshot.you.isAdmin && player.id !== membership.playerId && (!player.isBot || betweenMatches) && <button disabled={busy}
            onClick={() => void act(() => kickPlayer(membership, guestToken, player.id))}>{t("kick")}</button>}
        </li>)}</ol>
        {snapshot.players.some(player => player.isBot) && <p className="hint">{t("botPractice")}</p>}
        {snapshot.termination && <p role="status">Match ended because {snapshot.termination.username} {departureText[snapshot.termination.reason]}. No winner was declared.</p>}
        {snapshot.you.isAdmin && betweenMatches && <>
          <button onClick={() => void act(() => addBot(membership, guestToken))}
            disabled={busy || connection !== "joined" || snapshot.players.length >= snapshot.settings.capacity}>{t("addBot")}</button>{" "}
          {deckTooSmall && <p className="hint">
            This deck has {deckSize(snapshot.settings.deckCounts)} cards. {snapshot.players.length} players need at least {minimumDeckSize(snapshot.players.length)}.
          </p>}
          <button onClick={() => void act(() => startMatch(membership, guestToken))}
            disabled={busy || connection !== "joined" || deckTooSmall || snapshot.players.length < 2 || snapshot.players.some(p => !p.isBot && !p.connected)}>
            Start match (2–8 players)
          </button>{" "}
        </>}
        <button disabled={busy} onClick={leave}>{snapshot.you.isAdmin ? "Leave and disband" : "Leave lobby"}</button>
      </> : <p role="status">Loading players…</p>}
      {error && <p role="alert" className="error">{error}</p>}
    </section>
    {snapshot?.match && <MatchView snapshot={snapshot.match} onCommand={onCommand} disabled={commandBusy || connection !== "joined"} />}
    {optionsOpen && snapshot && <LobbyOptions snapshot={snapshot} connected={connection === "joined"}
      onSave={saveDeck} onClose={() => setOptionsOpen(false)} />}
  </>;
}
