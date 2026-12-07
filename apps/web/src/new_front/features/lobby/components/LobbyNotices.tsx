import type { Departure, MatchTermination } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { errorKey } from "../../../shared/lib/errorKey";

type LobbyNoticesProps = {
  termination: MatchTermination | null;
  errorCode: string | null;
  startBlocker: TranslationKey | null;
};

const TERMINATION_KEYS: Readonly<Record<Departure, TranslationKey>> = {
  left: "terminationLeft",
  kicked: "terminationKicked",
  expired: "terminationExpired",
};

// Everything the lobby has to tell the player: a stopped match, an error, a missing condition.
export function LobbyNotices({ termination, errorCode, startBlocker }: LobbyNoticesProps) {
  const { t } = useTranslation();

  return (
    <>
      {termination && (
        <Notice tone="info">
          {t(TERMINATION_KEYS[termination.reason], { name: termination.username })}
        </Notice>
      )}
      {startBlocker && <Notice tone="info">{t(startBlocker)}</Notice>}
      {errorCode && <Notice tone="error">{t(errorKey(errorCode))}</Notice>}
    </>
  );
}
