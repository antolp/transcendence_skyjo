import { useEffect, useState } from "react";
import { Notice } from "../../../shared/components/Notice";
import { OutlinedText } from "../../../shared/components/OutlinedText";
import { SquareButton } from "../../../shared/components/SquareButton";
import { useTranslation } from "../../../shared/hooks/useTranslation";
import { COPY_NOTICE_MS } from "../lobby.constants";

type InvitationCodeProps = {
  code: string;
};

type CopyState = "idle" | "copied" | "failed";

// The code friends type to join this lobby, with a button to copy it.
export function InvitationCode({ code }: InvitationCodeProps) {
  const { t } = useTranslation();
  const [copyState, setCopyState] = useState<CopyState>("idle");

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), COPY_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      // The browser refused (permission or insecure page): the code stays readable on screen.
      setCopyState("failed");
    }
  }

  return (
    <div className="nf-invitation">
      <OutlinedText size="lg">
        <bdi dir="ltr">{t("invitationCode", { code })}</bdi>
      </OutlinedText>
      <SquareButton
        icon="copy"
        label={t("copyCode")}
        variant="alt"
        onClick={() => void handleCopy()}
      />
      {copyState !== "idle" && (
        <div className="nf-invitation__notice">
          {copyState === "copied" && <Notice tone="info">{t("codeCopied")}</Notice>}
          {copyState === "failed" && <Notice tone="error">{t("codeNotCopied")}</Notice>}
        </div>
      )}
    </div>
  );
}
