import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  CARD_VALUES, CARDS_PER_PLAYER, MAX_DECK_SIZE, ROOM_CAPACITY, STANDARD_DECK_COUNTS,
  deckCountsSchema, deckSize, minimumDeckSize, type DeckCounts, type LobbySnapshot, type UpdateLobbyOptions,
} from "@ft/contracts";
import { messageFor } from "./api";
import "./lobby-options.css";

type OptionsProps = {
  snapshot: LobbySnapshot;
  connected: boolean;
  onSave(input: UpdateLobbyOptions): Promise<void>;
  onClose(): void;
};

// Opening this native dialog keeps the lobby and its authenticated socket mounted.
export function LobbyOptions({ snapshot, connected, onSave, onClose }: OptionsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const editable = snapshot.you.isAdmin && (!snapshot.match || snapshot.match.public.phase.kind === "match-end");

  useEffect(() => {
    const dialog = dialogRef.current!;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  async function save(input: UpdateLobbyOptions) {
    setSaving(true);
    try {
      await onSave(input);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return <dialog ref={dialogRef} aria-labelledby="lobby-options-title"
    className="tw:box-border tw:w-[min(42rem,94vw)] tw:max-h-[90dvh] tw:rounded-xl tw:border tw:border-solid tw:border-slate-300 tw:bg-white tw:p-0 tw:text-slate-900 tw:shadow-xl tw:backdrop:bg-slate-950/45"
    onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}>
    <DeckForm key={editable ? "edit" : "view"} snapshot={snapshot} editable={editable}
      connected={connected} saving={saving} onSave={save} onClose={onClose} />
  </dialog>;
}

type Draft = { counts: DeckCounts; base: DeckCounts; revision: number };

// Follow the saved deck until the first edit. Keep that edit's revision for conflict detection (two tabs on admin browser)
function DeckForm({ snapshot, connected, editable, saving, onSave, onClose }: OptionsProps & {
  editable: boolean; saving: boolean;
}) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const saved = snapshot.settings.deckCounts;
  const counts = draft?.counts ?? saved;
  const stale = draft !== null && draft.revision !== snapshot.settingsRevision;
  const dirty = CARD_VALUES.some(value => counts[value] !== saved[value]);
  const validation = deckCountsSchema.safeParse(counts);
  const total = deckSize(counts);
  const required = minimumDeckSize(snapshot.players.length);
  const supportedPlayers = Math.min(ROOM_CAPACITY, Math.floor((total - 2) / CARDS_PER_PLAYER));
  const included = CARD_VALUES.filter(value => counts[value] > 0);
  const customDeck = CARD_VALUES.some(value => counts[value] !== STANDARD_DECK_COUNTS[value]);
  const canSave = editable && dirty && validation.success && connected && !saving && !stale;

  function edit(next: DeckCounts) {
    setDraft({ counts: next, base: draft?.base ?? saved, revision: draft?.revision ?? snapshot.settingsRevision });
    setError("");
  }

  function keepEdits() {
    if (!draft) return;
    const merged = { ...saved };
    for (const value of CARD_VALUES) {
      if (counts[value] !== draft.base[value]) merged[value] = counts[value];
    }
    setDraft({ counts: merged, base: saved, revision: snapshot.settingsRevision });
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave || !draft) return;
    setError("");
    try {
      await onSave({ deckCounts: draft.counts, expectedSettingsRevision: draft.revision });
    } catch (cause) {
      setError(messageFor(cause));
    }
  }
  //ok
  return <form onSubmit={submit} noValidate className="tw:flex tw:max-h-[88dvh] tw:flex-col">
    <header className="tw:px-5 tw:pt-4">
      <h2 id="lobby-options-title" className="tw:m-0 tw:text-2xl">Lobby options</h2>
    </header>
    <div className="tw:min-h-0 tw:overflow-y-auto tw:px-5 tw:py-3">
      <div className="tw:mb-3 tw:flex tw:flex-wrap tw:items-baseline tw:justify-between tw:gap-2">
        <h3 id="deck-heading" className="tw:m-0 tw:text-base">Deck composition</h3>
        <output className="tw:text-sm tw:tabular-nums">
          {Number.isFinite(total) ? `${total} cards` : "Enter all counts"}
          {validation.success && ` · Up to ${supportedPlayers} players`}
        </output>
      </div>
      {!editable && <p className="hint">{snapshot.match && snapshot.match.public.phase.kind !== "match-end"
        ? "The deck is locked for this match." : "Only the lobby administrator can edit the deck."}</p>}
      <div role="group" aria-labelledby="deck-heading"
        className="tw:grid tw:grid-cols-1 tw:gap-2 tw:min-[440px]:grid-cols-2 tw:sm:grid-cols-3">
        {CARD_VALUES.map(value => {
          const quantity = counts[value];
          return <div key={value} role="group" aria-label={`Card ${value}`}
            className="tw:rounded-md tw:border tw:border-solid tw:border-slate-200 tw:p-2">
            <div className="tw:flex tw:items-center tw:justify-between tw:gap-1">
              <span className="tw:font-semibold">{value}</span>
              {editable ? <div className="tw:flex tw:items-center tw:gap-1">
                <button type="button" aria-label={`Remove one ${value} card`} disabled={saving || !(quantity > 0)}
                  onClick={() => edit({ ...counts, [value]: quantity - 1 })}>−</button>
                <input type="number" min={0} max={MAX_DECK_SIZE} step={1}
                  className="tw:box-border tw:w-16 tw:text-center tw:tabular-nums"
                  aria-label={`Count for card ${value}`} disabled={saving}
                  value={Number.isFinite(quantity) ? quantity : ""}
                  onChange={e => edit({ ...counts, [value]: e.currentTarget.valueAsNumber })} />
                <button type="button" aria-label={`Add one ${value} card`} disabled={saving || quantity >= MAX_DECK_SIZE}
                  onClick={() => edit({ ...counts, [value]: (Number.isFinite(quantity) ? quantity : 0) + 1 })}>+</button>
              </div> : <span>{quantity} {quantity === 1 ? "copy" : "copies"}</span>}
            </div>
            {stale && saved[value] !== quantity && <small>Saved: {saved[value]}</small>}
          </div>;
        })}
      </div>
      {!validation.success && <p role="alert" className="error">{validation.error.issues[0]?.path.length
        ? `Enter a whole number from 0 to ${MAX_DECK_SIZE} for each card.`
        : `Use between ${minimumDeckSize(2)} and ${MAX_DECK_SIZE} cards.`}</p>}
      {editable && validation.success && total < required && <p role="status">
        You can save this deck. A match with {snapshot.players.length} players needs at least {required} cards.
      </p>}
      {validation.success && customDeck &&
        <p role="status" className="tw:rounded-md tw:bg-amber-50 tw:p-2 tw:text-amber-950">
          {included.length === 1 ? "Every column will clear at scoring. Nobody can reach 100 points with this deck."
            : included.every(value => value <= 0) ? "This deck has no positive cards. Nobody can reach 100 points with this deck."
            : "Custom decks are experimental. Changing card frequencies can change how long a match lasts."}
        </p>}
      {stale && !saving && <div role="alert">
        <p>Another tab saved a different deck, load that deck or keep the counts you edited.</p>
        <button type="button" onClick={() => { setDraft(null); setError(""); }}>Load saved deck</button>{" "}
        <button type="button" onClick={keepEdits}>Keep my edits</button>
      </div>}
      {editable && !connected && <p role="status">Reconnect to save your deck.</p>}
      {error && !stale && <p role="alert" className="error">{error}</p>}
    </div>
    <footer className="tw:flex tw:flex-wrap tw:items-center tw:gap-2 tw:border-0 tw:border-t tw:border-solid tw:border-slate-200 tw:px-5 tw:py-3">
      {editable && <button type="button" disabled={saving} onClick={() => edit(STANDARD_DECK_COUNTS)}>Reset to default deck</button>}
      <button type="button" className="tw:ml-auto" disabled={saving} onClick={onClose}>{editable ? "Cancel" : "Close"}</button>
      {editable && <button type="submit" disabled={!canSave}
        className="tw:rounded-md tw:border tw:border-solid tw:border-teal-800 tw:bg-teal-800 tw:px-4 tw:py-1 tw:font-semibold tw:text-white tw:disabled:opacity-50">
        {saving ? "Saving…" : "Save deck"}
      </button>}
    </footer>
  </form>;
}
