import type { ReactNode } from "react";
import { OutlinedText } from "../../../shared/components/OutlinedText";

type PileSlotProps = {
  caption: string;
  children: ReactNode;
};

// A pile in the middle of the table, with its name or its action written under it.
export function PileSlot({ caption, children }: PileSlotProps) {
  return (
    <div className="nf-pile">
      {children}
      <OutlinedText size="sm">{caption}</OutlinedText>
    </div>
  );
}
