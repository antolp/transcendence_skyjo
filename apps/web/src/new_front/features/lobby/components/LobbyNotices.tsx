import type { Departure, MatchTermination } from "@ft/contracts";
import { Notice } from "../../../shared/components/Notice";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import type { TranslationKey } from "../../../shared/i18n/translations";
import { errorKey } from "../../../shared/lib/errorKey";

type LobbyNoticesProps = {
  termination: MatchTermination | null;
  errorCode: string | null;
};

const TERMINATION_KEYS: Readonly<Record<Departure, TranslationKey>> = {
  left: "terminationLeft",
  kicked: "terminationKicked",
  expired: "terminationExpired",
};

// What the lobby has to tell the player beyond its status: a stopped match, an error.
export function LobbyNotices({ termination, errorCode }: LobbyNoticesProps) {
  const { t } = useTranslation();

  return (
    <div className="nf-lobby-bar__notices">
      {termination && (
        <Notice tone="info">
          {t(TERMINATION_KEYS[termination.reason], { name: termination.username })}
        </Notice>
      )}
      {errorCode && <Notice tone="error">{t(errorKey(errorCode))}</Notice>}
    </div>
  );
}
