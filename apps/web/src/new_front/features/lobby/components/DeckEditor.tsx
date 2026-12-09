import {
  CARD_VALUES,
  MAX_DECK_SIZE,
  minimumDeckSize,
  STANDARD_DECK_COUNTS,
  type LobbySnapshot,
} from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { errorKey } from "../../../shared/lib/errorKey";
import { useRoomContext } from "../../room";
import { useDeckDraft } from "../hooks/useDeckDraft";
import { seatedPlayers } from "../lib/deck";
import { MIN_MATCH_PLAYERS } from "../lobby.constants";
import { DeckCount } from "./DeckCount";

type DeckEditorProps = {
  snapshot: LobbySnapshot;
  onSaved: () => void;
};

// How many copies of each card the next match is played with. Everyone can read it;
// only the host edits it, and never during a match.
export function DeckEditor({ snapshot, onSaved }: DeckEditorProps) {
  const { t } = useTranslation();
  const room = useRoomContext();
  const { settings, settingsRevision, you, match } = snapshot;
  const draft = useDeckDraft(settings, settingsRevision);

  const isMatchRunning = match !== null && match.public.phase.kind !== "match-end";
  const isEditable = you.isAdmin && !isMatchRunning;
  const isOnline = room.connection === "joined";
  const canSave = draft.isDirty && draft.isValid && !draft.isStale && isOnline && !room.isBusy;
  const size = { total: draft.total, players: seatedPlayers(draft.total) };
  const limits = { min: minimumDeckSize(MIN_MATCH_PLAYERS), max: MAX_DECK_SIZE };

  async function handleSave() {
    const options = { deckCounts: draft.counts, deckPeek: draft.deckPeek, expectedSettingsRevision: draft.revision };
    if (await room.saveOptions(options)) onSaved();
  }

  return (
    <section className="nf-deck">
      <div className="nf-deck__heading">
        <OutlinedText size="md" as="h3">{t("deckTitle")}</OutlinedText>
        <OutlinedText size="sm" as="p">{t("deckTotal", size)}</OutlinedText>
      </div>
      {!you.isAdmin && <Notice tone="info">{t("deckHostOnly")}</Notice>}
      {you.isAdmin && isMatchRunning && <Notice tone="info">{t("errorMatchInProgress")}</Notice>}
      <label className="nf-check">
        <input
          type="checkbox"
          checked={draft.deckPeek}
          disabled={!isEditable || room.isBusy}
          onChange={event => draft.setDeckPeek(event.target.checked)}
        />
        <OutlinedText size="sm">{t("deckPeek")}</OutlinedText>
      </label>
      <div className="nf-deck__grid">
        {CARD_VALUES.map(value => (
          <DeckCount
            key={value}
            value={value}
            count={draft.counts[value]}
            isEditable={isEditable}
            isDisabled={room.isBusy}
            onChange={count => draft.setCount(value, count)}
          />
        ))}
      </div>
      {!draft.isValid && <Notice tone="error">{t("deckInvalid", limits)}</Notice>}
      {draft.isStale && <Notice tone="error">{t("errorStaleSettings")}</Notice>}
      {room.errorCode && !draft.isStale && (
        <Notice tone="error">{t(errorKey(room.errorCode))}</Notice>
      )}
      {isEditable && (
        <div className="nf-deck__actions">
          {draft.isStale && (
            <WoodButton variant="alt" onClick={draft.discard}>{t("deckReload")}</WoodButton>
          )}
          <WoodButton
            variant="alt"
            isDisabled={room.isBusy}
            onClick={() => draft.replace(STANDARD_DECK_COUNTS)}
          >
            {t("deckStandard")}
          </WoodButton>
          <WoodButton isDisabled={!canSave} onClick={() => void handleSave()}>
            {t("deckSave")}
          </WoodButton>
        </div>
      )}
    </section>
  );
}
