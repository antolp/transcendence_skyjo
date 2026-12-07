import { Notice } from "../../../shared/components/Notice";
import { WoodButton } from "../../../shared/components/WoodButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";

type LoadingNoticeProps = {
  hasFailed: boolean;
  onRetry: () => void;
};

// Shown until the server has told us who the player is.
export function LoadingNotice({ hasFailed, onRetry }: LoadingNoticeProps) {
  const { t } = useTranslation();

  return (
    <div className="nf-loading">
      {hasFailed ? (
        <>
          <Notice tone="error">{t("sessionError")}</Notice>
          <WoodButton onClick={onRetry}>{t("retry")}</WoodButton>
        </>
      ) : (
        <Notice tone="info">{t("loading")}</Notice>
      )}
    </div>
  );
}
