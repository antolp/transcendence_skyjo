import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { joinRoomSchema, type LobbyMetadata } from "@ft/contracts";
import { fetchLobby, joinRoom, messageFor } from "./api";
import type { GuestSession } from "./useGuest";
import { MemberLobby } from "./MemberLobby";

function Invitation({ code }: { code: string }) {
  const url = new URL(`/lobby/${code}`, window.location.origin).href;
  const [notice, setNotice] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setManualCopy("");
      setNotice(value === code ? "Invitation code copied." : "Invitation link copied.");
    } catch {
      setManualCopy(value);
      setNotice("Select and copy the invitation below.");
    }
  }
  return <div className="invitation">
    <p>Invitation code <strong>{code}</strong></p>
    <button onClick={() => void copy(code)}>Copy code</button>{" "}
    <button onClick={() => void copy(url)}>Copy invitation link</button>
    {notice && <p role="status">{notice}</p>}
    {manualCopy && <input aria-label="Invitation to copy" value={manualCopy} readOnly onFocus={e => e.currentTarget.select()} />}
  </div>;
}

function LobbySession({ room, guest }: { room: LobbyMetadata; guest: GuestSession }) {
  const navigate = useNavigate();
  const { session, changed } = guest;
  const current = session?.membership;
  const mine = current?.roomId === room.roomId ? current : null;
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);
  const mounted = useRef(false);
  const previous = useRef<string | null>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const onExit = useCallback((notice: string) => {
    if (!mounted.current) return;
    previous.current = null;
    void changed();
    void navigate("/", { replace: true, state: { notice } });
  }, [changed, navigate]);

  useEffect(() => {
    if (previous.current && !mine) onExit("Your membership has ended.");
    previous.current = mine?.playerId ?? null;
  }, [mine, onExit]);

  async function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (joining || !session || current) return;
    const input = joinRoomSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!input.success) { setError(input.error.issues[0]?.message ?? "Invalid guest details"); return; }
    setJoining(true);
    setError("");
    try {
      await joinRoom(room.code, input.data, session.token);
      await changed();
    } catch (cause) {
      void guest.refresh();
      if (mounted.current) setError(messageFor(cause));
    }
    finally { if (mounted.current) setJoining(false); }
  }

  return <>
    <h1>{room.name}</h1>
    <p>{room.visibility === "private" ? "Private lobby" : "Public lobby"}</p>
    <Invitation code={room.code} />
    {!session ? <p role="status">Checking membership…</p>
      : mine ? <MemberLobby key={mine.playerId} membership={mine} token={session.token} onExit={onExit} />
      : current ? <p>Leave your current lobby before joining another. <Link to={`/lobby/${current.code}`}>Return to {current.name}</Link></p>
      : <section><h2>Join lobby</h2><form className="lobby-form" onSubmit={join}>
          <label>Guest username<input name="username" required minLength={2} maxLength={20} autoComplete="off" /></label>
          {room.visibility === "private" && <label>Lobby password<input name="password" type="password" required maxLength={128} autoComplete="current-password" /></label>}
          <button disabled={joining}>{joining ? "Joining…" : "Join lobby"}</button>
          {error && <p role="alert" className="error">{error}</p>}
        </form></section>}
  </>;
}
//Entry point for /lobby/:code route
//Fetches lobby's public information and handles loading, unavailable lobbies and request errors before serving LobbySession
export function LobbyPage({ code, guest }: { code: string; guest: GuestSession }) {
  const [room, setRoom] = useState<LobbyMetadata | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    setError("");
    void fetchLobby(code, abort.signal)
      .then(result => { if (!abort.signal.aborted) setRoom(result); })
      .catch(cause => { if (!abort.signal.aborted) setError(messageFor(cause)); });
    return () => abort.abort();
  }, [code, attempt]);

  return <main className="page"><nav><Link to="/">Back to lobbies</Link></nav>
    {room ? <LobbySession room={room} guest={guest} /> : error ? <><h1>{error}</h1><button onClick={() => setAttempt(n => n + 1)}>Retry</button></> : <p role="status">Loading lobby…</p>}
  </main>;
}
