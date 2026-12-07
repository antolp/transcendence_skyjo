import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { OutlinedText } from "./OutlinedText";
import "../styles/forms.css";

type NoticeProps = {
  tone: "info" | "error";
  id?: string;
  children: ReactNode;
};

// A short message announced to screen readers. Errors add an icon, not only a colour.
export function Notice({ tone, id, children }: NoticeProps) {
  const isError = tone === "error";

  return (
    <p id={id} className="nf-notice" role={isError ? "alert" : "status"}>
      {isError && <Icon name="warning" />}
      <OutlinedText size="sm">{children}</OutlinedText>
    </p>
  );
}
