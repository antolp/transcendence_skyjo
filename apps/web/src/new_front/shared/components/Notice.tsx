import type { ReactNode } from "react";
import { OutlinedText } from "./OutlinedText";
import "../styles/forms.css";

type NoticeProps = {
  tone: "info" | "error";
  id?: string;
  children: ReactNode;
};

// A short message announced to screen readers: plain text only, errors interrupt.
export function Notice({ tone, id, children }: NoticeProps) {
  return (
    <p id={id} className="nf-notice" role={tone === "error" ? "alert" : "status"}>
      <OutlinedText size="sm">{children}</OutlinedText>
    </p>
  );
}
