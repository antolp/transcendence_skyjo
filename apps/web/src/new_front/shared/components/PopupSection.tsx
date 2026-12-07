import type { ReactNode } from "react";
import { OutlinedText } from "./OutlinedText";
import "../styles/popup.css";

type PopupSectionProps = {
  title: string;
  children: ReactNode;
};

// One titled group of settings inside a popup.
export function PopupSection({ title, children }: PopupSectionProps) {
  return (
    <section className="nf-popup__section">
      <OutlinedText size="md" as="h3">{title}</OutlinedText>
      {children}
    </section>
  );
}
