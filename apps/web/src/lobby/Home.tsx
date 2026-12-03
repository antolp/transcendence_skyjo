import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createLobbySchema, lobbyCodeSchema, ROOM_CAPACITY, type LobbyMetadata } from "@ft/contracts";
import { createLobby, listLobbies, messageFor } from "./api";
import type { BrowserSession } from "../account/useSession";
import { useLanguage, useDirection} from "../context/LanguageContext";


//Main lobby discovery screen (<url>/)
//  Allows players to create a public or private lobby, enter an invitation code, and browse existing public lobbies
//  Players who already belong to a lobby can return to their seat.
export function Home({ browser }: { browser: BrowserSession }) {
  const { session } = browser;
  const notice = useLocation().state?.notice;
  const navigate = useNavigate();
  const mounted = useRef(false);
  const [rooms, setRooms] = useState<LobbyMetadata[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [codeError, setCodeError] = useState("");
  const { t } = useLanguage();

  //React lifecycle management stuff (idk)
  //mounted.current React ref value (also used on create()). 
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    setListError("");
    void listLobbies(abort.signal).then(result => { if (!abort.signal.aborted) setRooms(result); })
      .catch(error => { if (!abort.signal.aborted) setListError(messageFor(error)); })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [refresh, session?.membership?.playerId]);

  //Validates the creation form, requests a new lobby from the server,
  //refreshes the player's membership and navigates to the new lobby.
  async function handleCreateLobby(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating || !session || session.membership) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const input = createLobbySchema.safeParse(fields);
    if (!input.success) { setCreateError(input.error.issues[0]?.message ?? "Invalid lobby details"); return; }
    setCreating(true);
    setCreateError("");
    try {
      const credentials = await createLobby(input.data, session.guestToken);
      await browser.changed();
      if (mounted.current) void navigate(`/lobby/${credentials.code}`);
    } catch (error) { void browser.refresh(); if (mounted.current) setCreateError(messageFor(error)); }
    finally { if (mounted.current) setCreating(false); }
  }

  //Validates the invitation code and navigates to the lobby' URL (actual admission takes place on the lobby page).
  function openRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = lobbyCodeSchema.safeParse(new FormData(event.currentTarget).get("code"));
    if (!result.success) { setCodeError("Enter the eight-character lobby code."); return; }
    void navigate(`/lobby/${result.data}`);
  }

  //lots of form submitions
  return <main className="page">
    <h1>Skyjo lobbies</h1>
    {notice && <p role="status">{notice}</p>}
    {session?.membership ? <section><h2>Your lobby</h2>
      <Link to={`/lobby/${session.membership.code}`}>Return to {session.membership.name}</Link>
    </section> : <section><h2>Create a lobby</h2>
      <form className="lobby-form" onSubmit={handleCreateLobby}>
        <label>Lobby name<input name="name" required maxLength={60} /></label>
        {session?.kind === "guest" && <label>Guest username<input name="username" required minLength={2} maxLength={20} autoComplete="off" /></label>}
        <label>Visibility<select name="visibility" value={visibility} onChange={event => setVisibility(event.target.value === "private" ? "private" : "public")}>
          <option value="public">Public</option><option value="private">Private</option>
        </select></label>
        {visibility === "private" && <label>Lobby password<input type="password" name="password" required maxLength={128} autoComplete="new-password" /></label>}
        <button disabled={creating || !session}>{creating ? "Creating…" : "Create lobby"}</button>
        {createError && <p role="alert" className="error">{createError}</p>}
      </form>
    </section>}
    <section><h2>Join by code</h2>
      <form className="lobby-form" onSubmit={openRoom}>
        <label>Invitation code<input name="code" required autoCapitalize="characters" spellCheck={false} /></label>
        <button>Open lobby</button>
        {codeError && <p role="alert" className="error">{codeError}</p>}
      </form>
    </section>
    <section><h2>Public lobbies</h2>
      <button onClick={() => setRefresh(n => n + 1)} disabled={loading}>{loading ? "Refreshing…" : "Refresh public lobbies"}</button>
      {listError && <p role="alert" className="error">{listError}</p>}
      {rooms.length > 0 ? <ul className="room-list">{rooms.map(room => <li key={room.code}>
        <Link to={`/lobby/${room.code}`}>{room.name}</Link>
        <span>{room.playerCount}/{ROOM_CAPACITY} players · {room.matchStatus === "playing" ? "In match" : room.matchStatus === "finished" ? "Match finished" : "Waiting"}</span>
      </li>)}</ul> : !loading && !listError && <p>No public lobbies yet.</p>}
    </section>
  </main>;
}
