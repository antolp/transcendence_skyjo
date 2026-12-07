import type { ReactNode } from "react";
import "../styles/text.css";

type OutlinedTextProps = {
  size?: "sm" | "md" | "lg" | "xl";
  as?: "span" | "p" | "h1" | "h2" | "h3";
  children: ReactNode;
};

// White text with a dark outline: readable on the grass without any panel behind it.
// It is the only text colour of the stage; emphasis comes from size and motion.
export function OutlinedText({
  size = "md",
  as: Tag = "span",
  children,
}: OutlinedTextProps) {
  return <Tag className={`nf-text nf-text--${size}`}>{children}</Tag>;
}
